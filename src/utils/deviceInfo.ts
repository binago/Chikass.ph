import { getNetworkQuality } from './safeFetch';

export interface ClientDeviceInfo {
  deviceName: string;
  appMode: 'Android App' | 'Mobile Web' | 'Desktop Web';
  platform: string;
  isAndroid: boolean;
  isLowEnd: boolean;
}

interface NavigatorUADataLike {
  mobile?: boolean;
  platform?: string;
  getHighEntropyValues?: (hints: string[]) => Promise<{
    model?: string;
    platform?: string;
    platformVersion?: string;
  }>;
}

interface NavigatorExtended extends Navigator {
  deviceMemory?: number;
  userAgentData?: NavigatorUADataLike;
}

export function isAndroidDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android/i.test(navigator.userAgent || '');
}

export function isLowEndDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as NavigatorExtended;
  const ua = nav.userAgent || '';
  const android = /Android/i.test(ua);
  const net = getNetworkQuality();
  const mem = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined;
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined;
  const reducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  if (net.isSlow || reducedMotion) return true;
  if (mem !== undefined && mem <= 4) return true;
  if (cores !== undefined && cores <= 4) return true;
  // Most budget Android phones either omit deviceMemory or run mobile WebViews
  if (android && (mem === undefined || mem <= 4)) return true;
  return false;
}

export function detectAppMode(): 'Android App' | 'Mobile Web' | 'Desktop Web' {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'Desktop Web';
  }
  const ua = navigator.userAgent || '';
  const w = window as unknown as Record<string, unknown>;
  const isWebView =
    Boolean(w.ReactNativeWebView) ||
    Boolean(w.Capacitor) ||
    Boolean(w.Android) ||
    Boolean(w.chikasNativeApp) ||
    (typeof document !== 'undefined' && document.referrer.startsWith('android-app://')) ||
    (/Android/i.test(ua) && /; wv\)/i.test(ua));

  if (isWebView) return 'Android App';
  if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)) {
    return 'Mobile Web';
  }
  return 'Desktop Web';
}

export function parseDeviceNameFromUserAgent(ua: string, modelHint?: string): string {
  const cleanHint = (modelHint || '').trim();
  const isAndroid = /Android/i.test(ua);

  if (cleanHint && cleanHint.toLowerCase() !== 'k') {
    if (isAndroid) {
      return `Android • ${cleanHint}`;
    }
    return cleanHint;
  }

  if (isAndroid) {
    // Extract Android device model token e.g. "; SM-A145F Build/" or "; vivo 1906)"
    const buildMatch = ua.match(/Android[^;)]*;\s*([^;)]+?)\s*(?:Build\/|\))/i);
    if (buildMatch && buildMatch[1]) {
      const token = buildMatch[1].trim();
      if (token && token.toLowerCase() !== 'k' && !/^linux/i.test(token)) {
        return `Android • ${token}`;
      }
    }
    const androidVer = ua.match(/Android\s+([0-9.]+)/i)?.[1];
    return androidVer ? `Android ${androidVer} Phone` : 'Android Phone';
  }

  if (/iPhone/i.test(ua)) return 'Apple iPhone (iOS)';
  if (/iPad/i.test(ua)) return 'Apple iPad (iPadOS)';
  if (/Windows NT/i.test(ua)) return 'Windows PC';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'Mac Computer';
  if (/Linux/i.test(ua)) return 'Linux Device';
  return 'Web Browser';
}

let cachedDeviceInfo: ClientDeviceInfo | null = null;

export function getDeviceInfoSync(): ClientDeviceInfo {
  if (cachedDeviceInfo) return cachedDeviceInfo;
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
  const appMode = detectAppMode();
  const isAndroid = isAndroidDevice();
  const deviceName = parseDeviceNameFromUserAgent(ua);
  cachedDeviceInfo = {
    deviceName,
    appMode,
    platform: isAndroid ? 'Android' : /iPhone|iPad/i.test(ua) ? 'iOS' : 'Desktop',
    isAndroid,
    isLowEnd: isLowEndDevice(),
  };
  return cachedDeviceInfo;
}

export async function getDeviceInfoAsync(): Promise<ClientDeviceInfo> {
  const syncInfo = getDeviceInfoSync();
  if (typeof navigator === 'undefined') return syncInfo;
  const nav = navigator as NavigatorExtended;
  try {
    if (nav.userAgentData?.getHighEntropyValues) {
      const hints = await nav.userAgentData.getHighEntropyValues(['model', 'platform']);
      const ua = nav.userAgent || '';
      const resolvedName = parseDeviceNameFromUserAgent(ua, hints?.model);
      cachedDeviceInfo = {
        ...syncInfo,
        deviceName: resolvedName,
        platform: hints?.platform || syncInfo.platform,
      };
      return cachedDeviceInfo;
    }
  } catch {}
  return syncInfo;
}

export function getOrCreateClientSessionId(): string {
  const KEY = 'chikas_client_session_id_v1';
  try {
    const existing = window.sessionStorage.getItem(KEY) || window.localStorage.getItem(KEY);
    if (existing && existing.trim()) return existing.trim();
    const next = `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(KEY, next);
    return next;
  } catch {
    return `sess_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}
