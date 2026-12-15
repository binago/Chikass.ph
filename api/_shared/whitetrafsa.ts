export interface VercelApiRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

export interface VercelApiResponse {
  status: (code: number) => VercelApiResponse;
  json: (data: unknown) => void;
  send: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export function sanitizeHttpsUrl(raw: unknown): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // Ignore malformed URLs
  }
  return '';
}

export function firstQueryString(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : '';
  return typeof val === 'string' ? val : '';
}

export interface NormalizedExternalModel {
  id: string;
  externalId: string;
  username: string;
  avatarUrl: string;
  snapshotUrl: string;
  streamUrl: string;
  countryCode: string;
  gender: string;
  status: string;
  isPrivate: boolean;
  viewersCount: number;
  favoritedCount: number;
  broadcastHD: boolean;
  languages: string[];
  tags: string[];
}

export function normalizeExternalModelsPayload(
  rawModels: Array<Record<string, unknown>>,
  countryParam: string
): NormalizedExternalModel[] {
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

      const streamObj = (item.stream && typeof item.stream === 'object' ? item.stream : {}) as Record<
        string,
        unknown
      >;
      const streamUrls = (streamObj.urls && typeof streamObj.urls === 'object'
        ? streamObj.urls
        : {}) as Record<string, unknown>;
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
      const tags = Array.isArray(item.tags)
        ? item.tags.filter((t): t is string => typeof t === 'string').slice(0, 10)
        : [];

      return {
        id: `ext_${idStr}`,
        externalId: idStr,
        username,
        avatarUrl,
        snapshotUrl,
        streamUrl,
        countryCode,
        gender: typeof item.gender === 'string' ? item.gender : 'female',
        status,
        isPrivate,
        viewersCount,
        favoritedCount,
        broadcastHD: Boolean(item.broadcastHD),
        languages,
        tags,
      };
    })
    .filter((m): m is NormalizedExternalModel => m !== null);

  if (countryParam && countryParam !== 'all') {
    return normalizedAll.filter((m) => m.countryCode.toLowerCase() === countryParam);
  }
  return normalizedAll;
}
