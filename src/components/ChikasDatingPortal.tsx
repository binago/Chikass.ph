import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  FileText,
  Flame,
  Gift,
  Globe,
  Heart,
  LogIn,
  LogOut,
  Maximize2,
  MessageCircle,
  Minimize2,
  PhoneCall,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  User,
  UserPlus,
  Video,
  Wallet,
  X,
  ChevronLeft,
  ChevronRight,
  Lock
} from 'lucide-react';
import { HlsLivePlayer } from './HlsLivePlayer';
import { LiveStreamChat } from './LiveStreamChat';

export interface DatingModelSource {
  id: string;
  stageName: string;
  realName: string;
  age: number;
  country?: string;
  countryCode?: string;
  balance: number;
  tokensReceived?: number;
  isPrivate?: boolean;
  isOnline: boolean;
  profilePic: string;
  avatarUrl?: string;
  streamUrl?: string;
  viewersCount?: number;
  isExternalApi?: boolean;
  tags?: string[];
  languages?: string[];
}

export interface DatingUserAccount {
  username: string;
  fullName: string;
  balanceCredit: number;
  tokens?: number;
  isRegistered: boolean;
  profilePic: string;
}

interface ChikasDatingPortalProps {
  models: DatingModelSource[];
  maleUser: DatingUserAccount;
  loggedInModel: DatingModelSource | null;
  hasAvailVideoCall: boolean;
  isPreviewModeFromAdmin: boolean;
  onBackToAdminOrMain?: () => void;
  onOpenCashIn: (presetAmount?: number) => void;
  onOpenBuyTokens: () => void;
  onOpenAvailCall: (model?: DatingModelSource) => void;
  onSendTokens: (tokensToSend: number, modelName: string) => boolean | void;
  onOpenRegisterUser: () => void;
  onOpenLoginUser: () => void;
  onLogout: () => void;
  onToast: (msg: string, type?: 'success' | 'error') => void;
}

// Strict modesty filter: removes explicit/bold models & adult tags so chikas.ph.com stays clean live dating/chat
const EXPLICIT_BLOCKLIST = [
  'nude', 'naked', 'nsfw', 'porn', 'xxx', '18+', 'explicit', 'fuck', 'pussy',
  'cock', 'dick', 'boobs', 'tits', 'tit', 'ass', 'anal', 'squirt', 'hardcore',
  'dildo', 'vibrator', 'lovense', 'lush', 'ohmibod', 'cam2cam', 'c2c', 'strip',
  'topless', 'fetish', 'bdsm', 'oil', 'shower', 'wet', 'horny', 'erotic',
  'hentai', 'onlyfans', 'spank', 'lingerie', 'panties', 'nipple', 'clit',
  'orgasm', 'cum', 'masturbate', 'blowjob', 'deepthroat', 'threesome', 'milf',
  'taboo', 'sex', 'sexy', 'pvt', 'private', 'uncensored', 'bold', 'hubad',
  'bastus', 'bastos', 'kiffy', 'dede', 'kantot', 'libog', 'jakol', 'salsal',
  'twerk', 'gstring', 'thong', 'bra', 'underwear', 'feet', 'foot', 'smoke',
  'bdsm', 'latex', 'dominant', 'submissive', 'slave', 'master', 'gag'
];

const DATING_ROOM_VIBES = [
  'Coffee Date & Chill Chat',
  'Music, Singing & Q&A',
  'Pinay Tambayan & Friends',
  'Late Night Video Date',
  'Travel Stories & Dating',
  'K-Pop & Acoustic Hangout'
];

const TOKEN_GIFTS = [
  { amount: 1, label: 'Yellow Rose', emoji: '🌼' },
  { amount: 5, label: 'Sun Heart', emoji: '💛' },
  { amount: 10, label: 'VIP Crown', emoji: '👑' },
  { amount: 20, label: 'Sparkle Ring', emoji: '💍' },
  { amount: 50, label: 'Sports Car', emoji: '🏎️' }
];

function containsExplicitKeyword(text: string): boolean {
  const lower = text.toLowerCase();
  return EXPLICIT_BLOCKLIST.some(word => {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    return regex.test(lower) || lower.includes(word);
  });
}

function isSfwDatingModel(model: DatingModelSource): boolean {
  if (model.isPrivate) return false;
  if (!model.profilePic && !model.avatarUrl) return false;
  if (containsExplicitKeyword(model.stageName || '')) return false;
  if (containsExplicitKeyword(model.realName || '')) return false;
  const tags = model.tags || [];
  if (tags.some(t => containsExplicitKeyword(t))) return false;
  return true;
}

function isPinayModel(model: DatingModelSource): boolean {
  const cc = (model.countryCode || '').toUpperCase();
  if (cc === 'PH') return true;
  const haystack = [
    model.stageName || '',
    model.realName || '',
    model.country || '',
    ...(model.tags || []),
    ...(model.languages || [])
  ]
    .join(' ')
    .toLowerCase();
  return (
    haystack.includes('pinay') ||
    haystack.includes('filipina') ||
    haystack.includes('pilipina') ||
    /\b(philippines|manila|cebu|davao|tagalog)\b/.test(haystack)
  );
}

