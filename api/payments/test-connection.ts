import crypto from 'crypto';

type GatewayProvider = 'bayadgate' | 'paymongo' | 'xendit' | 'stripe' | 'maya' | 'payrex';

interface ReqLike {
  method?: string;
  headers?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const KNOWN_GATEWAY_ENV_VARS = [
  'BAYADGATE_SECRET_KEY', 'BAYADGATE_SECRET', 'BAYADGATE_KEY', 'BAYADGATE_API_KEY', 'BayadGate', 'BAYADGATE',
  'PAYMONGO_SECRET_KEY', 'PAYMONGO_SECRET', 'PAYMONGO_KEY',
  'XENDIT_SECRET_KEY', 'XENDIT_KEY', 'STRIPE_SECRET_KEY', 'STRIPE_KEY', 'MAYA_SECRET_KEY', 'MAYA_KEY', 'PAYREX_SECRET_KEY', 'PAYREX_KEY',
  'PAYMENT_GATEWAY_SECRET_KEY', 'PAYMENT_SECRET_KEY', 'GATEWAY_SECRET_KEY', 'GCASH_SECRET_KEY', 'GCASH_SECRET', 'GCASH_KEY', 'PAYMENT_KEY', 'SECRET_KEY',
];
const KNOWN_MID_VARS = ['BAYADGATE_MERCHANT_ID', 'BAYADGATE_MID', 'MERCHANT_ID', 'MID'];
const EXCLUSIONS = /^(GEMINI_API_KEY|SESSION_SECRET|JWT_SECRET|NEXTAUTH_SECRET|CSP_HEADER_VALUE|NODE_OPTIONS|PATH|PLAYWRIGHT_.*|npm_.*)$/i;

function firstHeader(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : '';
  return typeof val === 'string' ? val : '';
}

function detectGateway() {
  let envName: string | null = null;
  let secretKey: string | null = null;
  for (const k of KNOWN_GATEWAY_ENV_VARS) {
    const v = process.env[k]?.trim();
    if (v) { envName = k; secretKey = v; break; }
  }
  if (!secretKey) {
    for (const [k, v] of Object.entries(process.env)) {
      if (EXCLUSIONS.test(k) || typeof v !== 'string') continue;
      const t = v.trim();
      if (t.length > 8 && (/^(sk_live_|sk_test_|rk_live_|rk_test_|xnd_development_|xnd_production_|sk-)/.test(t) || /(BAYADGATE|PAYMONGO|XENDIT|STRIPE|MAYA|PAYREX|PAYMENT|GATEWAY|GCASH|CHECKOUT|SECRET)/i.test(k))) {
        envName = k; secretKey = t; break;
      }
    }
  }
  if (!secretKey || !envName) return { configured: false, provider: null as GatewayProvider | null, envVarName: null, secretKey: null, merchantId: null, mode: 'unknown' };

  let merchantId: string | null = null;
  for (const m of KNOWN_MID_VARS) {
    const v = process.env[m]?.trim();
    if (v) { merchantId = v; break; }
  }

  let provider: GatewayProvider = 'paymongo';
  const explicit = process.env.PAYMENT_GATEWAY_PROVIDER?.trim().toLowerCase();
  if (explicit === 'bayadgate' || explicit === 'paymongo' || explicit === 'xendit' || explicit === 'stripe' || explicit === 'maya' || explicit === 'payrex') {
    provider = explicit;
  } else if (/bayadgate/i.test(envName)) provider = 'bayadgate';
  else if (/xendit/i.test(envName) || secretKey.startsWith('xnd_')) provider = 'xendit';
  else if (/maya/i.test(envName) || secretKey.startsWith('sk-')) provider = 'maya';
  else if (/payrex/i.test(envName)) provider = 'payrex';
  else if (/stripe/i.test(envName) || secretKey.startsWith('sk_test_51') || secretKey.startsWith('sk_live_51') || secretKey.startsWith('rk_')) provider = 'stripe';

  const mode = /test|sandbox|development/i.test(secretKey) || secretKey.startsWith('xnd_development_')
    ? 'test'
    : /live|production/i.test(secretKey) || secretKey.startsWith('xnd_production_')
      ? 'live'
      : 'unknown';

  return { configured: true, provider, envVarName: envName, secretKey, merchantId, mode };
}

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const gw = detectGateway();
  if (!gw.configured || !gw.secretKey || !gw.provider) {
    return res.status(200).json({
      ok: false, configured: false, readyForCashIn: false, provider: null, mode: 'unknown',
      message: 'Walang BayadGate o payment secret key na naka-load sa server environment.',
    });
  }

