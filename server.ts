import dotenv from 'dotenv';
dotenv.config({ override: process.env.NODE_ENV !== 'production' });
import express, { NextFunction, Request, Response } from 'express';
import compression from 'compression';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import multer from 'multer';
import moderateFrameHandler from './api/moderate-frame.js';
import {
  handleAdminDeleteUser,
  handleAdminListUsers,
  handleAdminUserStatus,
  handleGetObmSwitch,
  handleLoginUser,
  handleMigrateLocalUsers,
  handlePostObmSwitch,
  handlePresenceHeartbeat,
  handlePresenceOffline,
  handleRegisterUser,
  handleSyncUser,
} from './api/_lib/handlers.js';
import type { ReqLike, ResLike } from './api/_lib/userStore.js';

let globalCrashGuardsInstalled = false;
function installServerCrashGuards() {
  if (globalCrashGuardsInstalled) return;
  globalCrashGuardsInstalled = true;
  process.on('uncaughtException', (err) => {
    console.error('[Anti-Crash] Uncaught exception:', err);
  });
  process.on('unhandledRejection', (reason) => {
    console.error('[Anti-Crash] Unhandled promise rejection:', reason);
  });
}
installServerCrashGuards();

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
const MAX_CHAT_ROOMS = 500;

function normalizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return 'general';
  const cleaned = raw.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '');
  return cleaned || 'general';
}

function safeWsSend(ws: WebSocket, raw: string) {
  if (ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(raw);
  } catch (err) {
    console.warn('[WS] Failed to send message safely:', err);
  }
}

