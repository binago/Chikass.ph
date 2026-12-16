import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import moderateFrameHandler from './api/moderate-frame.js';

interface ChatMessage {
  id: string;
  roomId: string;
  senderName: string;
  senderRole: 'user' | 'model' | 'admin';
  text: string;
  timestamp: string;
}

interface ClientMeta {
  roomId: string | null;
  senderName: string;
  senderRole: 'user' | 'model' | 'admin';
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MAX_MESSAGES_PER_ROOM = 200;

function normalizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return 'general';
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'general';
}

type GatewayProvider = 'bayadgate' | 'paymongo' | 'xendit' | 'stripe' | 'maya' | 'payrex';

interface DetectedGatewayConfig {
  configured: boolean;
  provider: GatewayProvider | null;
  envVarName: string | null;
  secretKey: string | null;
  merchantId: string | null;
  mode: 'test' | 'live' | 'unknown';
}

interface PaymentOrderRecord {
  sessionId: string;
  provider: GatewayProvider;
  amount: number;
  username: string;
  modelName: string;
  status: 'pending' | 'paid' | 'failed';
  credited: boolean;
  createdAt: number;
}

const KNOWN_GATEWAY_ENV_VARS = [
  'BAYADGATE_SECRET_KEY',
  'BAYADGATE_SECRET',
  'BAYADGATE_KEY',
  'BAYADGATE_API_KEY',
  'BayadGate',
  'BAYADGATE',
  'PAYMONGO_SECRET_KEY',
  'PAYMONGO_SECRET',
  'PAYMONGO_KEY',
  'XENDIT_SECRET_KEY',
  'XENDIT_KEY',
  'STRIPE_SECRET_KEY',
  'STRIPE_KEY',
  'MAYA_SECRET_KEY',
  'MAYA_KEY',
  'PAYREX_SECRET_KEY',
  'PAYREX_KEY',
  'PAYMENT_GATEWAY_SECRET_KEY',
  'PAYMENT_SECRET_KEY',
  'GATEWAY_SECRET_KEY',
  'GCASH_SECRET_KEY',
  'GCASH_SECRET',
  'GCASH_KEY',
  'PAYMENT_KEY',
  'SECRET_KEY',
] as const;

const KNOWN_MERCHANT_ID_ENV_VARS = [
  'BAYADGATE_MERCHANT_ID',
  'BAYADGATE_MID',
  'MERCHANT_ID',
  'MID',
] as const;

const NON_PAYMENT_ENV_EXCLUSIONS = /^(GEMINI_API_KEY|SESSION_SECRET|JWT_SECRET|NEXTAUTH_SECRET|CSP_HEADER_VALUE|NODE_OPTIONS|PATH|PLAYWRIGHT_.*|npm_.*)$/i;

function isPaymentSecretPrefix(val: string): boolean {
  return (
    val.startsWith('sk_live_') ||
    val.startsWith('sk_test_') ||
    val.startsWith('rk_live_') ||
    val.startsWith('rk_test_') ||
    val.startsWith('xnd_development_') ||
    val.startsWith('xnd_production_') ||
    val.startsWith('sk-')
  );
}

function detectPaymentGateway(): DetectedGatewayConfig {
  let matchedEnvName: string | null = null;
  let matchedKey: string | null = null;

  for (const keyName of KNOWN_GATEWAY_ENV_VARS) {
    const val = process.env[keyName]?.trim();
    if (val) {
      matchedEnvName = keyName;
      matchedKey = val;
      break;
    }
  }

  // Pass 2: match by payment secret key prefix across all env vars
  if (!matchedKey) {
    for (const [k, v] of Object.entries(process.env)) {
      if (NON_PAYMENT_ENV_EXCLUSIONS.test(k)) continue;
      if (typeof v === 'string') {
        const trimmed = v.trim();
        if (trimmed.length > 8 && isPaymentSecretPrefix(trimmed)) {
          matchedEnvName = k;
          matchedKey = trimmed;
          break;
        }
      }
    }
  }

  // Pass 3: match by broad payment/secret env variable name
  if (!matchedKey) {
    for (const [k, v] of Object.entries(process.env)) {
      if (NON_PAYMENT_ENV_EXCLUSIONS.test(k)) continue;
      if (
        /(BAYADGATE|PAYMONGO|XENDIT|STRIPE|MAYA|PAYREX|PAYMENT|GATEWAY|GCASH|CHECKOUT|SECRET)/i.test(k) &&
        typeof v === 'string' &&
        v.trim().length > 8
      ) {
        matchedEnvName = k;
        matchedKey = v.trim();
        break;
      }
    }
  }

  if (!matchedKey || !matchedEnvName) {
    return { configured: false, provider: null, envVarName: null, secretKey: null, merchantId: null, mode: 'unknown' };
  }

  let merchantId: string | null = null;
  for (const midVar of KNOWN_MERCHANT_ID_ENV_VARS) {
    const val = process.env[midVar]?.trim();
    if (val) {
      merchantId = val;
      break;
    }
  }

  const explicitProvider = process.env.PAYMENT_GATEWAY_PROVIDER?.trim().toLowerCase();
  let provider: GatewayProvider = 'paymongo';

  if (
    explicitProvider === 'bayadgate' ||
    explicitProvider === 'paymongo' ||
    explicitProvider === 'xendit' ||
    explicitProvider === 'stripe' ||
    explicitProvider === 'maya' ||
    explicitProvider === 'payrex'
  ) {
    provider = explicitProvider;
  } else if (/bayadgate/i.test(matchedEnvName)) {
    provider = 'bayadgate';
  } else if (/xendit/i.test(matchedEnvName) || matchedKey.startsWith('xnd_')) {
    provider = 'xendit';
  } else if (/maya/i.test(matchedEnvName) || matchedKey.startsWith('sk-')) {
    provider = 'maya';
  } else if (/payrex/i.test(matchedEnvName)) {
    provider = 'payrex';
  } else if (
    /stripe/i.test(matchedEnvName) ||
    matchedKey.startsWith('sk_test_51') ||
    matchedKey.startsWith('sk_live_51') ||
    matchedKey.startsWith('rk_test_') ||
    matchedKey.startsWith('rk_live_')
  ) {
    provider = 'stripe';
  } else {
    provider = 'paymongo';
  }

  let mode: 'test' | 'live' | 'unknown' = 'unknown';
  if (/test|sandbox|development/i.test(matchedKey) || matchedKey.startsWith('xnd_development_')) {
    mode = 'test';
  } else if (/live|production/i.test(matchedKey) || matchedKey.startsWith('xnd_production_')) {
    mode = 'live';
  }

  return {
    configured: true,
    provider,
    envVarName: matchedEnvName,
    secretKey: matchedKey,
    merchantId,
    mode,
  };
}

