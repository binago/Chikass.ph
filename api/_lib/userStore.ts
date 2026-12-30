import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface ReqLike {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  params?: Record<string, string>;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  ip?: string;
  socket?: { remoteAddress?: string };
}

export interface ResLike {
  status: (code: number) => ResLike;
  json: (data: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export interface PersistedUserRecord {
  username: string;
  normUsername: string;
  fullName: string;
  passwordHash: string;
  plainPassword?: string;
  gcashNumber: string;
  balanceCredit: number;
  tokens: number;
  profilePic: string;
  isObm: boolean;
  hasVipPass: boolean;
  vipExpiresAt?: number;
  lastDeviceName: string;
  lastAppMode: 'Android App' | 'Mobile Web' | 'Desktop Web';
  clientIp: string;
  isAccountDisabled?: boolean;
  createdAt: number;
  lastSeenAt: number;
}

export interface OnlinePresenceRecord {
  sessionId: string;
  username: string;
  normUsername: string;
  fullName: string;
  isRegistered: boolean;
  isObm: boolean;
  deviceName: string;
  appMode: 'Android App' | 'Mobile Web' | 'Desktop Web';
  clientIp: string;
  lastSeenAt: number;
}

export interface ObmSwitchState {
  obmModelsOnline: boolean;
  updatedAt: number;
}

const PRESENCE_TTL_MS = 45_000;

export function firstStr(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return typeof val[0] === 'string' ? val[0] : '';
  return typeof val === 'string' ? val : '';
}

export function normalizeUsernameKey(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^@/, '').toLowerCase();
}

export function hashUserPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  const b64 = Buffer.from(password, 'utf-8').toString('base64');
  return `${salt}:${derived}:${b64}`;
}

export function extractPlainPassword(storedHash?: string): string {
  if (!storedHash) return '';
  const parts = storedHash.split(':');
  if (parts.length >= 3 && parts[2]) {
    try {
      return Buffer.from(parts[2], 'base64').toString('utf-8');
    } catch {
      return '';
    }
  }
  return '';
}

export function verifyUserPassword(password: string, storedHash: string): boolean {
  if (!password || !storedHash || !storedHash.includes(':')) return false;
  const parts = storedHash.split(':');
  const salt = parts[0];
  const expectedHex = parts[1];
  if (!salt || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function getClientIp(req: ReqLike): string {
  const xff = firstStr(req.headers?.['x-forwarded-for']);
  if (xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const xRealIp = firstStr(req.headers?.['x-real-ip']);
  if (xRealIp.trim()) {
    return xRealIp.trim();
  }
  return req.ip || req.socket?.remoteAddress || '127.0.0.1';
}

export function parseServerDeviceInfo(
  req: ReqLike,
  clientDeviceName?: unknown,
  clientAppMode?: unknown
): { deviceName: string; appMode: 'Android App' | 'Mobile Web' | 'Desktop Web' } {
  const ua = firstStr(req.headers?.['user-agent']);
  const chModelRaw = firstStr(req.headers?.['sec-ch-ua-model']).replace(/^"|"$/g, '').trim();
  const isAndroidUa = /Android/i.test(ua);

  let appMode: 'Android App' | 'Mobile Web' | 'Desktop Web' = 'Desktop Web';
  if (clientAppMode === 'Android App' || clientAppMode === 'Mobile Web' || clientAppMode === 'Desktop Web') {
    appMode = clientAppMode;
  } else if (isAndroidUa && /; wv\)/i.test(ua)) {
    appMode = 'Android App';
  } else if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) {
    appMode = 'Mobile Web';
  }

  const cleanClientName = typeof clientDeviceName === 'string' ? clientDeviceName.trim().slice(0, 80) : '';
  if (chModelRaw && chModelRaw.toLowerCase() !== 'k') {
    return {
      deviceName: isAndroidUa && !chModelRaw.toLowerCase().includes('android')
        ? `Android • ${chModelRaw}`
        : chModelRaw,
      appMode,
    };
  }

  if (cleanClientName && !/^Android Phone$|^Web Browser$/i.test(cleanClientName)) {
    return { deviceName: cleanClientName, appMode };
  }

  if (isAndroidUa) {
    const buildMatch = ua.match(/Android[^;)]*;\s*([^;)]+?)\s*(?:Build\/|\))/i);
    const token = buildMatch?.[1]?.trim() || '';
    if (token && token.toLowerCase() !== 'k' && !/^linux/i.test(token)) {
      return { deviceName: `Android • ${token}`, appMode };
    }
    if (cleanClientName) return { deviceName: cleanClientName, appMode };
    const androidVer = ua.match(/Android\s+([0-9.]+)/i)?.[1];
    return { deviceName: androidVer ? `Android ${androidVer} Phone` : 'Android Phone', appMode };
  }

  if (cleanClientName) return { deviceName: cleanClientName, appMode };
  if (/iPhone/i.test(ua)) return { deviceName: 'Apple iPhone (iOS)', appMode };
  if (/iPad/i.test(ua)) return { deviceName: 'Apple iPad (iPadOS)', appMode };
  if (/Windows NT/i.test(ua)) return { deviceName: 'Windows PC', appMode };
  if (/Macintosh/i.test(ua)) return { deviceName: 'Mac Computer', appMode };
  return { deviceName: 'Web Browser', appMode };
}