async function startServer() {
  const app = express();
  app.use(compression({ threshold: 1024 }));
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization, Range');
    res.header('Access-Control-Expose-Headers', 'Content-Length, Content-Range');
    res.header('Accept-CH', 'Sec-CH-UA-Model, Sec-CH-UA-Platform, Sec-CH-UA-Mobile');
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    next();
  });
  app.use((req, res, next) => {
    if (/\/\.env/i.test(req.path)) {
      return res.status(404).end();
    }
    next();
  });
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
    return next(err);
  });

  // Server-authoritative room chat history & active socket tracking
  const roomMessages = new Map<string, ChatMessage[]>();
  const roomClients = new Map<string, Set<WebSocket>>();
  const clientMeta = new WeakMap<WebSocket, ClientMeta>();
  const aliveSockets = new WeakMap<WebSocket, boolean>();

  const setBoundedRoomMessages = (roomId: string, messages: ChatMessage[]) => {
    if (!roomMessages.has(roomId) && roomMessages.size >= MAX_CHAT_ROOMS) {
      const oldestKey = roomMessages.keys().next().value;
      if (oldestKey !== undefined) roomMessages.delete(oldestKey);
    }
    roomMessages.set(roomId, messages.slice(-MAX_MESSAGES_PER_ROOM));
  };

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
      safeWsSend(ws, raw);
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
      setBoundedRoomMessages(roomId, [...existing, chatMsg]);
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

  // App File Upload Storage & Endpoint (Unlimited Size via Chunked Streaming + Disk Persistence)
  const uploadsDir = path.resolve(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', (req, res, next) => {
    if (/\.(json|tmp)(\?|$)/i.test(req.path)) {
      return res.status(404).end();
    }
    next();
  }, express.static(uploadsDir, { maxAge: '1h' }));

  const appConfigFile = path.join(uploadsDir, 'app-file-info.json');

  async function saveAppFileConfig(info: { name: string; url: string; size: string; uploadedAt: string } | null) {
    try {
      if (!info) {
        await fs.promises.unlink(appConfigFile).catch(() => {});
      } else {
        await fs.promises.writeFile(appConfigFile, JSON.stringify(info, null, 2), 'utf-8');
      }
    } catch (e) {
      console.error('Failed to save app file config:', e);
    }
  }

  let uploadedAppFileInfo: { name: string; url: string; size: string; uploadedAt: string } | null = null;
  // Try to load saved config first
  try {
    if (fs.existsSync(appConfigFile)) {
      const savedData = JSON.parse(fs.readFileSync(appConfigFile, 'utf-8'));
      if (savedData && typeof savedData === 'object' && savedData.url) {
        uploadedAppFileInfo = savedData;
      }
    }
  } catch {}

  const DEFAULT_APP_FILE_INFO = {
    name: 'chikasph.apk',
    url: 'https://raw.githubusercontent.com/binago/Chikass.ph/bc7f05f240ea0ad328a842e5ac67603e3609bc49/chikasph-v1.0.0-1%20(1).apk',
    size: 'Official Direct APK',
    uploadedAt: 'Active Verified Build',
  };

  if (!uploadedAppFileInfo) {
    uploadedAppFileInfo = DEFAULT_APP_FILE_INFO;
    void saveAppFileConfig(uploadedAppFileInfo);
  }

  app.get('/api/app-file', (_req, res) => {
    res.json({ appFile: uploadedAppFileInfo });
  });

  // 1. Chunked Upload Endpoint (Unlimited File Size - Non-blocking Async Streaming)
  const chunkStorage = multer.memoryStorage();
  const uploadChunk = multer({
    storage: chunkStorage,
    limits: { fileSize: 30 * 1024 * 1024 },
  });

  app.post('/api/upload-app-file-chunk', uploadChunk.single('chunk'), async (req, res) => {
    try {
      const uploadReq = req as Request & { file?: Express.Multer.File };
      if (!uploadReq.file) {
        return res.status(400).json({ error: 'No chunk data received.' });
      }

      const uploadId = String(req.body.uploadId || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
      const rawFileName = String(req.body.fileName || 'app-file.apk');
      const safeName = rawFileName.replace(/[^a-zA-Z0-9_.-]/g, '_').toLowerCase() || 'app-file.apk';
      const chunkIndex = parseInt(String(req.body.chunkIndex), 10);
      const totalChunks = parseInt(String(req.body.totalChunks), 10);
      const totalSize = parseInt(String(req.body.totalSize), 10) || 0;

      if (!uploadId) {
        return res.status(400).json({ error: 'Missing upload identifier.' });
      }
      if (!Number.isFinite(chunkIndex) || chunkIndex < 0 || !Number.isFinite(totalChunks) || totalChunks < 1) {
        return res.status(400).json({ error: 'Invalid chunk index or count.' });
      }

      const tempPath = path.join(uploadsDir, `chunk_${uploadId}.tmp`);

      // If first chunk, clean up any old temp file before writing
      if (chunkIndex === 0) {
        await fs.promises.unlink(tempPath).catch(() => {});
      }

      // Append incoming chunk buffer asynchronously without blocking event loop
      await fs.promises.appendFile(tempPath, uploadReq.file.buffer);

      // Check if this was the last chunk
      if (chunkIndex >= totalChunks - 1) {
        const finalFileName = `${Date.now()}_${safeName}`;
        const finalPath = path.join(uploadsDir, finalFileName);
        await fs.promises.rename(tempPath, finalPath);

        const stats = await fs.promises.stat(finalPath);
        const finalSizeBytes = stats.size || totalSize;
        const sizeMb = (finalSizeBytes / (1024 * 1024)).toFixed(1);

        uploadedAppFileInfo = {
          name: rawFileName,
          url: `/uploads/${finalFileName}`,
          size: `${sizeMb} MB`,
          uploadedAt: new Date().toLocaleString(),
        };
        await saveAppFileConfig(uploadedAppFileInfo);

        return res.json({
          ok: true,
          completed: true,
          appFile: uploadedAppFileInfo,
        });
      }

      return res.json({
        ok: true,
        completed: false,
        chunkIndex,
        totalChunks,
      });
    } catch (err: unknown) {
      console.error('Error processing upload chunk:', err);
      const msg = err instanceof Error ? err.message : 'Failed to write chunk.';
      return res.status(500).json({ error: msg });
    }
  });

  // 2. Direct Single-File Upload Endpoint (Fallback)
  const diskStorage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const safeName = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_').toLowerCase();
      cb(null, `${Date.now()}_${safeName}`);
    },
  });
  const uploadDirect = multer({ storage: diskStorage });

  app.post('/api/upload-app-file', (req, res) => {
    uploadDirect.single('appFile')(req, res, (err) => {
      if (err) {
        console.error('App file upload error:', err);
        return res.status(400).json({ error: err.message || 'Failed to upload app file.' });
      }
      const uploadReq = req as Request & { file?: Express.Multer.File };
      if (!uploadReq.file) {
        return res.status(400).json({ error: 'No app file uploaded.' });
      }
      const file = uploadReq.file;
      uploadedAppFileInfo = {
        name: file.originalname,
        url: `/uploads/${file.filename}`,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        uploadedAt: new Date().toLocaleString(),
      };
      void saveAppFileConfig(uploadedAppFileInfo);
      return res.json({ ok: true, appFile: uploadedAppFileInfo });
    });
  });

  // 3. Direct Cloud URL / APK Link Setting (e.g., Google Drive, MediaFire, Mega, or external hosting)
  app.post('/api/set-app-file-url', async (req, res) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const url = typeof body.url === 'string' ? body.url.trim() : '';
    const name = typeof body.name === 'string' && body.name.trim() ? body.name.trim() : 'CHIKAS_App.apk';
    const size = typeof body.size === 'string' && body.size.trim() ? body.size.trim() : 'Cloud Download APK';

    if (!url) {
      return res.status(400).json({ error: 'Download URL is required.' });
    }

    uploadedAppFileInfo = {
      name,
      url,
      size,
      uploadedAt: new Date().toLocaleString(),
    };
    await saveAppFileConfig(uploadedAppFileInfo);
    return res.json({ ok: true, appFile: uploadedAppFileInfo });
  });

  // 4. Delete / Reset Uploaded App File
  app.post('/api/delete-app-file', async (_req, res) => {
    uploadedAppFileInfo = null;
    await saveAppFileConfig(null);
    return res.json({ ok: true });
  });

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

  // Admin ON/OFF Switch & Persistent Users / Presence / Control (Supabase + Local Disk Store)
  app.get('/api/obm-switch', (req, res) => {
    void handleGetObmSwitch(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/obm-switch', (req, res) => {
    void handlePostObmSwitch(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/users/register', (req, res) => {
    void handleRegisterUser(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/users/login', (req, res) => {
    void handleLoginUser(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/users/sync', (req, res) => {
    void handleSyncUser(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/users/migrate-local', (req, res) => {
    void handleMigrateLocalUsers(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/presence/heartbeat', (req, res) => {
    void handlePresenceHeartbeat(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.post('/api/presence/offline', express.text({ type: 'text/plain' }), (req, res) => {
    void handlePresenceOffline(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.get('/api/admin/users', (req, res) => {
    void handleAdminListUsers(req as unknown as ReqLike, res as unknown as ResLike);
  });

  app.delete('/api/admin/users/:username', (req, res) => {
    void handleAdminDeleteUser(req as unknown as ReqLike, res as unknown as ResLike, req.params.username);
  });

  app.post('/api/admin/users/:username/status', (req, res) => {
    void handleAdminUserStatus(req as unknown as ReqLike, res as unknown as ResLike, req.params.username);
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

  interface ExternalDictsData {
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
  }
  // In-memory cache + single-flight deduplication for Whitetrafsa dictionaries (https://go.whitetrafsa.com/api/dicts)
  let externalDictsCache: {
    fetchedAt: number;
    data: ExternalDictsData;
  } | null = null;
  let externalDictsInflight: Promise<ExternalDictsData> | null = null;
  const DICTS_CACHE_TTL_MS = 15 * 60 * 1000;

  app.get('/api/external-dicts', async (req, res) => {
    try {
      const now = Date.now();
      if (!externalDictsCache || now - externalDictsCache.fetchedAt > DICTS_CACHE_TTL_MS) {
        if (!externalDictsInflight) {
          externalDictsInflight = (async () => {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);
            try {
              const upstreamResp = await fetch('https://go.whitetrafsa.com/api/dicts', {
                method: 'GET',
                headers: { Accept: 'application/json' },
                signal: controller.signal,
              });
              if (!upstreamResp.ok) {
                throw new Error(`HTTP ${upstreamResp.status}`);
              }
              const raw = (await upstreamResp.json()) as Record<string, unknown>;
              const toCleanStringArray = (val: unknown, maxLen: number): string[] =>
                Array.isArray(val)
                  ? val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).slice(0, maxLen)
                  : [];

              const parsedData = {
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
              };
              externalDictsCache = { fetchedAt: Date.now(), data: parsedData };
              return parsedData;
            } finally {
              clearTimeout(timeout);
              externalDictsInflight = null;
            }
          })();
        }
        await externalDictsInflight;
      }

      const tagSearch = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const cached = externalDictsCache!.data;
      const filteredTags = tagSearch
        ? cached.tag.filter((t) => t.toLowerCase().includes(tagSearch)).slice(0, 60)
        : cached.tag;

      res.setHeader('Cache-Control', 'public, max-age=120');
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

  // Short 60s response cache + single-flight deduplication for /api/external-models batches
  const externalModelsBatchCache = new Map<string, { fetchedAt: number; payload: unknown }>();
  const externalModelsInflight = new Map<string, Promise<unknown>>();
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
    const now = Date.now();
    const cachedEntry = externalModelsBatchCache.get(cacheKey);
    if (cachedEntry && now - cachedEntry.fetchedAt < MODELS_CACHE_TTL_MS) {
      res.setHeader('Cache-Control', 'public, max-age=30');
      return res.json(cachedEntry.payload);
    }

    try {
      let inflight = externalModelsInflight.get(cacheKey);
      if (!inflight) {
        inflight = (async () => {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 12000);
          try {
            const upstreamResp = await fetch(cacheKey, {
              method: 'GET',
              headers: { Accept: 'application/json' },
              signal: controller.signal,
            });
            if (!upstreamResp.ok) {
              throw new Error(`HTTP ${upstreamResp.status}`);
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
                  gender: typeof item.gender === 'string' ? item.gender : 'female',
                  status,
                  isOnline: status !== 'offline',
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

            const offsetNum = Number.isFinite(Number(req.query.offset)) ? Math.max(0, Math.floor(Number(req.query.offset))) : 0;
            const upstreamTotal = Number(data?.total) || normalizedModels.length;
            const isCountryPaddedOrExhausted =
              Boolean(countryParam && countryParam !== 'all') &&
              (normalizedModels.length < normalizedAll.length || normalizedAll.length < limit);
            const effectiveTotal = isCountryPaddedOrExhausted
              ? offsetNum + normalizedModels.length
              : upstreamTotal;

            const responsePayload = {
              count: normalizedModels.length,
              rawCount: normalizedAll.length,
              total: effectiveTotal,
              globalTotal: upstreamTotal,
              onlineCount: normalizedModels.filter((m) => m.isOnline).length,
              userIdConfigured: Boolean(sanitizedUserId),
              models: normalizedModels,
            };

            const cacheTs = Date.now();
            for (const [k, entry] of externalModelsBatchCache) {
              if (cacheTs - entry.fetchedAt > MODELS_CACHE_TTL_MS) {
                externalModelsBatchCache.delete(k);
              }
            }
            if (externalModelsBatchCache.size >= 80) {
              const firstKey = externalModelsBatchCache.keys().next().value;
              if (firstKey) externalModelsBatchCache.delete(firstKey);
            }
            externalModelsBatchCache.set(cacheKey, { fetchedAt: cacheTs, payload: responsePayload });
            return responsePayload;
          } finally {
            clearTimeout(timeout);
            externalModelsInflight.delete(cacheKey);
          }
        })();
        externalModelsInflight.set(cacheKey, inflight);
      }

      const payload = await inflight;
      res.setHeader('Cache-Control', 'public, max-age=30');
      return res.json(payload);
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

  const server = http.createServer(app);
  server.timeout = 0;
  server.keepAliveTimeout = 300000;
  server.headersTimeout = 310000;
  if ('requestTimeout' in server) {
    (server as unknown as { requestTimeout: number }).requestTimeout = 0;
  }
  const wss = new WebSocketServer({ server, path: '/ws/live-chat' });

  wss.on('error', (err) => {
    console.error('[WS] WebSocket server error:', err);
  });

  const wsHeartbeatInterval = setInterval(() => {
    for (const ws of wss.clients) {
      if (aliveSockets.get(ws) === false) {
        leaveCurrentRoom(ws);
        try {
          ws.terminate();
        } catch {}
        continue;
      }
      aliveSockets.set(ws, false);
      try {
        ws.ping();
      } catch {}
    }
  }, 30000);

  server.on('close', () => {
    clearInterval(wsHeartbeatInterval);
  });

  wss.on('connection', (ws: WebSocket) => {
    aliveSockets.set(ws, true);
    clientMeta.set(ws, {
      roomId: null,
      senderName: 'Guest',
      senderRole: 'user',
    });

    ws.on('pong', () => {
      aliveSockets.set(ws, true);
    });

    ws.on('message', (rawBuf) => {
      aliveSockets.set(ws, true);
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
        safeWsSend(
          ws,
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

        setBoundedRoomMessages(roomId, [...existing, chatMsg]);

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
      app.use(
        express.static(distDir, {
          setHeaders: (res, filePath) => {
            if (filePath.includes(`${path.sep}assets${path.sep}`)) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            } else if (filePath.endsWith(`${path.sep}index.html`)) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        })
      );
      app.get('*', (_req, res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  // Global Express anti-crash error handler
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[Express Error Middleware]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`CHIKAS.PH Server + Live Chat WebSocket listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
