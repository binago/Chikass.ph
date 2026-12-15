import { firstQueryString, VercelApiRequest, VercelApiResponse } from './_shared/whitetrafsa';

let externalDictsCache: {
  fetchedAt: number;
  data: {
    country: string[];
    region: string[];
    language: string[];
    tag: string[];
    sortBy: string[];
    sortOrder: string[];
    gender: string[];
    broadcastGender: string[];
    profileEthnicity: string[];
    profileBodyType: string[];
    profileHairColor: string[];
    profileEyesColor: string[];
    profileSubculture: string[];
  };
} | null = null;

const DICTS_CACHE_TTL_MS = 15 * 60 * 1000;

export default async function handler(req: VercelApiRequest, res: VercelApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const now = Date.now();
    if (!externalDictsCache || now - externalDictsCache.fetchedAt > DICTS_CACHE_TTL_MS) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const upstreamResp = await fetch('https://go.whitetrafsa.com/api/dicts', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!upstreamResp.ok) {
        return res.status(502).json({
          error: `External dicts API returned HTTP ${upstreamResp.status}`,
        });
      }

      const raw = (await upstreamResp.json()) as Record<string, unknown>;
      const toCleanStringArray = (val: unknown, maxLen: number): string[] =>
        Array.isArray(val)
          ? val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, maxLen)
          : [];

      externalDictsCache = {
        fetchedAt: now,
        data: {
          country: toCleanStringArray(raw.country, 300),
          region: toCleanStringArray(raw.region, 200),
          language: toCleanStringArray(raw.language, 100),
          tag: toCleanStringArray(raw.tag, 3500),
          sortBy: toCleanStringArray(raw.sortBy, 50),
          sortOrder: toCleanStringArray(raw.sortOrder, 10),
          gender: toCleanStringArray(raw.gender, 30),
          broadcastGender: toCleanStringArray(raw.broadcastGender, 20),
          profileEthnicity: toCleanStringArray(raw.profileEthnicity, 40),
          profileBodyType: toCleanStringArray(raw.profileBodyType, 20),
          profileHairColor: toCleanStringArray(raw.profileHairColor, 20),
          profileEyesColor: toCleanStringArray(raw.profileEyesColor, 20),
          profileSubculture: toCleanStringArray(raw.profileSubculture, 40),
        },
      };
    }

    const tagSearch = firstQueryString(req.query.q).trim().toLowerCase();
    const cached = externalDictsCache.data;
    const filteredTags = tagSearch
      ? cached.tag.filter((t) => t.toLowerCase().includes(tagSearch)).slice(0, 60)
      : cached.tag;

    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
    return res.status(200).json({
      ...cached,
      tag: filteredTags,
      totalTagsCount: cached.tag.length,
    });
  } catch {
    return res.status(502).json({
      error: 'Unable to fetch dictionaries from external API right now.',
    });
  }
}