export function toPublicUser(u: PersistedUserRecord, isOnlineNow = false) {
  const effectiveIsObm = Boolean(u.isObm || /obm/i.test(u.username || ''));
  const accountDisabled = Boolean(u.isAccountDisabled);
  return {
    username: u.username,
    fullName: u.fullName,
    gcashNumber: u.gcashNumber,
    balanceCredit: Number(u.balanceCredit) || 0,
    tokens: Number(u.tokens) || 0,
    isRegistered: true,
    profilePic: u.profilePic || '',
    isObm: effectiveIsObm,
    hasVipPass: effectiveIsObm ? Boolean(u.hasVipPass && !accountDisabled) : Boolean(u.hasVipPass),
    isObmApproved: effectiveIsObm ? Boolean(u.hasVipPass && !accountDisabled) : true,
    vipExpiresAt: effectiveIsObm ? undefined : u.vipExpiresAt,
    lastDeviceName: u.lastDeviceName || 'Unknown Device',
    lastAppMode: u.lastAppMode || 'Mobile Web',
    clientIp: u.clientIp || '127.0.0.1',
    isAccountDisabled: accountDisabled,
    lastSeenAt: u.lastSeenAt,
    createdAt: u.createdAt,
    isOnlineNow,
  };
}

export function toAdminUser(u: PersistedUserRecord, isOnlineNow = false) {
  const pub = toPublicUser(u, isOnlineNow);
  return {
    ...pub,
    password: u.plainPassword || extractPlainPassword(u.passwordHash) || '',
  };
}

// =========================================================================
// SUPABASE CONFIG DETECTION (Serverless Vercel + Express)
// =========================================================================
const DEFAULT_SUPABASE_URL = 'https://wztowakreetdgtyljubr.supabase.co';

function getSupabaseConfig(): { url: string; key: string } | null {
  const url = (
    process.env.SUPABASE_URL ||
    DEFAULT_SUPABASE_URL
  ).trim().replace(/\/+$/, '');
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  if (!url || !key) return null;
  return { url, key };
}

let supabaseSchemaMissingUntil = 0;
let supabaseSchemaWarned = false;

export function isSupabaseConfigured(): boolean {
  return Boolean(getSupabaseConfig()) && Date.now() >= supabaseSchemaMissingUntil;
}

async function supabaseFetch<T = unknown>(
  pathWithQuery: string,
  init: RequestInit = {}
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const cfg = getSupabaseConfig();
  if (!cfg || Date.now() < supabaseSchemaMissingUntil) {
    return { ok: false, status: 0, data: null };
  }
  const headers = new Headers(init.headers);
  headers.set('apikey', cfg.key);
  headers.set('Authorization', `Bearer ${cfg.key}`);
  if (!headers.has('Accept')) headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  try {
    const resp = await fetch(`${cfg.url}/rest/v1/${pathWithQuery}`, {
      ...init,
      headers,
    });
    const text = await resp.text();
    let parsed: T | null = null;
    if (text) {
      try {
        parsed = JSON.parse(text) as T;
      } catch {
        parsed = null;
      }
    }
    if (!resp.ok) {
      const parsedErr = parsed as { code?: string } | null;
      if (resp.status === 404 && parsedErr?.code === 'PGRST205') {
        supabaseSchemaMissingUntil = Date.now() + 30_000;
        if (!supabaseSchemaWarned) {
          supabaseSchemaWarned = true;
          console.warn(
            'Supabase tables not found yet (PGRST205). Using local store fallback; run supabase_schema.sql in Supabase SQL Editor.'
          );
        }
      } else {
        console.warn(`Supabase REST warning [${resp.status}] ${pathWithQuery}:`, text.slice(0, 200));
      }
    } else {
      supabaseSchemaMissingUntil = 0;
      supabaseSchemaWarned = false;
    }
    return { ok: resp.ok, status: resp.status, data: parsed };
  } catch (err) {
    console.warn(`Supabase fetch error (${pathWithQuery}):`, err instanceof Error ? err.message : String(err));
    return { ok: false, status: 0, data: null };
  }
}