function bayadgateSign(fields: Record<string, string>, secret: string): string {
  const sortedKeys = Object.keys(fields)
    .filter((k) => k !== 'sign' && fields[k] !== '' && fields[k] !== undefined && fields[k] !== null)
    .sort();
  const chain = sortedKeys.map((k) => `${k}=${fields[k]}`).join('&');
  return crypto.createHash('md5').update(`${chain}&key=${secret}`).digest('hex');
}

function getGatewaySupportedMethods(provider: GatewayProvider | null): string[] {
  if (provider === 'bayadgate') return ['gcash', 'maya', 'gotyme', 'qrph', 'bank_transfer'];
  if (provider === 'paymongo') return ['gcash', 'paymaya', 'qrph', 'grab_pay', 'card'];
  if (provider === 'xendit') return ['GCASH', 'PAYMAYA', 'GRABPAY', 'QRPH'];
  if (provider === 'payrex') return ['gcash', 'maya', 'qrph', 'card'];
  if (provider === 'maya') return ['maya', 'card', 'qrph'];
  if (provider === 'stripe') return ['card'];
  return [];
}

function resolveSafeReturnOrigin(req: express.Request, candidateUrl: unknown): string {
  const hostHeader = (req.get('x-forwarded-host') || req.get('host') || 'localhost:3000').split(',')[0].trim();
  const protoHeader = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
  const safeProtocol = protoHeader === 'https' ? 'https' : 'http';
  const fallbackOrigin = `${safeProtocol}://${hostHeader}`;

  if (typeof candidateUrl !== 'string' || !candidateUrl.trim()) {
    return fallbackOrigin;
  }
  try {
    const parsed = new URL(candidateUrl.trim());
    if ((parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.host === hostHeader) {
      return `${parsed.protocol}//${parsed.host}`;
    }
  } catch {
    // Ignore malformed returnUrl and fall back to server host
  }
  return fallbackOrigin;
}

function basicAuthHeader(secretKey: string): string {
  return `Basic ${Buffer.from(`${secretKey}:`).toString('base64')}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1500kb' }));

  // Server-authoritative payment order ledger (idempotent crediting guard)
  const paymentOrders = new Map<string, PaymentOrderRecord>();

  // Server-authoritative room chat history & active socket tracking
  const roomMessages = new Map<string, ChatMessage[]>();
  const roomClients = new Map<string, Set<WebSocket>>();
  const clientMeta = new WeakMap<WebSocket, ClientMeta>();

  const getRoomClients = (roomId: string): Set<WebSocket> => {
    let set = roomClients.get(roomId);
    if (!set) {
      set = new Set<WebSocket>();
      roomClients.set(roomId, set);
    }
    return set;
  };

  const broadcastToRoom = (roomId: string, payload: unknown) => {
    const clients = roomClients.get(roomId);
    if (!clients) return;
    const raw = JSON.stringify(payload);
    for (const ws of clients) {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(raw);
      }
    }
  };

  const broadcastPresence = (roomId: string) => {
    const clients = roomClients.get(roomId);
    const activeCount = clients ? clients.size : 0;
    const participants: { name: string; role: 'user' | 'model' | 'admin' }[] = [];
    if (clients) {
      for (const ws of clients) {
        const meta = clientMeta.get(ws);
        if (meta && ws.readyState === WebSocket.OPEN) {
          participants.push({ name: meta.senderName, role: meta.senderRole });
        }
      }
    }
    broadcastToRoom(roomId, {
      type: 'room:presence',
      roomId,
      activeCount,
      participants,
    });
  };

  const leaveCurrentRoom = (ws: WebSocket) => {
    const meta = clientMeta.get(ws);
    if (meta && meta.roomId) {
      const set = roomClients.get(meta.roomId);
      if (set) {
        set.delete(ws);
        const oldRoom = meta.roomId;
        meta.roomId = null;
        broadcastPresence(oldRoom);
      }
    }
  };

  // Optional REST endpoint to inspect or post room history
  app.get('/api/live-chat/:roomId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    res.json({
      roomId,
      messages: roomMessages.get(roomId) || [],
      activeCount: roomClients.get(roomId)?.size || 0,
    });
  });

  app.post('/api/live-chat/:roomId', (req, res) => {
    const roomId = normalizeRoomId(req.params.roomId);
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const rawText = typeof body.text === 'string' ? body.text.trim() : '';
    if (!rawText) {
      return res.status(400).json({ error: 'Message text is required.' });
    }
    const msgId =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim().slice(0, 80)
        : `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const existing = roomMessages.get(roomId) || [];
    if (!existing.some((m) => m.id === msgId)) {
      const chatMsg: ChatMessage = {
        id: msgId,
        roomId,
        senderName:
          typeof body.senderName === 'string' && body.senderName.trim()
            ? body.senderName.trim().slice(0, 48)
            : 'Viewer',
        senderRole: body.senderRole === 'admin' ? 'admin' : body.senderRole === 'model' ? 'model' : 'user',
        text: rawText.slice(0, 500),
        timestamp:
          typeof body.timestamp === 'string' && body.timestamp.trim()
            ? body.timestamp.trim().slice(0, 20)
            : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      roomMessages.set(roomId, [...existing, chatMsg].slice(-MAX_MESSAGES_PER_ROOM));
      broadcastToRoom(roomId, {
        type: 'chat:message',
        roomId,
        message: chatMsg,
      });
    }
    return res.json({ ok: true });
  });

  // Global active website theme & layout preset (configured via Admin Dashboard)
  let activeSiteThemeState: { themeId: string; layoutOverride: string | null } = {
    themeId: 'chikas-yellowflix-noir',
    layoutOverride: null,
  };

  app.get('/api/site-theme', (_req, res) => {
    res.json(activeSiteThemeState);
  });

  app.post('/api/site-theme', (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const themeId =
      typeof body.themeId === 'string' && body.themeId.trim()
        ? body.themeId.trim().slice(0, 64)
        : 'chikas-yellowflix-noir';
    const layoutOverride =
      typeof body.layoutOverride === 'string' && body.layoutOverride.trim()
        ? body.layoutOverride.trim().slice(0, 40)
        : null;
    activeSiteThemeState = { themeId, layoutOverride };
    res.json({ ok: true, ...activeSiteThemeState });
  });

  // Strict HTTPS URL sanitizer for third-party model media/stream fields
  const sanitizeHttpsUrl = (raw: unknown): string => {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    try {
      const parsed = new URL(raw.trim());
      if (parsed.protocol === 'https:') {
        return parsed.toString();
      }
    } catch {
      // Invalid URL
    }
    return '';
  };

  // In-memory cache for Whitetrafsa dictionaries (https://go.whitetrafsa.com/api/dicts)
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

  app.get('/api/external-dicts', async (req, res) => {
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

      const tagSearch = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const cached = externalDictsCache.data;
      const filteredTags = tagSearch
        ? cached.tag.filter((t) => t.toLowerCase().includes(tagSearch)).slice(0, 60)
        : cached.tag;

      return res.json({
        ...cached,
        tag: filteredTags,
        totalTagsCount: cached.tag.length,
      });
    } catch {
      return res.status(502).json({
        error: 'Unable to fetch dictionaries from external API right now.',
      });
    }
  });

  // Short 60s response cache for /api/external-models batches
  const externalModelsBatchCache = new Map<string, { fetchedAt: number; payload: unknown }>();
  const MODELS_CACHE_TTL_MS = 60 * 1000;

  // Whitetrafsa Live Models API Proxy (https://go.whitetrafsa.com/api/models)
  app.get('/api/external-models', async (req, res) => {
    const upstreamUrl = new URL('https://go.whitetrafsa.com/api/models');

    // Apply optional server default params from env (if configured)
    const defaultParamsRaw = process.env.WHITETRAFSA_DEFAULT_PARAMS?.trim();
    if (defaultParamsRaw) {
      const defaults = new URLSearchParams(defaultParamsRaw);
      defaults.forEach((v, k) => {
        if (/^[a-zA-Z0-9_.-]{1,40}$/.test(k) && v.trim()) {
          upstreamUrl.searchParams.set(k, v.trim().slice(0, 80));
        }
      });
    }

    const limitRaw = Number(req.query.limit ?? 400);
    const limit = Number.isFinite(limitRaw) ? Math.min(400, Math.max(1, Math.floor(limitRaw))) : 400;
    upstreamUrl.searchParams.set('limit', String(limit));

    if (req.query.offset !== undefined) {
      const offsetRaw = Number(req.query.offset);
      if (Number.isFinite(offsetRaw) && offsetRaw >= 0 && offsetRaw <= 25000) {
        upstreamUrl.searchParams.set('offset', String(Math.floor(offsetRaw)));
      }
    }

    const allowedGenders = new Set([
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
    const genderParam = typeof req.query.gender === 'string' ? req.query.gender.trim() : 'female';
    if (genderParam && genderParam !== 'all' && allowedGenders.has(genderParam)) {
      upstreamUrl.searchParams.set('gender', genderParam);
    }

    const countryParam = typeof req.query.modelsCountry === 'string' ? req.query.modelsCountry.trim().toLowerCase() : '';
    if (countryParam && countryParam !== 'all' && /^[a-z]{2}$/.test(countryParam)) {
      upstreamUrl.searchParams.set('modelsCountry', countryParam);
    }

    const tagParam = typeof req.query.tag === 'string' ? req.query.tag.trim() : '';
    if (tagParam && /^[a-zA-Z0-9/_-]{1,80}$/.test(tagParam)) {
      upstreamUrl.searchParams.set('tag', tagParam);
    }

    const queryUserId = typeof req.query.userId === 'string' ? req.query.userId.trim() : '';
    const envUserId = process.env.WHITETRAFSA_USER_ID?.trim() || '';
    const rawUserId = queryUserId || envUserId;
    const sanitizedUserId = rawUserId.replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 64);
    if (sanitizedUserId) {
      upstreamUrl.searchParams.set('userId', sanitizedUserId);
    }

    // Forward any explicit safe extra dictionary/filter parameters matching key=value
    for (const [k, v] of Object.entries(req.query)) {
      if (['limit', 'offset', 'gender', 'modelsCountry', 'tag', 'userId'].includes(k)) continue;
      if (/^[a-zA-Z0-9_.-]{1,32}$/.test(k) && typeof v === 'string' && v.trim() && v.trim().length <= 80) {
        upstreamUrl.searchParams.set(k, v.trim());
      }
    }

    const cacheKey = upstreamUrl.toString();
    const cachedEntry = externalModelsBatchCache.get(cacheKey);
    if (cachedEntry && Date.now() - cachedEntry.fetchedAt < MODELS_CACHE_TTL_MS) {
      return res.json(cachedEntry.payload);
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
        .filter((m): m is NonNullable<typeof m> => m !== null);

      // If modelsCountry filter was explicitly requested, drop global tail padding so only that country appears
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

      return res.json(responsePayload);
    } catch {
      return res.status(502).json({
        error: 'Unable to fetch live models from external API right now.',
        models: [],
        total: 0,
      });
    }
  });

  // Live Stream Visual Safety Interceptor (Gemini Vision SFW Frame/Image Check)
  app.post('/api/moderate-frame', (req, res) => {
    void moderateFrameHandler(req, res);
  });

  // Payment Gateway Status (never exposes secret key values)
  app.get('/api/payments/gateway-status', (_req, res) => {
    const gw = detectPaymentGateway();
    const needsMerchantId = gw.provider === 'bayadgate' && !gw.merchantId;
    res.json({
      configured: gw.configured,
      provider: gw.provider,
      envVarName: gw.envVarName,
      hasMerchantId: Boolean(gw.merchantId),
      mode: gw.mode,
      supportedMethods: getGatewaySupportedMethods(gw.provider),
      message: !gw.configured
        ? 'No payment gateway secret key detected on the server environment yet. Configure your gateway secret key in Secrets and restart.'
        : needsMerchantId
          ? `Payment gateway key detected (${gw.envVarName}), but Merchant ID is also required to create a checkout session.`
          : `Payment gateway secret key detected (${gw.provider?.toUpperCase()} • ${gw.mode} mode). Ready to test Cash-In.`,
    });
  });

  // Payment Gateway Connectivity & Key Validation Check
  app.post('/api/payments/test-connection', async (req, res) => {
    const gw = detectPaymentGateway();
    if (!gw.configured || !gw.secretKey || !gw.provider) {
      return res.status(200).json({
        ok: false,
        configured: false,
        readyForCashIn: false,
        provider: null,
        mode: 'unknown',
        message:
          'No payment gateway secret key loaded on the server environment. Configure your gateway key in Secrets and restart the server.',
      });
    }

    try {
      if (gw.provider === 'bayadgate') {
        if (!gw.merchantId) {
          return res.json({
            ok: false,
            configured: true,
            readyForCashIn: false,
            provider: 'bayadgate',
            mode: gw.mode,
            message: `Gateway secret key (${gw.envVarName}) detected, but Merchant ID is missing in Secrets.`,
          });
        }

        const probeOrigin = resolveSafeReturnOrigin(req, '');
        const probeOrderId = `PROBE_${Date.now()}`;
        const probeFields: Record<string, string> = {
          merchant_id: gw.merchantId,
          order_id: probeOrderId,
          amount: '50.00',
          redirect_url: `${probeOrigin}/?payment_status=success&provider=bayadgate&order_ref=${encodeURIComponent(probeOrderId)}`,
        };
        probeFields.sign = bayadgateSign(probeFields, gw.secretKey);

        const upstream = await fetch('https://bayadgate.com/api/checkout.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(probeFields).toString(),
        });
        const rawText = await upstream.text();
        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = {};
        }
        const checkoutLink =
          (parsed.checkout_url as string) ||
          (parsed.qr_url as string) ||
          (parsed.url as string) ||
          ((parsed.data as Record<string, unknown> | undefined)?.checkout_url as string) ||
          '';
        const isHealthy = upstream.ok && Boolean(checkoutLink);
        return res.json({
          ok: isHealthy,
          configured: true,
          readyForCashIn: isHealthy,
          provider: 'bayadgate',
          mode: gw.mode,
          httpStatus: upstream.status,
          message: isHealthy
            ? 'Verified! Payment gateway secret key & Merchant ID are active and ready for User Cash-In.'
            : `Payment gateway returned an error (HTTP ${upstream.status}${typeof parsed.message === 'string' ? `: ${parsed.message}` : ''}).`,
        });
      }

      let checkUrl = '';
      if (gw.provider === 'paymongo') {
        checkUrl = 'https://api.paymongo.com/v1/webhooks';
      } else if (gw.provider === 'xendit') {
        checkUrl = 'https://api.xendit.co/balance';
      } else if (gw.provider === 'stripe') {
        checkUrl = 'https://api.stripe.com/v1/balance';
      } else if (gw.provider === 'payrex') {
        checkUrl = 'https://api.payrexhq.com/checkout_sessions';
      } else {
        const validFormat = gw.secretKey.startsWith('sk-');
        return res.json({
          ok: validFormat,
          configured: true,
          readyForCashIn: validFormat,
          provider: gw.provider,
          mode: gw.mode,
          message: validFormat
            ? `Maya secret key (${gw.mode}) is loaded and ready for Cash-In.`
            : 'Maya secret key format appears invalid (expected sk-...).',
        });
      }

      const upstream = await fetch(checkUrl, {
        method: 'GET',
        headers: {
          Authorization: basicAuthHeader(gw.secretKey),
          Accept: 'application/json',
        },
      });

      const isHealthy = upstream.ok;
      return res.json({
        ok: isHealthy,
        configured: true,
        readyForCashIn: isHealthy,
        provider: gw.provider,
        mode: gw.mode,
        httpStatus: upstream.status,
        message: isHealthy
          ? `✅ Verified! ${gw.provider.toUpperCase()} (${gw.mode} mode) secret key is active and ready for User Cash-In!`
          : `Secret key found (${gw.provider.toUpperCase()}), pero nag-return ng HTTP ${upstream.status} mula sa payment gateway API. Paki-verify kung tama at active ang key.`,
      });
    } catch {
      return res.status(502).json({
        ok: false,
        configured: true,
        readyForCashIn: false,
        provider: gw.provider,
        mode: gw.mode,
        message: 'Hindi maabot ang payment gateway server sa ngayon. Subukan ulit pagkatapos ng ilang segundo.',
      });
    }
  });

  // Create Online Cash-In Checkout Session (PayMongo / Xendit / Stripe / PayRex / Maya)
  app.post('/api/payments/create-checkout', async (req, res) => {
    const gw = detectPaymentGateway();
    if (!gw.configured || !gw.secretKey || !gw.provider) {
      return res.status(503).json({
        configured: false,
        error:
          'Payment gateway secret key is not configured on the server yet. Add PAYMONGO_SECRET_KEY or PAYMENT_GATEWAY_SECRET_KEY in Settings → Secrets.',
      });
    }

    const body = req.body as Record<string, unknown>;
    const amountNum = typeof body?.amount === 'number' ? body.amount : Number(body?.amount);
    if (!Number.isFinite(amountNum) || Math.floor(amountNum) !== amountNum || amountNum < 50 || amountNum > 100000) {
      return res.status(400).json({ error: 'Invalid cash-in amount. Must be a whole number from ₱50 to ₱100,000.' });
    }

    const rawUsername = typeof body?.username === 'string' ? body.username.trim().replace(/^@/, '') : '';
    const username = rawUsername.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 48);
    if (!username) {
      return res.status(400).json({ error: 'Valid registered username is required.' });
    }

    const modelName =
      typeof body?.modelName === 'string' ? body.modelName.trim().slice(0, 64) : 'CHIKAS.PH Credit';

    const origin = resolveSafeReturnOrigin(req, body?.returnUrl);
    const localOrderRef = `chk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    try {
      let sessionId = '';
      let checkoutUrl = '';

      if (gw.provider === 'bayadgate') {
        if (!gw.merchantId) {
          return res.status(400).json({
            error: 'Online checkout requires BAYADGATE_MERCHANT_ID in Settings → Secrets alongside your payment secret key.',
          });
        }
        const successUrl = `${origin}/?payment_status=success&provider=bayadgate&order_ref=${encodeURIComponent(localOrderRef)}`;
        const notifyUrl = `${origin}/api/payments/bayadgate-webhook`;
        const fields: Record<string, string> = {
          merchant_id: gw.merchantId,
          order_id: localOrderRef,
          amount: amountNum.toFixed(2),
          redirect_url: successUrl,
          notify_url: notifyUrl,
        };
        fields.sign = bayadgateSign(fields, gw.secretKey);

        const response = await fetch('https://bayadgate.com/api/checkout.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams(fields).toString(),
        });
        const payload = (await response.json()) as {
          checkout_url?: string;
          qr_url?: string;
          url?: string;
          trade_no?: string;
          order_id?: string;
          message?: string;
          error?: string;
          data?: { checkout_url?: string; qr_url?: string };
        };
        const resolvedUrl =
          payload?.checkout_url || payload?.qr_url || payload?.url || payload?.data?.checkout_url || payload?.data?.qr_url || '';
        if (!response.ok || !resolvedUrl) {
          return res.status(502).json({
            error: payload?.message || payload?.error || 'Payment checkout creation failed.',
          });
        }
        sessionId = payload?.trade_no || payload?.order_id || localOrderRef;
        checkoutUrl = resolvedUrl;
      } else if (gw.provider === 'paymongo') {
        const successUrl = `${origin}/?payment_status=success&provider=paymongo&order_ref=${encodeURIComponent(localOrderRef)}`;
        const cancelUrl = `${origin}/?payment_status=cancelled&provider=paymongo`;

        const response = await fetch('https://api.paymongo.com/v1/checkout_sessions', {
          method: 'POST',
          headers: {
            Authorization: basicAuthHeader(gw.secretKey),
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            data: {
              attributes: {
                billing: {
                  name: `@${username}`,
                },
                description: `CHIKAS.PH Credit Cash-In for @${username}`,
                line_items: [
                  {
                    currency: 'PHP',
                    amount: amountNum * 100,
                    name: `CHIKAS.PH Wallet Cash-In (₱${amountNum})`,
                    quantity: 1,
                    description: `Credit Top-Up for @${username}`,
                  },
                ],
                payment_method_types: ['gcash', 'paymaya', 'qrph', 'grab_pay', 'card'],
                reference_number: localOrderRef,
                send_email_receipt: false,
                show_description: true,
                show_line_items: true,
                success_url: successUrl,
                cancel_url: cancelUrl,
              },
            },
          }),
        });

        const payload = (await response.json()) as {
          data?: { id?: string; attributes?: { checkout_url?: string } };
          errors?: Array<{ detail?: string }>;
        };
        if (!response.ok || !payload?.data?.id || !payload?.data?.attributes?.checkout_url) {
          const detail = payload?.errors?.[0]?.detail || 'PayMongo checkout creation failed.';
          return res.status(502).json({ error: detail });
        }
        sessionId = payload.data.id;
        checkoutUrl = payload.data.attributes.checkout_url;
      } else if (gw.provider === 'xendit') {
        const successUrl = `${origin}/?payment_status=success&provider=xendit&order_ref=${encodeURIComponent(localOrderRef)}`;
        const failureUrl = `${origin}/?payment_status=cancelled&provider=xendit`;

        const response = await fetch('https://api.xendit.co/v2/invoices', {
          method: 'POST',
          headers: {
            Authorization: basicAuthHeader(gw.secretKey),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            external_id: localOrderRef,
            amount: amountNum,
            currency: 'PHP',
            description: `CHIKAS.PH Wallet Cash-In for @${username}`,
            success_redirect_url: successUrl,
            failure_redirect_url: failureUrl,
          }),
        });

        const payload = (await response.json()) as { id?: string; invoice_url?: string; message?: string };
        if (!response.ok || !payload?.id || !payload?.invoice_url) {
          return res.status(502).json({ error: payload?.message || 'Xendit invoice creation failed.' });
        }
        sessionId = payload.id;
        checkoutUrl = payload.invoice_url;
      } else if (gw.provider === 'payrex') {
        const successUrl = `${origin}/?payment_status=success&provider=payrex&order_ref=${encodeURIComponent(localOrderRef)}`;
        const cancelUrl = `${origin}/?payment_status=cancelled&provider=payrex`;

        const form = new URLSearchParams();
        form.append('currency', 'PHP');
        form.append('payment_methods[0]', 'gcash');
        form.append('payment_methods[1]', 'maya');
        form.append('payment_methods[2]', 'qrph');
        form.append('payment_methods[3]', 'card');
        form.append('line_items[0][name]', `CHIKAS.PH Wallet Cash-In (₱${amountNum})`);
        form.append('line_items[0][amount]', String(amountNum * 100));
        form.append('line_items[0][quantity]', '1');
        form.append('success_url', successUrl);
        form.append('cancel_url', cancelUrl);

        const response = await fetch('https://api.payrexhq.com/checkout_sessions', {
          method: 'POST',
          headers: {
            Authorization: basicAuthHeader(gw.secretKey),
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        });
        const payload = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
        if (!response.ok || !payload?.id || !payload?.url) {
          return res.status(502).json({ error: payload?.error?.message || 'PayRex checkout creation failed.' });
        }
        sessionId = payload.id;
        checkoutUrl = payload.url;
      } else if (gw.provider === 'stripe') {
        const successUrl = `${origin}/?payment_status=success&provider=stripe&order_ref=${encodeURIComponent(localOrderRef)}&session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${origin}/?payment_status=cancelled&provider=stripe`;

        const form = new URLSearchParams();
        form.append('mode', 'payment');
        form.append('success_url', successUrl);
        form.append('cancel_url', cancelUrl);
        form.append('line_items[0][price_data][currency]', 'php');
        form.append('line_items[0][price_data][product_data][name]', `CHIKAS.PH Wallet Cash-In (₱${amountNum})`);
        form.append('line_items[0][price_data][unit_amount]', String(amountNum * 100));
        form.append('line_items[0][quantity]', '1');

        const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${gw.secretKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: form.toString(),
        });
        const payload = (await response.json()) as { id?: string; url?: string; error?: { message?: string } };
        if (!response.ok || !payload?.id || !payload?.url) {
          return res.status(502).json({ error: payload?.error?.message || 'Stripe checkout creation failed.' });
        }
        sessionId = payload.id;
        checkoutUrl = payload.url;
      } else if (gw.provider === 'maya') {
        const baseUrl =
          gw.mode === 'live' ? 'https://pg.paymaya.com' : 'https://pg-sandbox.paymaya.com';
        const successUrl = `${origin}/?payment_status=success&provider=maya&order_ref=${encodeURIComponent(localOrderRef)}`;
        const cancelUrl = `${origin}/?payment_status=cancelled&provider=maya`;

        const response = await fetch(`${baseUrl}/checkout/v1/checkouts`, {
          method: 'POST',
          headers: {
            Authorization: basicAuthHeader(gw.secretKey),
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            totalAmount: { value: amountNum, currency: 'PHP' },
            requestReferenceNumber: localOrderRef,
            redirectUrl: {
              success: successUrl,
              failure: cancelUrl,
              cancel: cancelUrl,
            },
            items: [
              {
                name: `CHIKAS.PH Wallet Cash-In (₱${amountNum})`,
                quantity: 1,
                totalAmount: { value: amountNum, currency: 'PHP' },
              },
            ],
          }),
        });
        const payload = (await response.json()) as { checkoutId?: string; redirectUrl?: string; message?: string };
        if (!response.ok || !payload?.checkoutId || !payload?.redirectUrl) {
          return res.status(502).json({ error: payload?.message || 'Maya checkout creation failed.' });
        }
        sessionId = payload.checkoutId;
        checkoutUrl = payload.redirectUrl;
      }

      const order: PaymentOrderRecord = {
        sessionId,
        provider: gw.provider,
        amount: amountNum,
        username,
        modelName,
        status: 'pending',
        credited: false,
        createdAt: Date.now(),
      };
      paymentOrders.set(sessionId, order);
      paymentOrders.set(localOrderRef, order);

      return res.json({
        sessionId,
        orderRef: localOrderRef,
        checkoutUrl,
        provider: gw.provider,
        mode: gw.mode,
        amount: amountNum,
        status: 'pending',
      });
    } catch {
      return res.status(502).json({ error: 'Unable to reach payment gateway right now. Please try again.' });
    }
  });

  // Signed BayadGate Asynchronous Payment Callback / Webhook
  app.post('/api/payments/bayadgate-webhook', express.urlencoded({ extended: false }), (req, res) => {
    const gw = detectPaymentGateway();
    if (!gw.configured || !gw.secretKey) {
      return res.status(503).send('Gateway not configured');
    }

    const rawBody = (req.body || {}) as Record<string, unknown>;
    const fields: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawBody)) {
      if (v !== undefined && v !== null) {
        fields[k] = String(v);
      }
    }

    const incomingSign = (fields.sign || '').trim().toLowerCase();
    const expectedSign = bayadgateSign(fields, gw.secretKey).toLowerCase();
    if (
      !incomingSign ||
      incomingSign.length !== expectedSign.length ||
      !crypto.timingSafeEqual(Buffer.from(incomingSign), Buffer.from(expectedSign))
    ) {
      return res.status(403).send('Invalid signature');
    }

    const orderKey = fields.order_id || fields.trade_no || '';
    const statusStr = (fields.status || fields.payment_status || '').toLowerCase();
    const isPaid = ['paid', 'success', 'completed', 'settled', '1'].includes(statusStr);
    const order = orderKey ? paymentOrders.get(orderKey) : undefined;
    if (order && isPaid) {
      order.status = 'paid';
    }
    return res.status(200).send('OK');
  });

  // Verify Checkout Session Status & Enforce Idempotent Crediting
  app.get('/api/payments/verify/:sessionId', async (req, res) => {
    const rawId = req.params.sessionId;
    if (typeof rawId !== 'string' || !/^[a-zA-Z0-9_-]{4,140}$/.test(rawId)) {
      return res.status(400).json({ error: 'Invalid payment session ID.' });
    }

    const gw = detectPaymentGateway();
    if (!gw.configured || !gw.secretKey || !gw.provider) {
      return res.status(503).json({ error: 'Payment gateway is not configured on the server.' });
    }

    const order = paymentOrders.get(rawId);
    const lookupSessionId = order?.sessionId || rawId;
    const provider = order?.provider || gw.provider;

    try {
      let paid = false;
      let statusLabel = 'pending';

      if (provider === 'bayadgate') {
        paid = order?.status === 'paid';
        statusLabel = paid ? 'paid' : order?.status || 'pending';
      } else if (provider === 'paymongo') {
        const resp = await fetch(`https://api.paymongo.com/v1/checkout_sessions/${encodeURIComponent(lookupSessionId)}`, {
          headers: { Authorization: basicAuthHeader(gw.secretKey), Accept: 'application/json' },
        });
        const data = (await resp.json()) as {
          data?: {
            attributes?: {
              payment_intent?: { attributes?: { status?: string } };
              payments?: Array<{ attributes?: { status?: string } }>;
              status?: string;
            };
          };
        };
        const attrs = data?.data?.attributes;
        const piStatus = attrs?.payment_intent?.attributes?.status;
        const hasPaidPayment = Array.isArray(attrs?.payments) && attrs.payments.some((p) => p.attributes?.status === 'paid');
        paid = piStatus === 'succeeded' || hasPaidPayment;
        statusLabel = paid ? 'paid' : attrs?.status || piStatus || 'pending';
      } else if (provider === 'xendit') {
        const resp = await fetch(`https://api.xendit.co/v2/invoices/${encodeURIComponent(lookupSessionId)}`, {
          headers: { Authorization: basicAuthHeader(gw.secretKey) },
        });
        const data = (await resp.json()) as { status?: string };
        paid = data?.status === 'PAID' || data?.status === 'SETTLED';
        statusLabel = data?.status || 'pending';
      } else if (provider === 'payrex') {
        const resp = await fetch(`https://api.payrexhq.com/checkout_sessions/${encodeURIComponent(lookupSessionId)}`, {
          headers: { Authorization: basicAuthHeader(gw.secretKey) },
        });
        const data = (await resp.json()) as { status?: string; payment_intent?: { status?: string } };
        paid = data?.status === 'completed' || data?.payment_intent?.status === 'succeeded';
        statusLabel = data?.status || 'pending';
      } else if (provider === 'stripe') {
        const resp = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(lookupSessionId)}`, {
          headers: { Authorization: `Bearer ${gw.secretKey}` },
        });
        const data = (await resp.json()) as { payment_status?: string; status?: string };
        paid = data?.payment_status === 'paid';
        statusLabel = data?.payment_status || data?.status || 'pending';
      } else if (provider === 'maya') {
        const baseUrl =
          gw.mode === 'live' ? 'https://pg.paymaya.com' : 'https://pg-sandbox.paymaya.com';
        const resp = await fetch(`${baseUrl}/checkout/v1/checkouts/${encodeURIComponent(lookupSessionId)}`, {
          headers: { Authorization: basicAuthHeader(gw.secretKey) },
        });
        const data = (await resp.json()) as { paymentStatus?: string; status?: string };
        paid = data?.paymentStatus === 'PAYMENT_SUCCESS' || data?.status === 'COMPLETED';
        statusLabel = data?.paymentStatus || data?.status || 'pending';
      }

      if (paid && order) {
        const wasAlreadyCredited = order.credited;
        order.status = 'paid';
        order.credited = true;
        return res.json({
          sessionId: order.sessionId,
          paid: true,
          alreadyCredited: wasAlreadyCredited,
          amount: order.amount,
          username: order.username,
          modelName: order.modelName,
          provider,
          status: statusLabel,
        });
      }

      return res.json({
        sessionId: lookupSessionId,
        paid,
        alreadyCredited: false,
        amount: order?.amount || 0,
        username: order?.username || '',
        modelName: order?.modelName || 'CHIKAS.PH Credit',
        provider,
        status: statusLabel,
      });
    } catch {
      return res.status(502).json({ error: 'Unable to verify payment status with gateway.' });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws/live-chat' });

  wss.on('connection', (ws: WebSocket) => {
    clientMeta.set(ws, {
      roomId: null,
      senderName: 'Guest',
      senderRole: 'user',
    });

    ws.on('message', (rawBuf) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(rawBuf.toString());
      } catch {
        return;
      }

      const type = typeof data.type === 'string' ? data.type : '';

      if (type === 'join') {
        const nextRoomId = normalizeRoomId(data.roomId);
        const senderName =
          typeof data.senderName === 'string' && data.senderName.trim()
            ? data.senderName.trim().slice(0, 48)
            : 'Viewer';
        const senderRole: 'user' | 'model' | 'admin' =
          data.senderRole === 'admin' ? 'admin' : data.senderRole === 'model' ? 'model' : 'user';

        leaveCurrentRoom(ws);

        const meta: ClientMeta = {
          roomId: nextRoomId,
          senderName,
          senderRole,
        };
        clientMeta.set(ws, meta);
        getRoomClients(nextRoomId).add(ws);

        const history = roomMessages.get(nextRoomId) || [];
        ws.send(
          JSON.stringify({
            type: 'room:history',
            roomId: nextRoomId,
            messages: history,
          })
        );
        broadcastPresence(nextRoomId);
        return;
      }

      if (type === 'chat:send') {
        const meta = clientMeta.get(ws);
        const roomId = normalizeRoomId(data.roomId ?? meta?.roomId);
        const rawText = typeof data.text === 'string' ? data.text.trim() : '';
        if (!rawText) return;

        const text = rawText.slice(0, 500);
        const senderName =
          typeof data.senderName === 'string' && data.senderName.trim()
            ? data.senderName.trim().slice(0, 48)
            : meta?.senderName || 'Viewer';
        const senderRole: 'user' | 'model' | 'admin' =
          data.senderRole === 'admin' || meta?.senderRole === 'admin'
            ? 'admin'
            : data.senderRole === 'model' || meta?.senderRole === 'model'
              ? 'model'
              : 'user';

        const msgId =
          typeof data.id === 'string' && data.id.trim()
            ? data.id.trim().slice(0, 80)
            : `msg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        const existing = roomMessages.get(roomId) || [];
        // Idempotency guard against duplicate sends/reconnects
        if (existing.some((m) => m.id === msgId)) {
          return;
        }

        const chatMsg: ChatMessage = {
          id: msgId,
          roomId,
          senderName,
          senderRole,
          text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };

        const nextList = [...existing, chatMsg].slice(-MAX_MESSAGES_PER_ROOM);
        roomMessages.set(roomId, nextList);

        broadcastToRoom(roomId, {
          type: 'chat:message',
          roomId,
          message: chatMsg,
        });
      }
    });

    ws.on('close', () => {
      leaveCurrentRoom(ws);
    });

    ws.on('error', () => {
      leaveCurrentRoom(ws);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true' ? { server } : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`CHIKAS.PH Server + Live Chat WebSocket listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
