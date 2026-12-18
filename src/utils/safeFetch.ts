export interface NetworkQualityInfo {
  isOffline: boolean;
  isSlow: boolean;
  effectiveType: string;
  saveData: boolean;
}

interface NavigatorConnectionLike {
  effectiveType?: string;
  saveData?: boolean;
  downlink?: number;
}

export function getNetworkQuality(): NetworkQualityInfo {
  if (typeof navigator === 'undefined') {
    return { isOffline: false, isSlow: false, effectiveType: '4g', saveData: false };
  }
  const isOffline = navigator.onLine === false;
  const conn = (navigator as Navigator & { connection?: NavigatorConnectionLike }).connection;
  const effectiveType = typeof conn?.effectiveType === 'string' ? conn.effectiveType : '4g';
  const saveData = Boolean(conn?.saveData);
  const lowDownlink = typeof conn?.downlink === 'number' && conn.downlink > 0 && conn.downlink < 1.5;
  const isSlow =
    isOffline ||
    saveData ||
    lowDownlink ||
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    effectiveType === '3g';
  return { isOffline, isSlow, effectiveType, saveData };
}

export async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit = {},
  timeoutMs = 8000,
  externalSignal?: AbortSignal
): Promise<Response> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new DOMException('Offline', 'NetworkError');
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timer);
      controller.abort();
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}