interface SupabaseUserRow {
  norm_username: string;
  username: string;
  full_name: string;
  password_hash: string;
  gcash_number: string;
  balance_credit: number;
  tokens: number;
  profile_pic: string;
  is_obm: boolean;
  has_vip_pass: boolean;
  vip_expires_at: number | null;
  last_device_name: string;
  last_app_mode: 'Android App' | 'Mobile Web' | 'Desktop Web';
  client_ip: string;
  is_account_disabled: boolean;
  created_at: number;
  last_seen_at: number;
}

function rowToUser(r: SupabaseUserRow): PersistedUserRecord {
  return {
    username: r.username,
    normUsername: r.norm_username,
    fullName: r.full_name,
    passwordHash: r.password_hash,
    plainPassword: extractPlainPassword(r.password_hash),
    gcashNumber: r.gcash_number || '',
    balanceCredit: Number(r.balance_credit) || 0,
    tokens: Number(r.tokens) || 0,
    profilePic: r.profile_pic || '',
    isObm: Boolean(r.is_obm),
    hasVipPass: Boolean(r.has_vip_pass),
    vipExpiresAt: r.vip_expires_at ?? undefined,
    lastDeviceName: r.last_device_name || 'Unknown Device',
    lastAppMode: r.last_app_mode || 'Mobile Web',
    clientIp: r.client_ip || '127.0.0.1',
    isAccountDisabled: Boolean(r.is_account_disabled),
    createdAt: Number(r.created_at) || Date.now(),
    lastSeenAt: Number(r.last_seen_at) || Date.now(),
  };
}

function userToRow(u: PersistedUserRecord): SupabaseUserRow {
  return {
    norm_username: u.normUsername,
    username: u.username,
    full_name: u.fullName,
    password_hash: u.passwordHash,
    gcash_number: u.gcashNumber || '',
    balance_credit: Number(u.balanceCredit) || 0,
    tokens: Number(u.tokens) || 0,
    profile_pic: u.profilePic || '',
    is_obm: Boolean(u.isObm),
    has_vip_pass: Boolean(u.hasVipPass),
    vip_expires_at: u.vipExpiresAt ?? null,
    last_device_name: u.lastDeviceName || 'Unknown Device',
    last_app_mode: u.lastAppMode || 'Mobile Web',
    client_ip: u.clientIp || '127.0.0.1',
    is_account_disabled: Boolean(u.isAccountDisabled),
    created_at: Number(u.createdAt) || Date.now(),
    last_seen_at: Number(u.lastSeenAt) || Date.now(),
  };
}

interface SupabasePresenceRow {
  session_id: string;
  username: string;
  norm_username: string;
  full_name: string;
  is_registered: boolean;
  is_obm: boolean;
  device_name: string;
  app_mode: 'Android App' | 'Mobile Web' | 'Desktop Web';
  client_ip: string;
  last_seen_at: number;
}

function rowToPresence(r: SupabasePresenceRow): OnlinePresenceRecord {
  return {
    sessionId: r.session_id,
    username: r.username,
    normUsername: r.norm_username || '',
    fullName: r.full_name || 'Guest',
    isRegistered: Boolean(r.is_registered),
    isObm: Boolean(r.is_obm),
    deviceName: r.device_name || 'Unknown Device',
    appMode: r.app_mode || 'Mobile Web',
    clientIp: r.client_ip || '127.0.0.1',
    lastSeenAt: Number(r.last_seen_at) || Date.now(),
  };
}

// =========================================================================
// LOCAL DISK + MEMORY FALLBACK (used when Supabase env vars are not set)
// =========================================================================
function resolveStorageDir(): string {
  const projectUploads = path.join(process.cwd(), 'uploads');
  try {
    if (!fs.existsSync(projectUploads)) {
      fs.mkdirSync(projectUploads, { recursive: true });
    }
    fs.accessSync(projectUploads, fs.constants.W_OK);
    return projectUploads;
  } catch {
    const tmpDir = '/tmp/chikas_db';
    try {
      if (!fs.existsSync(tmpDir)) {
        fs.mkdirSync(tmpDir, { recursive: true });
      }
    } catch {}
    return tmpDir;
  }
}