  try {
    if (gw.provider === 'bayadgate') {
      if (!gw.merchantId) {
        return res.status(200).json({
          ok: false, configured: true, readyForCashIn: false, provider: 'bayadgate', mode: gw.mode,
          message: `BayadGate secret key (${gw.envVarName}) detected, pero kulang pa ng BAYADGATE_MERCHANT_ID.`,
        });
      }
      const host = (firstHeader(req.headers?.['x-forwarded-host']) || firstHeader(req.headers?.host) || 'localhost:3000').split(',')[0].trim();
      const proto = (firstHeader(req.headers?.['x-forwarded-proto']) || 'https').split(',')[0].trim() === 'http' ? 'http' : 'https';
      const origin = `${proto}://${host}`;
      const probeOrderId = `PROBE_${Date.now()}`;
      const fields: Record<string, string> = {
        merchant_id: gw.merchantId,
        order_id: probeOrderId,
        amount: '50.00',
        redirect_url: `${origin}/?payment_status=success&provider=bayadgate&order_ref=${encodeURIComponent(probeOrderId)}`,
      };
      const chain = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('&');
      fields.sign = crypto.createHash('md5').update(`${chain}&key=${gw.secretKey}`).digest('hex');

      const upstream = await fetch('https://bayadgate.com/api/checkout.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields).toString(),
      });
      const rawText = await upstream.text();
      let parsed: Record<string, unknown> = {};
      try { parsed = JSON.parse(rawText); } catch {}
      const checkoutLink = (parsed.checkout_url as string) || (parsed.qr_url as string) || (parsed.url as string) || ((parsed.data as Record<string, unknown> | undefined)?.checkout_url as string) || '';
      const isHealthy = upstream.ok && Boolean(checkoutLink);
      return res.status(200).json({
        ok: isHealthy, configured: true, readyForCashIn: isHealthy, provider: 'bayadgate', mode: gw.mode, httpStatus: upstream.status,
        message: isHealthy ? '✅ Verified! BayadGate secret key & Merchant ID ay active!' : `BayadGate API returned HTTP ${upstream.status}.`,
      });
    }

    const urls: Record<string, string> = {
      paymongo: 'https://api.paymongo.com/v1/webhooks',
      xendit: 'https://api.xendit.co/balance',
      stripe: 'https://api.stripe.com/v1/balance',
      payrex: 'https://api.payrexhq.com/checkout_sessions',
    };
    const checkUrl = urls[gw.provider];
    if (!checkUrl) {
      const validFormat = gw.secretKey.startsWith('sk-');
      return res.status(200).json({
        ok: validFormat, configured: true, readyForCashIn: validFormat, provider: gw.provider, mode: gw.mode,
        message: validFormat ? `Maya secret key (${gw.mode}) is ready.` : 'Maya key format invalid.',
      });
    }

    const upstream = await fetch(checkUrl, {
      method: 'GET',
      headers: { Authorization: `Basic ${Buffer.from(`${gw.secretKey}:`).toString('base64')}`, Accept: 'application/json' },
    });
    return res.status(200).json({
      ok: upstream.ok, configured: true, readyForCashIn: upstream.ok, provider: gw.provider, mode: gw.mode, httpStatus: upstream.status,
      message: upstream.ok ? `✅ Verified! ${gw.provider.toUpperCase()} secret key is active!` : `Gateway returned HTTP ${upstream.status}.`,
    });
  } catch {
    return res.status(502).json({
      ok: false, configured: true, readyForCashIn: false, provider: gw.provider, mode: gw.mode,
      message: 'Hindi maabot ang payment gateway server sa ngayon.',
    });
  }
}
