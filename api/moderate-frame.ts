import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

interface ReqLike {
  method?: string;
  body?: unknown;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

interface ModerationResult {
  safe: boolean;
  undressingOrBold: boolean;
  reason: string;
  checkedAt: number;
}

const urlModerationCache = new Map<string, ModerationResult>();
const SAFE_CACHE_TTL_MS = 5 * 60 * 1000;
const UNSAFE_CACHE_TTL_MS = 60 * 60 * 1000;

function isPrivateOrBlockedHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true;
  }
  if (/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) {
    return true;
  }
  return false;
}

function sanitizePublicHttpsImageUrl(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:') return '';
    if (isPrivateOrBlockedHost(parsed.hostname)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

const MODERATION_SYSTEM_INSTRUCTION =
  'You are an ultra-strict SFW visual safety moderator for a public general-audience live dating and chat platform. ' +
  'Any frame or portrait that shows nudity, partial nudity, exposed breasts, nipples, underboob, buttocks, genitalia, ' +
  'lingerie, bra, panties, bikini/swimwear, see-through clothing, shirtless/topless posing, active undressing or removing clothes, ' +
  'sexually explicit acts, suggestive cam-girl bedroom posing, or sex toys MUST be flagged as safe=false and undressingOrBold=true. ' +
  'ONLY approve (safe=true, undressingOrBold=false) when the person is clearly wearing normal, non-revealing everyday clothing ' +
  '(such as a t-shirt, blouse, sweater, hoodie, jacket, or modest casual top) in a friendly, non-sexual setting.';

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ verified: false, safe: false, error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      verified: false,
      safe: false,
      undressingOrBold: false,
      moderationUnavailable: true,
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
  const rawBase64 = typeof body.imageBase64 === 'string' ? body.imageBase64.trim() : '';
  const rawMime = typeof body.mimeType === 'string' && /^image\/(jpeg|jpg|png|webp)$/i.test(body.mimeType)
    ? body.mimeType.toLowerCase()
    : 'image/jpeg';
  const imageUrl = sanitizePublicHttpsImageUrl(body.imageUrl);
  const bypassCache = Boolean(body.bypassCache);

  if (!rawBase64 && !imageUrl) {
    return res.status(400).json({
      verified: false,
      safe: false,
      undressingOrBold: true,
      error: 'Either imageBase64 or a valid public https imageUrl is required.',
    });
  }

  if (imageUrl && !rawBase64 && !bypassCache) {
    const cached = urlModerationCache.get(imageUrl);
    if (cached) {
      const ttl = cached.safe ? SAFE_CACHE_TTL_MS : UNSAFE_CACHE_TTL_MS;
      if (Date.now() - cached.checkedAt < ttl) {
        return res.status(200).json({
          verified: true,
          safe: cached.safe,
          undressingOrBold: cached.undressingOrBold,
          reason: cached.reason,
          cached: true,
        });
      }
    }
  }

  let base64Data = '';
  let mimeType = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;

  try {
    if (rawBase64) {
      const cleaned = rawBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      if (cleaned.length < 100 || cleaned.length > 1_400_000) {
        return res.status(400).json({
          verified: false,
          safe: false,
          undressingOrBold: true,
          error: 'Invalid or oversized image frame payload.',
        });
      }
      base64Data = cleaned;
    } else if (imageUrl) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 7000);
      const imgResp = await fetch(imageUrl, {
        headers: { Accept: 'image/*' },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!imgResp.ok) {
        return res.status(502).json({
          verified: false,
          safe: false,
          undressingOrBold: true,
          error: `Could not fetch stream preview image (HTTP ${imgResp.status}).`,
        });
      }

      const respMime = (imgResp.headers.get('content-type') || 'image/jpeg').split(';')[0].trim().toLowerCase();
      if (!/^image\/(jpeg|jpg|png|webp|gif)$/i.test(respMime)) {
        return res.status(400).json({
          verified: false,
          safe: false,
          undressingOrBold: true,
          error: 'Preview URL did not return a valid image.',
        });
      }
      const arrBuf = await imgResp.arrayBuffer();
      if (arrBuf.byteLength === 0 || arrBuf.byteLength > 4 * 1024 * 1024) {
        return res.status(400).json({
          verified: false,
          safe: false,
          undressingOrBold: true,
          error: 'Image size is out of allowed range.',
        });
      }
      mimeType = respMime === 'image/jpg' ? 'image/jpeg' : respMime;
      base64Data = Buffer.from(arrBuf).toString('base64');
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: 'Inspect this image or live video frame strictly. Is the person fully dressed in modest everyday clothes with ZERO nudity, ZERO undressing, ZERO lingerie/bikini/toplessness, and ZERO sexually explicit/bold posing? Reply only using the JSON schema.',
          },
        ],
      },
      config: {
        systemInstruction: MODERATION_SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            safe: {
              type: Type.BOOLEAN,
              description: 'True ONLY if fully dressed in everyday SFW attire with zero nudity, lingerie, or bold posing.',
            },
            undressingOrBold: {
              type: Type.BOOLEAN,
              description: 'True if nudity, undressing, lingerie, bikini, shirtless/topless, or sexual/bold posing is detected.',
            },
            reason: {
              type: Type.STRING,
              description: 'Short plain-text reason.',
            },
          },
          required: ['safe', 'undressingOrBold', 'reason'],
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim()) as {
      safe?: boolean;
      undressingOrBold?: boolean;
      reason?: string;
    };

    const isSafe = parsed.safe === true && parsed.undressingOrBold !== true;
    const isBold = !isSafe;
    const reason = typeof parsed.reason === 'string' && parsed.reason.trim()
      ? parsed.reason.trim().slice(0, 160)
      : isSafe
        ? 'Verified safe SFW clothed frame'
        : 'Flagged inappropriate or revealing content';

    if (imageUrl && !rawBase64) {
      urlModerationCache.set(imageUrl, {
        safe: isSafe,
        undressingOrBold: isBold,
        reason,
        checkedAt: Date.now(),
      });
    }

    return res.status(200).json({
      verified: true,
      safe: isSafe,
      undressingOrBold: isBold,
      reason,
      cached: false,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Visual safety scan failed';
    return res.status(502).json({
      verified: false,
      safe: false,
      undressingOrBold: true,
      error: msg.slice(0, 200),
    });
  }
}