const storageDir = resolveStorageDir();
const usersDbFile = path.join(storageDir, 'users.json');
const obmSwitchFile = path.join(storageDir, 'obm-switch.json');
const deletedDbFile = path.join(storageDir, 'deleted-users.json');

const backupUserFiles = [
  path.join(process.cwd(), 'uploads', 'users.json'),
  path.join(process.cwd(), '.data', 'users.json'),
  '/tmp/chikas_users_backup.json',
];

const backupDeletedFiles = [
  path.join(process.cwd(), 'uploads', 'deleted-users.json'),
  path.join(process.cwd(), '.data', 'deleted-users.json'),
  '/tmp/chikas_deleted_backup.json',
];

const backupSwitchFiles = [
  path.join(process.cwd(), 'uploads', 'obm-switch.json'),
  path.join(process.cwd(), '.data', 'obm-switch.json'),
  '/tmp/chikas_obm_switch.json',
];

declare global {
  var _chikasMemUsers: Map<string, PersistedUserRecord> | undefined;
  var _chikasMemPresence: Map<string, OnlinePresenceRecord> | undefined;
  var _chikasMemSwitch: ObmSwitchState | undefined;
  var _chikasMemDeleted: Set<string> | undefined;
  var _chikasDiskLoaded: boolean | undefined;
}

const memUsers = (globalThis._chikasMemUsers ??= new Map<string, PersistedUserRecord>());
const memPresence = (globalThis._chikasMemPresence ??= new Map<string, OnlinePresenceRecord>());
const memDeleted = (globalThis._chikasMemDeleted ??= new Set<string>());

export function isDeletedUser(normUsername: string): boolean {
  if (!normUsername) return false;
  ensureLocalLoaded();
  return memDeleted.has(normUsername);
}

export async function recordDeletedUsername(normUsername: string): Promise<void> {
  if (!normUsername) return;
  ensureLocalLoaded();
  memDeleted.add(normUsername);
  memUsers.delete(normUsername);

  const delList = Array.from(memDeleted);
  const targets = new Set<string>([deletedDbFile, ...backupDeletedFiles]);
  for (const fp of targets) {
    try {
      const dir = path.dirname(fp);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      await fs.promises.writeFile(fp, JSON.stringify(delList, null, 2), 'utf-8');
    } catch {}
  }

  if (isSupabaseConfigured()) {
    void supabaseFetch('chikas_settings?on_conflict=key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        key: 'deleted_users',
        value: { deleted: delList },
        updated_at: Date.now(),
      }),
    }).catch(() => {});
  }
}

function ensureLocalLoaded() {
  if (globalThis._chikasDiskLoaded) return;
  globalThis._chikasDiskLoaded = true;

  // Load deleted users list from all available locations
  const delCheckFiles = new Set<string>([deletedDbFile, ...backupDeletedFiles]);
  for (const fp of delCheckFiles) {
    try {
      if (fs.existsSync(fp)) {
        const raw = JSON.parse(fs.readFileSync(fp, 'utf-8'));
        if (Array.isArray(raw)) {
          for (const item of raw) {
            if (typeof item === 'string' && item.trim()) {
              memDeleted.add(item.trim().toLowerCase());
            }
          }
        }
      }
    } catch {}
  }

  // Load user records from all candidate backup files
  const userCheckFiles = new Set<string>([usersDbFile, ...backupUserFiles]);
  for (const fp of userCheckFiles) {
    try {
      if (fs.existsSync(fp)) {
        const raw = JSON.parse(fs.readFileSync(fp, 'utf-8'));
        if (Array.isArray(raw)) {
          for (const u of raw) {
            if (u && typeof u.normUsername === 'string' && u.normUsername) {
              const norm = u.normUsername.trim().toLowerCase();
              if (!memDeleted.has(norm)) {
                const existing = memUsers.get(norm);
                if (!existing || (u.lastSeenAt || 0) >= (existing.lastSeenAt || 0)) {
                  memUsers.set(norm, u as PersistedUserRecord);
                }
              }
            }
          }
        }
      }
    } catch {}
  }

  const switchCheckFiles = new Set<string>([obmSwitchFile, ...backupSwitchFiles]);
  for (const fp of switchCheckFiles) {
    try {
      if (fs.existsSync(fp)) {
        const parsed = JSON.parse(fs.readFileSync(fp, 'utf-8'));
        if (parsed && typeof parsed.obmModelsOnline === 'boolean') {
          globalThis._chikasMemSwitch = {
            obmModelsOnline: parsed.obmModelsOnline,
            updatedAt: Number(parsed.updatedAt) || Date.now(),
          };
          break;
        }
      }
    } catch {}
  }
  if (!globalThis._chikasMemSwitch) {
    globalThis._chikasMemSwitch = { obmModelsOnline: true, updatedAt: Date.now() };
    void persistSwitchState(globalThis._chikasMemSwitch);
  }
}