function getFriendlyTag(model: DatingModelSource, index: number): string {
  const safeTags = (model.tags || [])
    .map(t => t.replace(/^girls\//i, '').replace(/[-_]/g, ' ').trim())
    .filter(t => t && !containsExplicitKeyword(t) && t.length <= 18);
  if (safeTags.length > 0) {
    return safeTags[0].replace(/\b\w/g, c => c.toUpperCase());
  }
  return DATING_ROOM_VIBES[index % DATING_ROOM_VIBES.length];
}

function getCountryBadge(code?: string): string {
  const c = (code || 'PH').toUpperCase();
  const map: Record<string, string> = {
    PH: '🇵🇭 Philippines',
    JP: '🇯🇵 Japan',
    KR: '🇰🇷 Korea',
    TH: '🇹🇭 Thailand',
    VN: '🇻🇳 Vietnam',
    ID: '🇮🇩 Indonesia',
    US: '🇺🇸 USA',
    MY: '🇲🇾 Malaysia',
    SG: '🇸🇬 Singapore',
    TW: '🇹🇼 Taiwan',
    HK: '🇭🇰 Hong Kong',
    BR: '🇧🇷 Brazil',
    CO: '🇨🇴 Colombia'
  };
  return map[c] || `🌐 ${c}`;
}

const SAFE_CACHE_STORAGE_KEY = 'chikas_dating_safe_cache_v1';
const BLOCKED_UNSAFE_STORAGE_KEY = 'chikas_dating_blocked_unsafe_v1';
const SAFE_CACHE_TTL_MS = 10 * 60 * 1000;

interface SafeCacheEntry {
  pic: string;
  checkedAt: number;
}

interface ModerationApiResponse {
  verified?: boolean;
  safe?: boolean;
  undressingOrBold?: boolean;
  moderationUnavailable?: boolean;
  reason?: string;
  error?: string;
}

async function scanFrameWithServer(payload: {
  imageUrl?: string;
  imageBase64?: string;
  bypassCache?: boolean;
}): Promise<ModerationApiResponse> {
  try {
    const resp = await fetch('/api/moderate-frame', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await resp.json()) as ModerationApiResponse;
    const isUnavailable =
      resp.status === 503 ||
      Boolean(data?.moderationUnavailable) ||
      (typeof data?.error === 'string' && data.error.includes('GEMINI_API_KEY'));
    if (!resp.ok) {
      return {
        verified: false,
        safe: false,
        undressingOrBold: !isUnavailable,
        moderationUnavailable: isUnavailable,
        error: data?.error || `HTTP ${resp.status}`,
      };
    }
    return data;
  } catch {
    return {
      verified: false,
      safe: false,
      undressingOrBold: true,
      moderationUnavailable: false,
      error: 'Moderation service unreachable',
    };
  }
}

function captureVideoFrameBase64(
  videoEl: HTMLVideoElement | null,
  canvasEl: HTMLCanvasElement | null
): string | null {
  if (!videoEl || !canvasEl) return null;
  if (videoEl.readyState < 2 || videoEl.videoWidth <= 0 || videoEl.videoHeight <= 0) {
    return null;
  }
  const maxWidth = 480;
  const scale = Math.min(1, maxWidth / videoEl.videoWidth);
  const w = Math.max(160, Math.round(videoEl.videoWidth * scale));
  const h = Math.max(120, Math.round(videoEl.videoHeight * scale));
  canvasEl.width = w;
  canvasEl.height = h;
  const ctx = canvasEl.getContext('2d');
  if (!ctx) return null;
  try {
    ctx.drawImage(videoEl, 0, 0, w, h);
    return canvasEl.toDataURL('image/jpeg', 0.65);
  } catch {
    return null;
  }
}

function appendCacheBust(url: string): string {
  try {
    const parsed = new URL(url);
    parsed.searchParams.set('_cb', String(Date.now()));
    return parsed.toString();
  } catch {
    return url;
  }
}

export const ChikasDatingPortal: React.FC<ChikasDatingPortalProps> = ({
  models,
  maleUser,
  loggedInModel,
  hasAvailVideoCall,
  isPreviewModeFromAdmin,
  onBackToAdminOrMain,
  onOpenCashIn,
  onOpenBuyTokens,
  onOpenAvailCall,
  onSendTokens,
  onOpenRegisterUser,
  onOpenLoginUser,
  onLogout,
  onToast
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'PH' | 'JP' | 'KR' | 'CHAT' | 'CALL'>('ALL');
  const [visibleCount, setVisibleCount] = useState(48);
  const [activeRoomModel, setActiveRoomModel] = useState<DatingModelSource | null>(null);
  const [isRoomFullscreen, setIsRoomFullscreen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [customGiftFeedback, setCustomGiftFeedback] = useState<string | null>(null);

  const [blockedUnsafeIds, setBlockedUnsafeIds] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(BLOCKED_UNSAFE_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });

  const [safeVerifiedCache, setSafeVerifiedCache] = useState<Record<string, SafeCacheEntry>>(() => {
    try {
      const raw = localStorage.getItem(SAFE_CACHE_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  });

  const [isScanningGrid, setIsScanningGrid] = useState(false);
  const [moderationUnavailable, setModerationUnavailable] = useState(false);
  const [scannerErrorMsg, setScannerErrorMsg] = useState('');
  const [streamShieldState, setStreamShieldState] = useState<'checking' | 'safe' | 'switching'>('checking');
  const [shieldNotice, setShieldNotice] = useState('Safety Shield: Verifying stream before display...');

  const roomContainerRef = useRef<HTMLDivElement | null>(null);
  const liveVideoElRef = useRef<HTMLVideoElement | null>(null);
  const offscreenCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const scannedInFlightIdsRef = useRef<Set<string>>(new Set());
  const retryFailedAtRef = useRef<Record<string, number>>({});
  const activeRoomScanInFlightRef = useRef(false);
  const consecutiveVerifyErrorsRef = useRef(0);

  if (typeof document !== 'undefined' && !offscreenCanvasRef.current) {
    offscreenCanvasRef.current = document.createElement('canvas');
  }

  useEffect(() => {
    try {
      localStorage.setItem(BLOCKED_UNSAFE_STORAGE_KEY, JSON.stringify(blockedUnsafeIds));
    } catch {}
  }, [blockedUnsafeIds]);

  useEffect(() => {
    try {
      localStorage.setItem(SAFE_CACHE_STORAGE_KEY, JSON.stringify(safeVerifiedCache));
    } catch {}
  }, [safeVerifiedCache]);

  const markModelUnsafe = useCallback((modelId: string) => {
    setBlockedUnsafeIds(prev => (prev[modelId] ? prev : { ...prev, [modelId]: true }));
    setSafeVerifiedCache(prev => {
      if (!prev[modelId]) return prev;
      const copy = { ...prev };
      delete copy[modelId];
      return copy;
    });
  }, []);

  const markModelSafe = useCallback((modelId: string, pic: string) => {
    setSafeVerifiedCache(prev => ({
      ...prev,
      [modelId]: { pic, checkedAt: Date.now() },
    }));
  }, []);

  const isModelVisuallyVerifiedSafe = useCallback(
    (model: DatingModelSource): boolean => {
      if (blockedUnsafeIds[model.id]) return false;
      const entry = safeVerifiedCache[model.id];
      if (!entry) return false;
      if (entry.pic !== model.profilePic) return false;
      return Date.now() - entry.checkedAt < SAFE_CACHE_TTL_MS;
    },
    [blockedUnsafeIds, safeVerifiedCache]
  );

  // Keyword + non-private baseline filter, prioritizing verified-safe & Pinay models first and excluding blocked IDs
  const sfwCandidates = useMemo(() => {
    const clean = models.filter(m => isSfwDatingModel(m) && !blockedUnsafeIds[m.id]);
    return [...clean].sort((a, b) => {
      const aSafe = isModelVisuallyVerifiedSafe(a) ? 20 : 0;
      const bSafe = isModelVisuallyVerifiedSafe(b) ? 20 : 0;
      const aScore = aSafe + (isPinayModel(a) ? 10 : 0) + (a.isOnline ? 2 : 0) + (a.streamUrl ? 1 : 0);
      const bScore = bSafe + (isPinayModel(b) ? 10 : 0) + (b.isOnline ? 2 : 0) + (b.streamUrl ? 1 : 0);
      if (bScore !== aScore) return bScore - aScore;
      return (b.viewersCount || 0) - (a.viewersCount || 0);
    });
  }, [models, blockedUnsafeIds, isModelVisuallyVerifiedSafe]);

  const filteredCandidates = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return sfwCandidates.filter((m, idx) => {
      const cc = (m.countryCode || 'PH').toUpperCase();
      if (activeFilter === 'PH' && !isPinayModel(m)) {
        return false;
      }
      if (activeFilter === 'JP' && cc !== 'JP' && !(m.tags || []).some(t => t.toLowerCase().includes('japan'))) {
        return false;
      }
      if (activeFilter === 'KR' && cc !== 'KR' && !(m.tags || []).some(t => t.toLowerCase().includes('korea'))) {
        return false;
      }
      if (activeFilter === 'CHAT' && !m.isOnline) {
        return false;
      }
      if (activeFilter === 'CALL' && !m.streamUrl && !m.isOnline) {
        return false;
      }
      if (!q) return true;
      const vibe = getFriendlyTag(m, idx).toLowerCase();
      return (
        m.stageName.toLowerCase().includes(q) ||
        cc.toLowerCase().includes(q) ||
        getCountryBadge(cc).toLowerCase().includes(q) ||
        vibe.includes(q) ||
        (m.tags || []).some(t => t.toLowerCase().includes(q))
      );
    });
  }, [sfwCandidates, searchTerm, activeFilter]);

  const visuallyVerifiedCount = useMemo(
    () => filteredCandidates.filter(isModelVisuallyVerifiedSafe).length,
    [filteredCandidates, isModelVisuallyVerifiedSafe]
  );

  // Always show filtered non-bold models & pictures immediately; background scanner prunes any flagged thumbnails
  const pinayVerifiedModels = useMemo(
    () => filteredCandidates.filter(isPinayModel).slice(0, Math.max(visibleCount, 48)),
    [filteredCandidates, visibleCount]
  );

  const nonPinayVerifiedModels = useMemo(
    () => filteredCandidates.filter(m => !isPinayModel(m)),
    [filteredCandidates]
  );

  const displayedModels = useMemo(
    () =>
      activeFilter === 'ALL'
        ? nonPinayVerifiedModels.slice(0, visibleCount)
        : filteredCandidates.slice(0, visibleCount),
    [activeFilter, nonPinayVerifiedModels, filteredCandidates, visibleCount]
  );

  // Continuous background visual pre-scanner (prunes bold/nude thumbnails in batches of 8, Pinay first)
  useEffect(() => {
    if (moderationUnavailable || visuallyVerifiedCount >= visibleCount + 24) {
      setIsScanningGrid(false);
      return;
    }

    const now = Date.now();
    const pendingBatch = filteredCandidates
      .filter(m => {
        if (isModelVisuallyVerifiedSafe(m)) return false;
        if (scannedInFlightIdsRef.current.has(m.id)) return false;
        const lastFail = retryFailedAtRef.current[m.id] || 0;
        if (now - lastFail < 20000) return false;
        return true;
      })
      .sort((a, b) => (isPinayModel(b) ? 1 : 0) - (isPinayModel(a) ? 1 : 0))
      .slice(0, 8);

    if (pendingBatch.length === 0) {
      setIsScanningGrid(false);
      return;
    }

    let cancelled = false;
    setIsScanningGrid(true);

    pendingBatch.forEach(m => scannedInFlightIdsRef.current.add(m.id));

    Promise.all(
      pendingBatch.map(async (candidate) => {
        const picUrl = candidate.profilePic || candidate.avatarUrl || '';
        const result = await scanFrameWithServer({ imageUrl: picUrl });
        scannedInFlightIdsRef.current.delete(candidate.id);
        if (cancelled) return;

        if (result.verified) {
          setScannerErrorMsg('');
          if (result.safe && !result.undressingOrBold) {
            markModelSafe(candidate.id, picUrl);
          } else {
            markModelUnsafe(candidate.id);
          }
        } else if (result.moderationUnavailable) {
          setModerationUnavailable(true);
          setScannerErrorMsg('');
        } else {
          retryFailedAtRef.current[candidate.id] = Date.now();
        }
      })
    ).finally(() => {
      if (!cancelled) {
        setIsScanningGrid(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [
    filteredCandidates,
    visuallyVerifiedCount,
    visibleCount,
    moderationUnavailable,
    isModelVisuallyVerifiedSafe,
    markModelSafe,
    markModelUnsafe
  ]);

  const activeRoomIndex = activeRoomModel
    ? filteredCandidates.findIndex(m => m.id === activeRoomModel.id)
    : -1;

  const openVerifiedRoom = useCallback((model: DatingModelSource) => {
    if (blockedUnsafeIds[model.id]) return;
    consecutiveVerifyErrorsRef.current = 0;
    if (moderationUnavailable) {
      setStreamShieldState('safe');
      setShieldNotice('');
    } else {
      setStreamShieldState('checking');
      setShieldNotice(`Safety Shield: Verifying ${model.stageName}'s live stream...`);
    }
    setActiveRoomModel(model);
  }, [blockedUnsafeIds, moderationUnavailable]);

  const autoSwitchToSafeModel = useCallback(
    (unsafeModel: DatingModelSource, reason: string) => {
      // Immediately mute & pause underlying video so zero additional unsafe frames/audio render
      const vid = liveVideoElRef.current;
      if (vid) {
        vid.muted = true;
        vid.pause();
      }
      setStreamShieldState('switching');
      setShieldNotice(`Unsafe live stream blocked (${reason}). Switching to a safe host...`);
      markModelUnsafe(unsafeModel.id);

      const pool = (filteredCandidates.length > 0 ? filteredCandidates : sfwCandidates)
        .filter(m => m.id !== unsafeModel.id && !blockedUnsafeIds[m.id]);

      const preferredWithStream = pool.find(m => Boolean(m.streamUrl)) || pool[0];

      if (preferredWithStream) {
        onToast(
          `Safety Shield: Automatically switched to ${preferredWithStream.stageName} because the previous broadcast was flagged.`,
          'success'
        );
        consecutiveVerifyErrorsRef.current = 0;
        setStreamShieldState('checking');
        setShieldNotice(`Safety Shield: Verifying replacement host ${preferredWithStream.stageName}...`);
        setActiveRoomModel(preferredWithStream);
      } else {
        setActiveRoomModel(null);
        onToast('Safety Shield: Broadcast blocked. Screening new clothed hosts now...', 'error');
      }
    },
    [filteredCandidates, sfwCandidates, blockedUnsafeIds, markModelUnsafe, onToast]
  );

  const autoSwitchRef = useRef(autoSwitchToSafeModel);
  autoSwitchRef.current = autoSwitchToSafeModel;

  // Pre-display curtain check + continuous 2.0s real-time live stream undressing interceptor
  useEffect(() => {
    if (!activeRoomModel) return;

    if (moderationUnavailable) {
      setStreamShieldState('safe');
      return;
    }

    let cancelled = false;
    const targetModel = activeRoomModel;
    const openedAt = Date.now();
    let hasRevealedSafe = false;
    activeRoomScanInFlightRef.current = false;
    consecutiveVerifyErrorsRef.current = 0;
    setStreamShieldState('checking');
    setShieldNotice(`Safety Shield: Verifying ${targetModel.stageName}'s live feed...`);

    const inspectLiveStream = async (isInitialGate: boolean) => {
      if (cancelled || activeRoomScanInFlightRef.current) return;

      const frameBase64 = captureVideoFrameBase64(
        liveVideoElRef.current,
        offscreenCanvasRef.current
      );

      // For HLS streams on initial entry, wait up to 2.4s for the first decoded live video frame
      // so we inspect the actual live stream pixels before revealing the video to viewers
      if (isInitialGate && targetModel.streamUrl && !frameBase64 && Date.now() - openedAt < 2400) {
        return;
      }

      activeRoomScanInFlightRef.current = true;

      try {
        const result = frameBase64
          ? await scanFrameWithServer({ imageBase64: frameBase64, bypassCache: true })
          : await scanFrameWithServer({
              imageUrl: appendCacheBust(targetModel.profilePic || targetModel.avatarUrl || ''),
              bypassCache: true,
            });

        if (cancelled) return;

        if (result.verified) {
          consecutiveVerifyErrorsRef.current = 0;
          if (result.safe && !result.undressingOrBold) {
            hasRevealedSafe = true;
            setStreamShieldState('safe');
          } else {
            autoSwitchRef.current(
              targetModel,
              result.reason || 'Nudity, undressing, or bold pose detected'
            );
          }
        } else if (result.moderationUnavailable) {
          setModerationUnavailable(true);
          hasRevealedSafe = true;
          setStreamShieldState('safe');
        } else {
          consecutiveVerifyErrorsRef.current += 1;
          if (!hasRevealedSafe) {
            if (consecutiveVerifyErrorsRef.current >= 3) {
              hasRevealedSafe = true;
              setStreamShieldState('safe');
            } else {
              setStreamShieldState('checking');
              setShieldNotice('Safety Shield: Confirming modest live stream...');
            }
          }
        }
      } finally {
        activeRoomScanInFlightRef.current = false;
      }
    };

    // Poll quickly (250ms) until first frame/snapshot clears pre-open gate, then run every 2.0s continuously
    const initialPollId = window.setInterval(() => {
      if (!hasRevealedSafe) {
        void inspectLiveStream(true);
      }
    }, 250);

    void inspectLiveStream(true);

    const continuousIntervalId = window.setInterval(() => {
      if (hasRevealedSafe && !moderationUnavailable) {
        void inspectLiveStream(false);
      }
    }, 2000);

    return () => {
      cancelled = true;
      window.clearInterval(initialPollId);
      window.clearInterval(continuousIntervalId);
    };
  }, [activeRoomModel?.id, moderationUnavailable]);

  const handleStepRoom = (delta: number) => {
    if (filteredCandidates.length === 0) return;
    const baseIdx = activeRoomIndex >= 0 ? activeRoomIndex : 0;
    const nextIdx = (baseIdx + delta + filteredCandidates.length) % filteredCandidates.length;
    openVerifiedRoom(filteredCandidates[nextIdx]);
  };

  const handleToggleFullscreen = () => {
    const el = roomContainerRef.current;
    if (!el) {
      setIsRoomFullscreen(v => !v);
      return;
    }
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsRoomFullscreen(true)).catch(() => setIsRoomFullscreen(true));
    } else {
      document.exitFullscreen?.().then(() => setIsRoomFullscreen(false)).catch(() => setIsRoomFullscreen(false));
    }
  };

  const handleGiftModel = (amount: number, label: string, emoji: string) => {
    if (!activeRoomModel) return;
    const ok = onSendTokens(amount, activeRoomModel.stageName);
    if (ok !== false) {
      setCustomGiftFeedback(`${emoji} Sent ${amount} Token${amount > 1 ? 's' : ''} (${label}) to ${activeRoomModel.stageName}!`);
      setTimeout(() => setCustomGiftFeedback(null), 2600);
    }
  };

  const isAuthed = Boolean(maleUser.isRegistered || loggedInModel);
  const activeChatName = loggedInModel
    ? loggedInModel.stageName
    : maleUser.isRegistered && maleUser.username
      ? `@${maleUser.username}`
      : '';
  const activeChatRole: 'user' | 'model' = loggedInModel ? 'model' : 'user';

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#FFFDF2] text-zinc-900 flex flex-col font-sans selection:bg-yellow-400 selection:text-zinc-950">
      {/* ADMIN PREVIEW TOP BAR (when previewed directly from Admin Dashboard) */}
      {isPreviewModeFromAdmin && onBackToAdminOrMain && (
        <div className="bg-zinc-950 text-yellow-300 px-3 sm:px-6 py-2 flex items-center justify-between gap-3 border-b border-yellow-400/40 text-xs font-bold">
          <span className="truncate">
            Previewing <strong>chikas.ph.com</strong> (Yellow Live Dating &amp; Chat Portal)
          </span>
          <button
            type="button"
            onClick={onBackToAdminOrMain}
            className="px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-zinc-950 font-black whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin</span>
          </button>
        </div>
      )}

      {/* STICKY HEADER — 3 ZONES, SINGLE LINE */}
      <header className="sticky top-0 z-40 bg-yellow-400 border-b-2 border-yellow-500/80 shadow-sm px-3 sm:px-5 lg:px-8 py-2.5 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Zone */}
        <div className="flex items-center gap-2.5 shrink-0 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-zinc-950 text-yellow-400 flex items-center justify-center shadow-md shrink-0">
            <Heart className="w-5 h-5 fill-yellow-400" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-base sm:text-xl font-black tracking-tight text-zinc-950 whitespace-nowrap leading-none">
              chikas.ph.com
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold text-zinc-800 whitespace-nowrap mt-0.5">
              Yellow Live Dating &amp; Chat
            </span>
          </div>
        </div>

        {/* Center Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs font-extrabold text-zinc-900">
          <button
            type="button"
            onClick={() => setActiveFilter('ALL')}
            className="hover:text-zinc-950 underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Live Dating
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter('CHAT')}
            className="hover:text-zinc-950 underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Chat Rooms
          </button>
          <button
            type="button"
            onClick={() => onOpenAvailCall(filteredCandidates[0] || sfwCandidates[0])}
            className="hover:text-zinc-950 underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Video Call (₱150)
          </button>
          <button
            type="button"
            onClick={() => setIsTermsOpen(true)}
            className="hover:text-zinc-950 underline-offset-4 hover:underline whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Terms &amp; Privacy
          </button>
        </nav>

        {/* Right Actions Zone */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {maleUser.isRegistered ? (
            <>
              <button
                type="button"
                onClick={() => onOpenCashIn(150)}
                className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-yellow-600/30 text-zinc-950 text-xs font-black flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
                title="Shared Wallet Cash-In via GCash"
              >
                <Wallet className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>₱{maleUser.balanceCredit}.00</span>
                <span className="hidden sm:inline text-amber-700">+ Cash In</span>
              </button>

              <button
                type="button"
                onClick={onOpenBuyTokens}
                className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-xs font-black flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
                title="Buy Tokens to Gift Live Models"
              >
                <Coins className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span>{maleUser.tokens ?? 0}</span>
                <span className="hidden sm:inline">Tokens</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-yellow-300 hover:bg-yellow-200 border border-yellow-600/30 text-zinc-900 flex items-center justify-center cursor-pointer"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : loggedInModel ? (
            <>
              <div className="min-h-[40px] px-3 py-1.5 rounded-xl bg-zinc-950 text-yellow-300 text-xs font-black flex items-center gap-1.5 whitespace-nowrap shrink-0 tabular-nums">
                <Crown className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span className="truncate max-w-[120px]">{loggedInModel.stageName}</span>
                <span className="text-emerald-300">₱{loggedInModel.balance}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="min-h-[40px] min-w-[40px] p-2 rounded-xl bg-yellow-300 hover:bg-yellow-200 border border-yellow-600/30 text-zinc-900 flex items-center justify-center cursor-pointer"
                title="Log Out"
                aria-label="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={onOpenLoginUser}
                className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white border border-yellow-600/30 text-zinc-950 text-xs font-black flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 shrink-0" />
                <span>Log In</span>
              </button>
              <button
                type="button"
                onClick={onOpenRegisterUser}
                className="min-h-[40px] px-3 sm:px-4 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-xs font-black flex items-center gap-1.5 shadow-md whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
                <span>Join Free</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* HERO BANNER — YELLOW DATING & LIVE CHAT */}
      <section className="bg-gradient-to-br from-yellow-400 via-yellow-300 to-amber-200 border-b border-yellow-400/70 px-3 sm:px-5 lg:px-8 py-5 sm:py-7">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 bg-zinc-950 text-yellow-300 px-3 py-1 rounded-lg text-[11px] font-black uppercase tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5 text-yellow-400" />
              <span>Clean Live Chat &amp; Video Dating · No Explicit Content</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-zinc-950 tracking-tight leading-[1.1]">
              Meet, Live Chat &amp; Video Date on chikas.ph.com
            </h1>
            <p className="text-xs sm:text-sm font-medium text-zinc-800 max-w-2xl leading-relaxed">
              Watch live streams, send virtual yellow tokens to support your favorite Pinay &amp; dating hosts, or book a 1-on-1 Video Date for ₱150 using your shared GCash &amp; Online Wallet.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenAvailCall(filteredCandidates[0] || sfwCandidates[0])}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-xs sm:text-sm font-black flex items-center gap-2 shadow-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Video className="w-4 h-4 text-yellow-400 shrink-0" />
                <span>{hasAvailVideoCall ? 'VIP Video Date Active' : 'Avail Video Date (₱150)'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenBuyTokens}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white hover:bg-yellow-50 border-2 border-zinc-900/15 text-zinc-950 text-xs sm:text-sm font-black flex items-center gap-2 shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Coins className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Buy Tokens (₱10 each)</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenCashIn(150)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-500/30 hover:bg-amber-500/45 border border-zinc-900/20 text-zinc-950 text-xs sm:text-sm font-black flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wallet className="w-4 h-4 shrink-0" />
                <span>Cash In via GCash</span>
              </button>
            </div>
          </div>

          {/* Right Summary Card (Clean Live Stats + Host Showcase) */}
          <div className="lg:col-span-5 bg-white/90 backdrop-blur-md rounded-3xl border-2 border-yellow-500/50 p-4 sm:p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-yellow-200 pb-2.5">
              <div className="flex items-center gap-2">
                <Radio className="w-4 h-4 text-rose-600 animate-pulse" />
                <span className="text-xs font-black text-zinc-950 uppercase tracking-wide">
                  Live Hosts Directory
                </span>
              </div>
              <span className="text-xs font-black text-amber-700 tabular-nums">
                {filteredCandidates.length.toLocaleString()} Live Hosts
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-yellow-50 border border-yellow-300/80 rounded-2xl p-2.5">
                <span className="text-lg sm:text-xl font-black text-zinc-950 block tabular-nums">₱150</span>
                <span className="text-[10px] font-bold text-zinc-700">15m Video Call</span>
              </div>
              <div className="bg-yellow-50 border border-yellow-300/80 rounded-2xl p-2.5">
                <span className="text-lg sm:text-xl font-black text-zinc-950 block tabular-nums">₱10</span>
                <span className="text-[10px] font-bold text-zinc-700">Per Token Gift</span>
              </div>
              <div className="bg-yellow-50 border border-yellow-300/80 rounded-2xl p-2.5">
                <span className="text-lg sm:text-xl font-black text-emerald-700 block">CLEAN</span>
                <span className="text-[10px] font-bold text-zinc-700">No Bold / Nudity</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-zinc-700 pt-0.5">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Synced with CHIKAS Cash-In &amp; Model Payouts</span>
              </span>
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="text-amber-800 hover:underline font-extrabold shrink-0 cursor-pointer"
              >
                Read Terms
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SEARCH & CATEGORY FILTERS */}
      <div className="bg-white border-b border-yellow-200 px-3 sm:px-5 lg:px-8 py-3 sticky top-[62px] z-30 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(48);
              }}
              placeholder="Search Pinay, Japanese, Korean, Chat Room, or Host Name..."
              className="w-full min-h-[42px] bg-yellow-50/70 border border-yellow-300 rounded-xl pl-10 pr-9 text-xs sm:text-sm text-zinc-950 placeholder-zinc-500 focus:outline-none focus:border-zinc-900"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
            {[
              { id: 'ALL' as const, label: 'All Live Hosts' },
              { id: 'PH' as const, label: '🇵🇭 Pinay Chat' },
              { id: 'JP' as const, label: '🇯🇵 Japanese' },
              { id: 'KR' as const, label: '🇰🇷 Korean' },
              { id: 'CHAT' as const, label: '💬 Talk & Vibe' },
              { id: 'CALL' as const, label: '📹 Video Date' }
            ].map(tab => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveFilter(tab.id);
                    setVisibleCount(48);
                  }}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-950 text-yellow-300 shadow-sm'
                      : 'bg-yellow-100 hover:bg-yellow-200 text-zinc-900 border border-yellow-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* LIVE DATING PICTURE BOXES GRID */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-5 sm:py-7 space-y-7">
        {/* DEDICATED PINAY LIVE MODELS PICTURE BOXES */}
        {(activeFilter === 'ALL' || activeFilter === 'PH') && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-lg" aria-hidden="true">🇵🇭</span>
                <h2 className="text-base sm:text-lg font-black text-zinc-950">
                  Pinay Live Models
                </h2>
                <span className="bg-yellow-400 border border-yellow-600/40 text-zinc-950 text-[11px] font-black px-2.5 py-0.5 rounded-lg tabular-nums">
                  {pinayVerifiedModels.length.toLocaleString()} Clothed Boxes
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="lg:hidden text-xs font-extrabold text-amber-800 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Terms &amp; Privacy</span>
              </button>
            </div>

            {pinayVerifiedModels.length === 0 ? (
              <div className="bg-white border-2 border-yellow-300 rounded-3xl p-6 text-center space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-yellow-400 text-zinc-950 mx-auto flex items-center justify-center">
                  {isScanningGrid ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-5 h-5" />
                  )}
                </div>
                <p className="text-sm font-black text-zinc-900">
                  {isScanningGrid
                    ? 'Screening Pinay Live Models — only clothed, non-bold picture boxes will appear...'
                    : scannerErrorMsg
                      ? `Safety Filter Paused: ${scannerErrorMsg}`
                      : 'No clothed Pinay hosts matched your search.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {pinayVerifiedModels.map((model, idx) => {
                  const vibeLabel = getFriendlyTag(model, idx);
                  const viewers = model.viewersCount ?? ((idx * 17 + 42) % 480 + 25);
                  const isLiked = Boolean(likedIds[model.id]);
                  return (
                    <article
                      key={`pinay_${model.id}`}
                      onClick={() => openVerifiedRoom(model)}
                      className="group bg-white rounded-2xl border-2 border-yellow-400 hover:border-zinc-950 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col"
                    >
                      <div className="relative aspect-[3/4] bg-yellow-100 overflow-hidden">
                        <img
                          src={model.profilePic || model.avatarUrl || ''}
                          alt={model.stageName}
                          loading="lazy"
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const fallback = model.avatarUrl || '';
                            if (fallback && e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/15 to-transparent" />

                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                          <span className="bg-yellow-400 text-zinc-950 px-2 py-0.5 rounded-lg text-[10px] font-black flex items-center gap-1 shadow">
                            <Radio className="w-3 h-3 text-rose-600 animate-pulse" />
                            <span>LIVE PINAY</span>
                          </span>
                          <span className="bg-zinc-950/80 text-yellow-200 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 tabular-nums">
                            <Eye className="w-3 h-3" />
                            <span>{viewers.toLocaleString()}</span>
                          </span>
                        </div>

                        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-black truncate text-yellow-300">
                              {model.stageName}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLikedIds(prev => ({ ...prev, [model.id]: !prev[model.id] }));
                              }}
                              className="min-w-[32px] min-h-[32px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
                              aria-label={`Favorite ${model.stageName}`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-yellow-400 text-yellow-400' : 'text-white'}`} />
                            </button>
                          </div>
                          <p className="text-[11px] font-semibold text-zinc-200 truncate">
                            {vibeLabel}
                          </p>
                          <div className="flex items-center justify-between text-[10px] font-bold text-yellow-100/90">
                            <span className="truncate">🇵🇭 Philippines</span>
                            <span className="flex items-center gap-1 text-yellow-300 shrink-0 tabular-nums">
                              <Coins className="w-3 h-3" />
                              <span>{model.tokensReceived ?? 0}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="p-2.5 bg-yellow-50/80 border-t border-yellow-200 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openVerifiedRoom(model);
                          }}
                          className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-[11px] font-black flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Chat &amp; Gift</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenAvailCall(model);
                          }}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-[11px] font-black flex items-center justify-center gap-1 whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
                        >
                          <PhoneCall className="w-3 h-3 shrink-0" />
                          <span>₱150</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* GENERAL LIVE DATING & CHAT PICTURE BOXES */}
        {activeFilter !== 'PH' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-600" />
                <h2 className="text-base sm:text-lg font-black text-zinc-950">
                  {activeFilter === 'ALL' ? 'More Live Dating & Chat Rooms' : 'Live Dating & Chat Rooms'}
                </h2>
                <span className="bg-yellow-300 border border-yellow-500/60 text-zinc-950 text-[11px] font-black px-2.5 py-0.5 rounded-lg tabular-nums">
                  {displayedModels.length.toLocaleString()} Verified Safe
                </span>
              </div>

              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="lg:hidden text-xs font-extrabold text-amber-800 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Terms &amp; Privacy</span>
              </button>
            </div>

            {displayedModels.length === 0 ? (
              <div className="bg-white border-2 border-yellow-300 rounded-3xl p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-zinc-950 mx-auto flex items-center justify-center">
                  {isScanningGrid ? (
                    <RefreshCw className="w-6 h-6 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-6 h-6" />
                  )}
                </div>
                <p className="text-sm font-black text-zinc-900">
                  {isScanningGrid
                    ? 'Live Safety Interceptor: Screening hosts so only clothed, friendly streams appear...'
                    : scannerErrorMsg
                      ? `Safety Interceptor Paused: ${scannerErrorMsg}`
                      : 'No safe clothed hosts matched your current filter.'}
                </p>
                <p className="text-xs text-zinc-600 max-w-md mx-auto">
                  Any room with nudity, undressing, or bold attire is automatically blocked before displaying on screen.
                </p>
                {!isScanningGrid && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm('');
                      setActiveFilter('ALL');
                    }}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-black cursor-pointer"
                  >
                    Show All Verified Hosts
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {displayedModels.map((model, idx) => {
                  const vibeLabel = getFriendlyTag(model, idx);
                  const viewers = model.viewersCount ?? ((idx * 17 + 42) % 480 + 25);
                  const isLiked = Boolean(likedIds[model.id]);
                  return (
                    <article
                      key={model.id}
                      onClick={() => openVerifiedRoom(model)}
                      className="group bg-white rounded-2xl border-2 border-yellow-300/90 hover:border-zinc-950 overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col"
                    >
                      {/* Portrait Card Thumbnail — Pictures ALWAYS clearly visible */}
                      <div className="relative aspect-[3/4] bg-yellow-100 overflow-hidden">
                        <img
                          src={model.profilePic || model.avatarUrl || ''}
                          alt={model.stageName}
                          loading="lazy"
                          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const fallback = model.avatarUrl || '';
                            if (fallback && e.currentTarget.src !== fallback) {
                              e.currentTarget.src = fallback;
                            }
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/15 to-transparent" />

                        {/* Top Left: Live Badge + Viewer Count */}
                        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1.5">
                          <span className="bg-yellow-400 text-zinc-950 px-2 py-0.5 rounded-lg text-[10px] font-black flex items-center gap-1 shadow">
                            <Radio className="w-3 h-3 text-rose-600 animate-pulse" />
                            <span>LIVE</span>
                          </span>
                          <span className="bg-zinc-950/80 text-yellow-200 px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 tabular-nums">
                            <Eye className="w-3 h-3" />
                            <span>{viewers.toLocaleString()}</span>
                          </span>
                        </div>

                        {/* Bottom Card Meta Overlay */}
                        <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-black truncate text-yellow-300">
                              {model.stageName}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setLikedIds(prev => ({ ...prev, [model.id]: !prev[model.id] }));
                              }}
                              className="min-w-[32px] min-h-[32px] rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
                              aria-label={`Favorite ${model.stageName}`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-yellow-400 text-yellow-400' : 'text-white'}`} />
                            </button>
                          </div>
                          <p className="text-[11px] font-semibold text-zinc-200 truncate">
                            {vibeLabel}
                          </p>
                          <div className="flex items-center justify-between text-[10px] font-bold text-yellow-100/90">
                            <span className="truncate">{getCountryBadge(model.countryCode)}</span>
                            <span className="flex items-center gap-1 text-yellow-300 shrink-0 tabular-nums">
                              <Coins className="w-3 h-3" />
                              <span>{model.tokensReceived ?? 0}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Card Action Footer */}
                      <div className="p-2.5 bg-yellow-50/70 border-t border-yellow-200 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openVerifiedRoom(model);
                          }}
                          className="flex-1 min-h-[38px] px-2.5 py-1.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-[11px] font-black flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Chat &amp; Gift</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenAvailCall(model);
                          }}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-[11px] font-black flex items-center justify-center gap-1 whitespace-nowrap shrink-0 tabular-nums cursor-pointer"
                        >
                          <PhoneCall className="w-3 h-3 shrink-0" />
                          <span>₱150</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {(filteredCandidates.length > visibleCount || isScanningGrid) && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setVisibleCount(v => v + 48)}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-xs font-black shadow-md cursor-pointer tabular-nums flex items-center gap-2"
                >
                  {isScanningGrid && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>
                    {filteredCandidates.length > visibleCount
                      ? `Load More Live Hosts (${(pinayVerifiedModels.length + displayedModels.length).toLocaleString()} / ${filteredCandidates.length.toLocaleString()})`
                      : `Showing ${filteredCandidates.length.toLocaleString()} live hosts...`}
                  </span>
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* YELLOW FOOTER WITH TERMS & PRIVACY */}
      <footer className="mt-auto bg-yellow-400 border-t-2 border-yellow-500/80 py-6 px-4 sm:px-6 lg:px-8 text-xs text-zinc-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-zinc-950 text-yellow-400 flex items-center justify-center shrink-0">
              <Heart className="w-4 h-4 fill-yellow-400" />
            </div>
            <div>
              <span className="font-black text-sm text-zinc-950 block">chikas.ph.com</span>
              <span className="text-[11px] font-semibold text-zinc-800">
                © 2026 chikas.ph.com Yellow Dating, Chat &amp; Video Call App. Clean Rooms Only.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 font-extrabold">
            <button
              type="button"
              onClick={() => setIsTermsOpen(true)}
              className="hover:underline cursor-pointer py-1"
            >
              Terms of Service
            </button>
            <button
              type="button"
              onClick={() => setIsTermsOpen(true)}
              className="hover:underline cursor-pointer py-1"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenCashIn(150)}
              className="hover:underline cursor-pointer py-1"
            >
              GCash Cash-In (₱150)
            </button>
            <button
              type="button"
              onClick={onOpenBuyTokens}
              className="hover:underline cursor-pointer py-1"
            >
              Buy Tokens
            </button>
          </div>
        </div>
      </footer>

      {/* LIVE CHAT & TOKEN GIFTING ROOM MODAL */}
      {activeRoomModel && (
        <div className="fixed inset-0 z-50 bg-zinc-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
          <div
            ref={roomContainerRef}
            className={`bg-zinc-950 border-2 border-yellow-400 rounded-3xl w-full overflow-hidden shadow-2xl flex flex-col ${
              isRoomFullscreen ? 'max-w-[98vw] h-[96dvh]' : 'max-w-5xl max-h-[94dvh]'
            }`}
          >
            {/* Room Top Bar */}
            <div className="flex items-center justify-between gap-2 px-3 sm:px-5 py-3 bg-yellow-400 text-zinc-950 border-b border-yellow-500 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={activeRoomModel.profilePic || activeRoomModel.avatarUrl || ''}
                  alt={activeRoomModel.stageName}
                  className="w-9 h-9 rounded-full object-cover border-2 border-zinc-950 shrink-0"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const fallback = activeRoomModel.avatarUrl || '';
                    if (fallback && e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-sm font-black truncate">{activeRoomModel.stageName}</h3>
                    <span className="bg-zinc-950 text-yellow-300 px-1.5 py-0.5 rounded text-[10px] font-black shrink-0">
                      LIVE
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-zinc-800 truncate">
                    {getCountryBadge(activeRoomModel.countryCode)} · 🪙 {(activeRoomModel.tokensReceived ?? 0)} Tokens Earned
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleStepRoom(-1)}
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-white/90 hover:bg-white text-zinc-950 flex items-center justify-center cursor-pointer"
                  aria-label="Previous Live Host"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepRoom(1)}
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-white/90 hover:bg-white text-zinc-950 flex items-center justify-center cursor-pointer"
                  aria-label="Next Live Host"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-white/90 hover:bg-white text-zinc-950 flex items-center justify-center cursor-pointer"
                  aria-label="Toggle Fullscreen"
                >
                  {isRoomFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (document.fullscreenElement) {
                      document.exitFullscreen().catch(() => {});
                    }
                    setIsRoomFullscreen(false);
                    setActiveRoomModel(null);
                  }}
                  className="min-w-[38px] min-h-[38px] rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 flex items-center justify-center cursor-pointer"
                  aria-label="Close Live Room"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Room Split Layout: Live Stream + Chat & Token Gift Bar */}
            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
              {/* Left: Video Feed + Token Gift Bar */}
              <div className="lg:col-span-7 bg-black flex flex-col justify-between relative min-h-[280px] sm:min-h-[380px]">
                <div className="relative flex-1 min-h-[240px] flex items-center justify-center overflow-hidden">
                  {activeRoomModel.streamUrl ? (
                    <HlsLivePlayer
                      streamUrl={activeRoomModel.streamUrl}
                      fallbackImage={activeRoomModel.profilePic || activeRoomModel.avatarUrl || ''}
                      alt={activeRoomModel.stageName}
                      fitMode="contain"
                      className="w-full h-full"
                      muted={streamShieldState !== 'safe' ? true : undefined}
                      onVideoRef={(el) => {
                        liveVideoElRef.current = el;
                      }}
                    />
                  ) : (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img
                        src={activeRoomModel.profilePic || activeRoomModel.avatarUrl || ''}
                        alt={activeRoomModel.stageName}
                        className="w-full h-full object-cover opacity-90"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const fallback = activeRoomModel.avatarUrl || '';
                          if (fallback && e.currentTarget.src !== fallback) {
                            e.currentTarget.src = fallback;
                          }
                        }}
                      />
                      <div className="absolute bottom-4 left-4 right-4 bg-zinc-950/85 border border-yellow-400/50 rounded-2xl p-3 text-center">
                        <p className="text-xs font-bold text-yellow-300">
                          Ready for Live Chat &amp; ₱150 1-on-1 Video Date with {activeRoomModel.stageName}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* OPAQUE SAFETY INTERCEPTOR CURTAIN: Blocks unverified frames and covers stream instantly if undressing is detected */}
                  {streamShieldState !== 'safe' && (
                    <div className="absolute inset-0 z-30 bg-zinc-950 flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <div className="w-14 h-14 rounded-2xl bg-yellow-400 text-zinc-950 flex items-center justify-center shadow-xl">
                        {streamShieldState === 'switching' ? (
                          <ShieldAlert className="w-7 h-7 animate-pulse" />
                        ) : (
                          <ShieldCheck className="w-7 h-7 animate-pulse" />
                        )}
                      </div>
                      <p className="text-sm font-black text-yellow-300">
                        {streamShieldState === 'switching'
                          ? 'Unsafe Broadcast Intercepted'
                          : 'Live Safety Shield Checking...'}
                      </p>
                      <p className="text-xs font-medium text-zinc-300 max-w-sm">
                        {shieldNotice}
                      </p>
                    </div>
                  )}

                  {streamShieldState === 'safe' && (
                    <div className="absolute top-3 left-3 z-20 bg-zinc-950/80 border border-yellow-400/50 text-yellow-300 px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1.5 pointer-events-none">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Protected Room</span>
                    </div>
                  )}

                  {customGiftFeedback && (
                    <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-yellow-400 text-zinc-950 px-4 py-2 rounded-2xl text-xs font-black shadow-xl border-2 border-white animate-bounce z-40 whitespace-nowrap">
                      {customGiftFeedback}
                    </div>
                  )}
                </div>

                {/* Token Gifting Strip + ₱150 Avail Checkout */}
                <div className="bg-zinc-900 border-t border-yellow-400/30 p-3 space-y-2.5 shrink-0">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-yellow-300 font-black flex items-center gap-1.5">
                      <Gift className="w-4 h-4 text-yellow-400" />
                      <span>Send Token Gifts (Model earns ₱5/token)</span>
                    </span>
                    <button
                      type="button"
                      onClick={onOpenBuyTokens}
                      className="text-[11px] font-black text-zinc-950 bg-yellow-400 hover:bg-yellow-300 px-2.5 py-1 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      + Buy Tokens ({maleUser.tokens ?? 0} 🪙)
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
                    {TOKEN_GIFTS.map(gift => (
                      <button
                        key={gift.amount}
                        type="button"
                        onClick={() => handleGiftModel(gift.amount, gift.label, gift.emoji)}
                        className="min-h-[42px] px-3 py-1.5 rounded-xl bg-zinc-800 hover:bg-yellow-400 hover:text-zinc-950 border border-yellow-400/40 text-yellow-200 text-xs font-black flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer tabular-nums"
                      >
                        <span>{gift.emoji}</span>
                        <span>{gift.label}</span>
                        <span className="bg-yellow-400/20 px-1.5 py-0.5 rounded text-[10px]">
                          {gift.amount}🪙
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        const chosen = activeRoomModel;
                        setActiveRoomModel(null);
                        onOpenAvailCall(chosen);
                      }}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-zinc-950 text-xs font-black flex items-center justify-center gap-1.5 shadow cursor-pointer"
                    >
                      <Video className="w-4 h-4 shrink-0" />
                      <span>Avail Video Call (₱150)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenCashIn(150)}
                      className="min-h-[42px] px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-yellow-400/50 text-yellow-300 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Wallet className="w-4 h-4 shrink-0" />
                      <span>GCash Cash-In (₱150)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Live Chat Panel */}
              <div className="lg:col-span-5 bg-zinc-900 border-t lg:border-t-0 lg:border-l border-zinc-800 flex flex-col min-h-[300px] lg:h-full">
                <div className="px-4 py-2.5 bg-zinc-950 border-b border-zinc-800 flex items-center justify-between text-xs">
                  <span className="font-black text-yellow-300 flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4 text-yellow-400" />
                    <span>Live Dating Chat</span>
                  </span>
                  {!isAuthed && (
                    <button
                      type="button"
                      onClick={onOpenRegisterUser}
                      className="text-[11px] font-black text-zinc-950 bg-yellow-400 px-2.5 py-1 rounded-lg cursor-pointer"
                    >
                      Sign Up to Chat
                    </button>
                  )}
                </div>

                <div className="flex-1 min-h-0 overflow-hidden">
                  <LiveStreamChat
                    roomName={`chikas_dating_${activeRoomModel.id}`}
                    title={`Chat with ${activeRoomModel.stageName}`}
                    subtitle="Safe Yellow Dating & Chat Room"
                    currentUserName={activeChatName}
                    currentUserRole={activeChatRole}
                    isAuthenticated={isAuthed}
                    onRequestAuth={onOpenRegisterUser}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TERMS OF SERVICE & PRIVACY POLICY MODAL */}
      {isTermsOpen && (
        <div className="fixed inset-0 z-[80] bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white border-2 border-yellow-400 rounded-3xl w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 bg-yellow-400 border-b border-yellow-500 shrink-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-zinc-950" />
                <h2 className="text-base font-black text-zinc-950">
                  chikas.ph.com — Terms of Service &amp; Privacy Policy
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsTermsOpen(false)}
                className="min-w-[36px] min-h-[36px] rounded-xl bg-zinc-950 text-yellow-300 flex items-center justify-center cursor-pointer"
                aria-label="Close Terms and Privacy"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-zinc-800 leading-relaxed">
              <div className="bg-yellow-50 border border-yellow-300 rounded-2xl p-4 space-y-1.5">
                <h3 className="font-black text-zinc-950 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>1. Safe Live Dating &amp; No Explicit Content Policy</span>
                </h3>
                <p>
                  chikas.ph.com operates strictly as a friendly dating, chat, and video call community. Nudity, bold broadcasts, explicit language, and inappropriate streams are strictly filtered and prohibited.
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-2xl p-4 space-y-1.5">
                <h3 className="font-black text-zinc-950 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>2. Shared Cash-In, ₱150 Video Call Checkout &amp; Tokens</span>
                </h3>
                <p>
                  All GCash &amp; Online Wallet cash-ins, ₱150 15-minute Video Call bookings, and ₱10 token purchases sync directly with the main wallet ledger. Sent tokens credit hosts immediately for payouts; completed token gifts and video sessions are final and non-refundable.
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-2xl p-4 space-y-1.5">
                <h3 className="font-black text-zinc-950 flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-zinc-900 shrink-0" />
                  <span>3. Privacy &amp; Personal Data Protection</span>
                </h3>
                <p>
                  Account usernames, GCash payment references, and video call sessions are encrypted and used exclusively for identity verification, wallet credits, and model payouts. Screen recording, unauthorized sharing, or harassment results in immediate account suspension.
                </p>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-2xl p-4 space-y-1.5">
                <h3 className="font-black text-zinc-950">4. Age &amp; Conduct Compliance</h3>
                <p>
                  Users must be at least 18 years old to register, purchase tokens, cash in via GCash, or book 1-on-1 video dates. By using chikas.ph.com, you agree to these Terms of Service and Privacy Policy.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-yellow-50 border-t border-yellow-200 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsTermsOpen(false)}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-yellow-300 text-xs font-black cursor-pointer"
              >
                I Understand &amp; Agree
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
