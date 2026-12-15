import {
  firstQueryString,
  normalizeExternalModelsPayload,
  VercelApiRequest,
  VercelApiResponse,
} from './_shared/whitetrafsa';

const externalModelsBatchCache = new Map<string, { fetchedAt: number; payload: unknown }>();
const MODELS_CACHE_TTL_MS = 60 * 1000;

const ALLOWED_GENDERS = new Set([
  'female',
  'male',
  'couple',
  'trans',
  'tranny',
  'maleFemale',
  'females',
  'males',
  'trannies',
  'maleTranny',
  'femaleTranny',
  'femaleTrans',
  'maleTrans',
]);

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const upstreamUrl = new URL('https://go.whitetrafsa.com/api/models');

  const defaultParamsRaw = process.env.WHITETRAFSA_DEFAULT_PARAMS?.trim();
  if (defaultParamsRaw) {
    const defaults = new URLSearchParams(defaultParamsRaw);
    defaults.forEach((v, k) => {
      if (/^[a-zA-Z0-9_.-]{1,40}$/.test(k) && v.trim()) {
        upstreamUrl.searchParams.set(k, v.trim().slice(0, 80));
      }
    });
  }

  const limitRaw = Number(firstQueryString(req.query.limit) || 400);
  const limit = Number.isFinite(limitRaw) ? Math.min(400, Math.max(1, Math.floor(limitRaw))) : 400;
  upstreamUrl.searchParams.set('limit', String(limit));

  const offsetQuery = firstQueryString(req.query.offset);
  if (offsetQuery) {
    const offsetRaw = Number(offsetQuery);
    if (Number.isFinite(offsetRaw) && offsetRaw >= 0 && offsetRaw <= 25000) {
      upstreamUrl.searchParams.set('offset', String(Math.floor(offsetRaw)));
    }
  }

  const genderParam = firstQueryString(req.query.gender).trim() || 'female';
  if (genderParam && genderParam !== 'all' && ALLOWED_GENDERS.has(genderParam)) {
    upstreamUrl.searchParams.set('gender', genderParam);
  }

  const countryParam = firstQueryString(req.query.modelsCountry).trim().toLowerCase();
  if (countryParam && countryParam !== 'all' && /^[a-z]{2}$/.test(countryParam)) {
    upstreamUrl.searchParams.set('modelsCountry', countryParam);
  }

  const tagParam = firstQueryString(req.query.tag).trim();
  if (tagParam && /^[a-zA-Z0-9/_-]{1,80}$/.test(tagParam)) {
    upstreamUrl.searchParams.set('tag', tagParam);
  }

  const queryUserId = firstQueryString(req.query.userId).trim();
  const envUserId = process.env.WHITETRAFSA_USER_ID?.trim() || '';
  const rawUserId = queryUserId || envUserId;
  const sanitizedUserId = rawUserId.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
  if (sanitizedUserId) {
    upstreamUrl.searchParams.set('userId', sanitizedUserId);
  }

  for (const [k, rawV] of Object.entries(req.query)) {
    if (['limit', 'offset', 'gender', 'modelsCountry', 'tag', 'userId'].includes(k)) continue;
    const v = firstQueryString(rawV).trim();
    if (/^[a-zA-Z0-9_.-]{1,32}$/.test(k) && v && v.length <= 80) {
      upstreamUrl.searchParams.set(k, v);
    }
  }

  const cacheKey = upstreamUrl.toString();
  const cachedEntry = externalModelsBatchCache.get(cacheKey);
  if (cachedEntry && Date.now() - cachedEntry.fetchedAt < MODELS_CACHE_TTL_MS) {
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json(cachedEntry.payload);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    const upstreamResp = await fetch(cacheKey, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!upstreamResp.ok) {
      return res.status(502).json({
        error: `External models API returned HTTP ${upstreamResp.status}`,
        models: [],
        total: 0,
      });
    }

    const data = (await upstreamResp.json()) as {
      count?: number;
      total?: number;
      models?: Array<Record<string, unknown>>;
    };

    const rawModels = Array.isArray(data?.models) ? data.models : [];
    const normalizedModels = normalizeExternalModelsPayload(rawModels, countryParam);

    const responsePayload = {
      count: normalizedModels.length,
      rawCount: rawModels.length,
      total: Number(data?.total) || normalizedModels.length,
      userIdConfigured: Boolean(sanitizedUserId),
      models: normalizedModels,
    };

    if (externalModelsBatchCache.size > 60) {
      const firstKey = externalModelsBatchCache.keys().next().value;
      if (firstKey) externalModelsBatchCache.delete(firstKey);
    }
    externalModelsBatchCache.set(cacheKey, { fetchedAt: Date.now(), payload: responsePayload });

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    return res.status(200).json(responsePayload);
  } catch {
    return res.status(502).json({
      error: 'Unable to fetch live models from external API right now.',
      models: [],
      total: 0,
    });
  }
}