async function persistSwitchState(state: ObmSwitchState) {
  const raw = JSON.stringify(state, null, 2);
  const targets = new Set<string>([obmSwitchFile, ...backupSwitchFiles]);
  for (const fp of targets) {
    try {
      const dir = path.dirname(fp);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      await fs.promises.writeFile(fp, raw, 'utf-8');
    } catch {}
  }
}

let usersWriteQueue: Promise<void> = Promise.resolve();
async function persistLocalUsers() {
  const snapshot = Array.from(memUsers.values()).filter((u) => !memDeleted.has(u.normUsername));
  usersWriteQueue = usersWriteQueue
    .then(async () => {
      const raw = JSON.stringify(snapshot, null, 2);
      const writeTargets = new Set<string>([usersDbFile, ...backupUserFiles]);
      for (const fp of writeTargets) {
        try {
          const dir = path.dirname(fp);
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
          const tmp = `${fp}.tmp`;
          await fs.promises.writeFile(tmp, raw, 'utf-8');
          await fs.promises.rename(tmp, fp);
        } catch {}
      }
    })
    .catch(() => {});
  return usersWriteQueue;
}

function pruneMemPresence() {
  const cutoff = Date.now() - PRESENCE_TTL_MS;
  for (const [sid, rec] of memPresence.entries()) {
    if (rec.lastSeenAt < cutoff) {
      memPresence.delete(sid);
    }
  }
}

// =========================================================================
// UNIFIED PUBLIC STORE API
// =========================================================================
export async function getObmSwitchState(): Promise<ObmSwitchState> {
  if (isSupabaseConfigured()) {
    const resp = await supabaseFetch<Array<{ value?: { obmModelsOnline?: boolean }; updated_at?: number }>>(
      'chikas_settings?key=eq.obm_switch&select=value,updated_at&limit=1'
    );
    if (resp.ok && Array.isArray(resp.data) && resp.data.length > 0) {
      const row = resp.data[0];
      if (typeof row?.value?.obmModelsOnline === 'boolean') {
        return {
          obmModelsOnline: row.value.obmModelsOnline,
          updatedAt: Number(row.updated_at) || Date.now(),
        };
      }
    }
  }
  ensureLocalLoaded();
  return globalThis._chikasMemSwitch || { obmModelsOnline: true, updatedAt: Date.now() };
}

export async function setObmSwitchState(obmModelsOnline: boolean): Promise<ObmSwitchState> {
  const next: ObmSwitchState = { obmModelsOnline, updatedAt: Date.now() };
  if (isSupabaseConfigured()) {
    await supabaseFetch('chikas_settings?on_conflict=key', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        key: 'obm_switch',
        value: { obmModelsOnline },
        updated_at: next.updatedAt,
      }),
    });
  }
  ensureLocalLoaded();
  globalThis._chikasMemSwitch = next;
  await persistSwitchState(next);
  return next;
}

export async function getUserByNormUsername(normUsername: string): Promise<PersistedUserRecord | null> {
  if (!normUsername) return null;
  ensureLocalLoaded();
  if (memDeleted.has(normUsername)) return null;

  if (isSupabaseConfigured()) {
    const resp = await supabaseFetch<SupabaseUserRow[]>(
      `chikas_users?norm_username=eq.${encodeURIComponent(normUsername)}&select=*&limit=1`
    );
    if (resp.ok && Array.isArray(resp.data) && resp.data.length > 0) {
      const su = rowToUser(resp.data[0]);
      const local = memUsers.get(normUsername);
      if (!su.plainPassword && local?.plainPassword) {
        su.plainPassword = local.plainPassword;
      }
      memUsers.set(normUsername, su);
      return su;
    }
  }
  return memUsers.get(normUsername) || null;
}

