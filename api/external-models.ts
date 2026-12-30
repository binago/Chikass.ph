interface ReqLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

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

function firstParam(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : '';
  return typeof val === 'string' ? val : '';
}

function sanitizeHttpsUrl(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {}
  return '';
}

export default async function handler(req: ReqLike, res: ResLike) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const query = req.query || {};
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

  const limitRaw = Number(firstParam(query.limit) || 400);
  const limit = Number.isFinite(limitRaw) ? Math.min(400, Math.max(1, Math.floor(limitRaw))) : 400;
  upstreamUrl.searchParams.set('limit', String(limit));

  const offsetQuery = firstParam(query.offset);
  if (offsetQuery) {
    const offsetRaw = Number(offsetQuery);
    if (Number.isFinite(offsetRaw) && offsetRaw >= 0 && offsetRaw <= 25000) {
      upstreamUrl.searchParams.set('offset', String(Math.floor(offsetRaw)));
    }
  }

  const genderParam = firstParam(query.gender).trim() || 'female';
  if (genderParam && genderParam !== 'all' && ALLOWED_GENDERS.has(genderParam)) {
    upstreamUrl.searchParams.set('gender', genderParam);
  }

  const countryParam = firstParam(query.modelsCountry).trim().toLowerCase();
  if (countryParam && countryParam !== 'all' && /^[a-z]{2}$/.test(countryParam)) {
    upstreamUrl.searchParams.set('modelsCountry', countryParam);
  }

  const tagParam = firstParam(query.tag).trim();
  if (tagParam && /^[a-zA-Z0-9/_-]{1,80}$/.test(tagParam)) {
    upstreamUrl.searchParams.set('tag', tagParam);
  }

  const queryUserId = firstParam(query.userId).trim();
  const envUserId = process.env.WHITETRAFSA_USER_ID?.trim() || '';
  const rawUserId = queryUserId || envUserId;
  const sanitizedUserId = rawUserId.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
  if (sanitizedUserId) {
    upstreamUrl.searchParams.set('userId', sanitizedUserId);
  }

  for (const [k, rawV] of Object.entries(query)) {
    if (['limit', 'offset', 'gender', 'modelsCountry', 'tag', 'userId'].includes(k)) continue;
    const v = firstParam(rawV).trim();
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
    const timeout = setTimeout(() => controller.abort(), 9000);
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
    const normalizedAll = rawModels
      .map((item) => {
        const idStr = String(item.id ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
        const username = typeof item.username === 'string' ? item.username.trim().slice(0, 64) : '';
        if (!idStr || !username) return null;

        const status = typeof item.status === 'string' ? item.status.toLowerCase() : 'public';
        const isPrivate = status !== 'public';
        const avatarUrl = sanitizeHttpsUrl(item.avatarUrl);
        const snapshotUrl =
          sanitizeHttpsUrl(item.previewUrlThumbBig) ||
          sanitizeHttpsUrl(item.snapshotUrl) ||
          sanitizeHttpsUrl(item.previewUrl) ||
          avatarUrl;

        const streamObj = (item.stream && typeof item.stream === 'object' ? item.stream : {}) as Record<string, unknown>;
        const streamUrls = (streamObj.urls && typeof streamObj.urls === 'object' ? streamObj.urls : {}) as Record<string, unknown>;
        const streamUrl =
          sanitizeHttpsUrl(streamObj.url) ||
          sanitizeHttpsUrl(streamUrls['480p']) ||
          sanitizeHttpsUrl(streamUrls.original) ||
          sanitizeHttpsUrl(streamUrls['240p']);

        const countryCode =
          typeof item.modelsCountry === 'string' ? item.modelsCountry.trim().toUpperCase().slice(0, 4) : 'INTL';
        const viewersCount = Number.isFinite(Number(item.viewersCount)) ? Number(item.viewersCount) : 0;
        const favoritedCount = Number.isFinite(Number(item.favoritedCount)) ? Number(item.favoritedCount) : 0;
        const languages = Array.isArray(item.languages)
          ? item.languages.filter((l): l is string => typeof l === 'string').slice(0, 5)
          : [];
        const baseTags = Array.isArray(item.tags)
          ? item.tags.filter((t): t is string => typeof t === 'string')
          : [];
        const inferredTags = new Set<string>(baseTags);
        if (tagParam) {
          inferredTags.add(tagParam);
          const slug = tagParam.includes('/') ? tagParam.split('/').pop() || '' : tagParam;
          if (slug) inferredTags.add(slug);
          if (/teen/i.test(tagParam)) {
            inferredTags.add('teen');
            inferredTags.add('teens');
          }
          if (/pinay|filipina/i.test(tagParam)) {
            inferredTags.add('pinay');
          }
        }
        if (countryCode.toLowerCase() === 'ph') {
          inferredTags.add('pinay');
        }
        const itemGender = typeof item.gender === 'string' ? item.gender.toLowerCase() : '';
        if (genderParam.toLowerCase() === 'couple' || itemGender.includes('couple')) {
          inferredTags.add('couple');
          inferredTags.add('couples');
        }
        const tags = Array.from(inferredTags).slice(0, 12);

        return {
          id: `ext_${idStr}`,
          externalId: idStr,
          username,
          avatarUrl,
          snapshotUrl,
          streamUrl,
          countryCode,
          gender: typeof item.gender === 'string' ? item.gender : (genderParam || 'female'),
          status,
          isPrivate,
          viewersCount,
          favoritedCount,
          broadcastHD: Boolean(item.broadcastHD),
          languages,
          tags,
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);

    const normalizedModels =
      countryParam && countryParam !== 'all'
        ? normalizedAll.filter((m) => m.countryCode.toLowerCase() === countryParam)
        : normalizedAll;

    const responsePayload = {
      count: normalizedModels.length,
      rawCount: normalizedAll.length,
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
