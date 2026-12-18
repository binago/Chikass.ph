export function safeReadJson<T>(key: string, fallback: T, storage: 'local' | 'session' = 'local'): T {
  try {
    const store = storage === 'session' ? window.sessionStorage : window.localStorage;
    const raw = store.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJson(key: string, value: unknown, storage: 'local' | 'session' = 'local'): boolean {
  try {
    const store = storage === 'session' ? window.sessionStorage : window.localStorage;
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Handle QuotaExceededError or private browsing gracefully without crashing
    if (storage === 'local') {
      try {
        // Evict large non-essential caches before retrying once
        window.localStorage.removeItem('chikas_dating_safe_cache_v1');
        const store = window.localStorage;
        store.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export function installGlobalCrashGuards(): void {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { __chikasCrashGuardsInstalled?: boolean };
  if (w.__chikasCrashGuardsInstalled) return;
  w.__chikasCrashGuardsInstalled = true;

  window.addEventListener('unhandledrejection', (event) => {
    const msg = event.reason instanceof Error ? event.reason.message : String(event.reason || '');
    if (/AbortError|Failed to fetch|Load failed|NetworkError/i.test(msg)) {
      event.preventDefault();
    }
    console.warn('[Anti-Crash] Caught unhandled rejection:', msg);
  });

  window.addEventListener('error', (event) => {
    if (typeof event.message === 'string' && /ResizeObserver loop/i.test(event.message)) {
      event.preventDefault();
      return;
    }
    console.warn('[Anti-Crash] Caught global error:', event.message);
  });
}

export async function importWithRetry<T>(
  importer: () => Promise<T>,
  retries = 2,
  delayMs = 350
): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await importer();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, delayMs * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}