export async function findUserByIdentifier(rawIdentifier: string): Promise<PersistedUserRecord | null> {
  const normQuery = normalizeUsernameKey(rawIdentifier);
  if (!normQuery) return null;
  const byNorm = await getUserByNormUsername(normQuery);
  if (byNorm) return byNorm;

  const lowerFull = rawIdentifier.trim().toLowerCase();
  const all = await listAllUsers();
  for (const candidate of all) {
    if (candidate.fullName.trim().toLowerCase() === lowerFull) {
      return candidate;
    }
  }
  return null;
}

export async function upsertUser(record: PersistedUserRecord): Promise<PersistedUserRecord> {
  ensureLocalLoaded();
  memDeleted.delete(record.normUsername);
  memUsers.set(record.normUsername, record);
  await persistLocalUsers();

  if (isSupabaseConfigured()) {
    try {
      const resp = await supabaseFetch<SupabaseUserRow[]>(
        'chikas_users?on_conflict=norm_username',
        {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
          body: JSON.stringify(userToRow(record)),
        }
      );
      if (resp.ok && Array.isArray(resp.data) && resp.data.length > 0) {
        const su = rowToUser(resp.data[0]);
        if (!su.plainPassword && record.plainPassword) {
          su.plainPassword = record.plainPassword;
        }
        memUsers.set(su.normUsername, su);
        return su;
      }
    } catch {}
  }
  return record;
}

export interface UserFieldPatch {
  plainPassword?: string;
  balanceCredit?: number;
  tokens?: number;
  profilePic?: string;
  isObm?: boolean;
  hasVipPass?: boolean;
  vipExpiresAt?: number;
  lastDeviceName?: string;
  lastAppMode?: 'Android App' | 'Mobile Web' | 'Desktop Web';
  clientIp?: string;
  isAccountDisabled?: boolean;
  lastSeenAt?: number;
}

export async function patchUserFields(
  normUsername: string,
  patch: UserFieldPatch
): Promise<PersistedUserRecord | null> {
  if (!normUsername) return null;
  ensureLocalLoaded();
  if (memDeleted.has(normUsername)) return null;

  const existing = memUsers.get(normUsername);
  if (existing) {
    const updated: PersistedUserRecord = { ...existing, ...patch };
    memUsers.set(normUsername, updated);
    await persistLocalUsers();
  }

  if (isSupabaseConfigured()) {
    const rowPatch: Record<string, unknown> = {};
    if (patch.balanceCredit !== undefined) rowPatch.balance_credit = Number(patch.balanceCredit) || 0;
    if (patch.tokens !== undefined) rowPatch.tokens = Number(patch.tokens) || 0;
    if (patch.profilePic !== undefined) rowPatch.profile_pic = patch.profilePic;
    if (patch.isObm !== undefined) rowPatch.is_obm = Boolean(patch.isObm);
    if (patch.hasVipPass !== undefined) rowPatch.has_vip_pass = Boolean(patch.hasVipPass);
    if (patch.vipExpiresAt !== undefined) rowPatch.vip_expires_at = patch.vipExpiresAt ?? null;
    if (patch.lastDeviceName !== undefined) rowPatch.last_device_name = patch.lastDeviceName;
    if (patch.lastAppMode !== undefined) rowPatch.last_app_mode = patch.lastAppMode;
    if (patch.clientIp !== undefined) rowPatch.client_ip = patch.clientIp;
    if (patch.isAccountDisabled !== undefined) rowPatch.is_account_disabled = Boolean(patch.isAccountDisabled);
    if (patch.lastSeenAt !== undefined) rowPatch.last_seen_at = Number(patch.lastSeenAt) || Date.now();

    if (Object.keys(rowPatch).length > 0) {
      try {
        const resp = await supabaseFetch<SupabaseUserRow[]>(
          `chikas_users?norm_username=eq.${encodeURIComponent(normUsername)}`,
          {
            method: 'PATCH',
            headers: { Prefer: 'return=representation' },
            body: JSON.stringify(rowPatch),
          }
        );
        if (resp.ok && Array.isArray(resp.data) && resp.data.length > 0) {
          const su = rowToUser(resp.data[0]);
          const localPwd = patch.plainPassword ?? existing?.plainPassword;
          if (!su.plainPassword && localPwd) {
            su.plainPassword = localPwd;
          }
          memUsers.set(su.normUsername, su);
          await persistLocalUsers();
          return su;
        }
      } catch {}
    }
  }

  return memUsers.get(normUsername) || null;
}

export async function deleteUserByNormUsername(normUsername: string): Promise<boolean> {
  let deleted = false;
  await recordDeletedUsername(normUsername);

  if (isSupabaseConfigured()) {
    const resp = await supabaseFetch<SupabaseUserRow[]>(
      `chikas_users?norm_username=eq.${encodeURIComponent(normUsername)}`,
      {
        method: 'DELETE',
        headers: { Prefer: 'return=representation' },
      }
    );
    if (resp.ok && Array.isArray(resp.data)) {
      deleted = resp.data.length > 0;
    }
  }
  ensureLocalLoaded();
  if (memUsers.delete(normUsername)) {
    deleted = true;
  }
  await persistLocalUsers();
  return deleted;
}

export async function listAllUsers(): Promise<PersistedUserRecord[]> {
  ensureLocalLoaded();
  const allMap = new Map<string, PersistedUserRecord>(memUsers);

  if (isSupabaseConfigured()) {
    const resp = await supabaseFetch<SupabaseUserRow[]>(
      'chikas_users?select=*&order=last_seen_at.desc&limit=1000'
    );
    if (resp.ok && Array.isArray(resp.data)) {
      for (const row of resp.data) {
        const u = rowToUser(row);
        if (memDeleted.has(u.normUsername)) {
          void supabaseFetch(`chikas_users?norm_username=eq.${encodeURIComponent(u.normUsername)}`, { method: 'DELETE' });
          continue;
        }
        const existingLocal = allMap.get(u.normUsername);
        if (!u.plainPassword && existingLocal?.plainPassword) {
          u.plainPassword = existingLocal.plainPassword;
        }
        allMap.set(u.normUsername, u);
        memUsers.set(u.normUsername, u);
      }
      void persistLocalUsers();
    }
  }

  for (const del of memDeleted) {
    allMap.delete(del);
  }

  return Array.from(allMap.values()).sort((a, b) => (b.lastSeenAt || 0) - (a.lastSeenAt || 0));
}

export async function upsertPresence(record: OnlinePresenceRecord): Promise<void> {
  if (isSupabaseConfigured()) {
    await supabaseFetch('chikas_presence?on_conflict=session_id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates' },
      body: JSON.stringify({
        session_id: record.sessionId,
        username: record.username,
        norm_username: record.normUsername,
        full_name: record.fullName,
        is_registered: record.isRegistered,
        is_obm: record.isObm,
        device_name: record.deviceName,
        app_mode: record.appMode,
        client_ip: record.clientIp,
        last_seen_at: record.lastSeenAt,
      }),
    });
  }
  memPresence.set(record.sessionId, record);
}

export async function deletePresence(sessionId: string): Promise<void> {
  if (!sessionId) return;
  if (isSupabaseConfigured()) {
    await supabaseFetch(`chikas_presence?session_id=eq.${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
  }
  memPresence.delete(sessionId);
}

export async function deletePresenceByNormUsername(normUsername: string): Promise<void> {
  if (!normUsername) return;
  if (isSupabaseConfigured()) {
    await supabaseFetch(`chikas_presence?norm_username=eq.${encodeURIComponent(normUsername)}`, {
      method: 'DELETE',
    });
  }
  for (const [sid, sess] of memPresence.entries()) {
    if (sess.normUsername === normUsername) {
      memPresence.delete(sid);
    }
  }
}

export async function listActivePresence(): Promise<OnlinePresenceRecord[]> {
  const cutoff = Date.now() - PRESENCE_TTL_MS;
  if (isSupabaseConfigured()) {
    // Best-effort prune old presence rows
    void supabaseFetch(`chikas_presence?last_seen_at=lt.${cutoff}`, { method: 'DELETE' }).catch(() => {});
    const resp = await supabaseFetch<SupabasePresenceRow[]>(
      `chikas_presence?last_seen_at=gte.${cutoff}&select=*&order=last_seen_at.desc&limit=500`
    );
    if (resp.ok && Array.isArray(resp.data)) {
      return resp.data.map(rowToPresence);
    }
  }
  pruneMemPresence();
  return Array.from(memPresence.values()).sort((a, b) => b.lastSeenAt - a.lastSeenAt);
}
