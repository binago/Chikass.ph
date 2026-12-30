import React, { useState, useEffect, useRef, useMemo, useCallback, useDeferredValue, startTransition, lazy, Suspense } from 'react';
import { 
  Play, Heart, Share2, Search, Smartphone, Laptop, Tablet, 
  Flame, User, Video, ShieldCheck, MessageSquare, 
  ThumbsUp, Eye, Menu, X, Filter, Tv, Music, Gamepad2, CheckCircle, 
  DownloadCloud, Star, Upload, ThumbsDown, Bookmark,
  Globe, PhoneCall, Lock, Unlock, CreditCard, UserPlus, ShieldAlert, Wallet,
  Settings, DollarSign, ArrowUpRight, Check, AlertCircle, KeyRound, Users,
  Image as ImageIcon, Plus, Trash2, ArrowLeft, LogOut, Radio, Circle, Bell, Shuffle, SwitchCamera, Copy, Home, Camera, RefreshCw,
  Coins, Gift, Maximize2, Minimize2, Clock, ChevronLeft, ChevronRight, Palette, Layout
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LiveModelCard, LiveGridModel } from './components/LiveModelCard';
import { safeReadJson, safeWriteJson, importWithRetry } from './utils/safeStorage';
import { fetchWithTimeout, getNetworkQuality } from './utils/safeFetch';
import {
  getDeviceInfoAsync,
  getDeviceInfoSync,
  getOrCreateClientSessionId,
  isLowEndDevice,
} from './utils/deviceInfo';

const PromoterPortalWorkspace = lazy(() =>
  importWithRetry(() => import('./components/PromoterPortalWorkspace')).then((m) => ({ default: m.PromoterPortalWorkspace }))
);
const LiveStreamChat = lazy(() =>
  importWithRetry(() => import('./components/LiveStreamChat')).then((m) => ({ default: m.LiveStreamChat }))
);
const HlsLivePlayer = lazy(() =>
  importWithRetry(() => import('./components/HlsLivePlayer')).then((m) => ({ default: m.HlsLivePlayer }))
);
const SwipeableLiveViewer = lazy(() =>
  importWithRetry(() => import('./components/SwipeableLiveViewer')).then((m) => ({ default: m.SwipeableLiveViewer }))
);
const ChikasDatingPortal = lazy(() =>
  importWithRetry(() => import('./components/ChikasDatingPortal')).then((m) => ({ default: m.ChikasDatingPortal }))
);
const AdminThemeSelector = lazy(() =>
  importWithRetry(() => import('./components/AdminThemeSelector')).then((m) => ({ default: m.AdminThemeSelector }))
);

const LazyFallback: React.FC<{ fullScreen?: boolean }> = ({ fullScreen = false }) => (
  <div
    className={
      fullScreen
        ? 'fixed inset-0 z-50 bg-black/90 flex items-center justify-center'
        : 'w-full min-h-[160px] flex items-center justify-center p-4'
    }
  >
    <div className="w-7 h-7 border-2 border-pink-500/40 border-t-pink-400 rounded-full animate-spin" />
  </div>
);
import {
  NetflixBentoStage,
  NetflixEditorialSplit,
  NetflixHeroBillboard,
  NetflixHorizontalRow,
} from './components/NetflixCatalogSection';
import {
  getSiteThemeById,
  LAYOUT_VARIANT_LABELS,
  SITE_DESIGN_THEMES,
  ThemeLayoutVariant,
} from './themes/siteThemes';

const CHIKAS_SYSTEM_LOGO_URL = 'https://cdn.phototourl.com/anon/2026-11-30-dd5b7d28-41cd-4b77-80da-de67dcbc0adc.jpg';


const MODEL_ONLINE_PROMO_PIC = 'https://cdn.phototourl.com/anon/2026-11-28-b14074ef-b1e3-4b19-b51c-93d4e6fd0700.jpg';
const DINA_BAY_PIC = 'https://cdn.phototourl.com/anon/2026-11-28-4df79f43-46c4-4e54-bf82-63ed252e3a8a.jpg';
const LORENZA_PUNZALAN_PIC = 'https://cdn.phototourl.com/anon/2026-11-28-a3b6d504-fdbb-4f33-b557-5bd052a3d0da.jpg';
const JENNA_MENDOZA_PIC = 'https://cdn.phototourl.com/anon/2026-11-28-764ec78e-dacf-4bd0-9a0c-ec25616e572f.jpg';
const MIYA_MAEDA_PIC = 'https://cdn.phototourl.com/anon/2026-11-28-d968e536-2139-4a62-aaaa-feae8604a997.jpg';
const JUANNA_MEL_ABUYAN_PIC = 'https://cdn.phototourl.com/anon/2026-11-28-7da6fb5f-1bfd-46e1-a9e6-1b0e379a7956.jpg';

interface PendingGcashPayment {
  id: string;
  username: string;
  amount: number;
  modelName: string;
  gcashNumber: string;
  refNo: string;
  receiptUrl?: string;
  status: 'Waiting Payment' | 'Paid & Credited';
  createdAt: string;
}

interface AdminNotificationItem {
  id: string;
  category: 'model_withdrawal' | 'model_register' | 'user_cashin' | 'promoter' | 'obm_approval';
  title: string;
  message: string;
  amount?: number;
  imageUrl?: string;
  profilePicUrl?: string;
  createdAt: string;
  isRead: boolean;
}

type AdminTab =
  | 'notifications'
  | 'admin_live_panel'
  | 'app_file'
  | 'themes'
  | 'users'
  | 'models'
  | 'model_withdrawals'
  | 'user_cashin'
  | 'video_ads'
  | 'promoters'
  | 'chikas_dating';

interface CountryOption {
  code: string;
  name: string;
  flag: string;
}

const RANDOM_CALL_COUNTRIES: CountryOption[] = [
  { code: 'ALL', name: 'Kahit Saang Bansa (Worldwide)', flag: '🌍' },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷' },
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭' },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳' },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬' },
  { code: 'AE', name: 'United Arab Emirates (Dubai)', flag: '🇦🇪' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹' },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩' },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾' },
  { code: 'HK', name: 'Hong Kong', flag: '🇭🇰' },
  { code: 'TW', name: 'Taiwan', flag: '🇹🇼' },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦' }
];

interface RandomCallParticipant {
  id: string;
  name: string;
  gender: 'female' | 'male';
  avatar: string;
  location: string;
  countryCode: string;
  countryName: string;
  countryFlag: string;
  modelRef?: ModelAccount;
}

interface VideoItem {
  id: string;
  title: string;
  creator: string;
  views: string;
  timeAgo: string;
  duration: string;
  category: string;
  thumbnail: string;
  avatar: string;
  likes: string;
  isVerified: boolean;
  isHot?: boolean;
  isTrending?: boolean;
  description: string;
  isLiveModel?: boolean;
  isPrivateModel?: boolean;
  streamUrl?: string;
  countryCode?: string;
  viewersCount?: number;
  isExternalApi?: boolean;
  tags?: string[];
  languages?: string[];
}

interface ModelAccount {
  id: string;
  stageName: string;
  realName: string;
  password: string;
  gcashNumber: string;
  age: number;
  idNumber?: string;
  country?: string;
  countryCode?: string;
  balance: number;
  tokensReceived?: number;
  isPrivate?: boolean;
  isUpgraded: boolean;
  isOnline: boolean;
  status: 'Active' | 'Pending Upgrade';
  profilePic: string;
  avatarUrl?: string;
  liveScanPic?: string;
  album: string[];
  withdrawalRequests: { id: string; amount: number; status: 'Pending' | 'Paid'; date: string }[];
  streamUrl?: string;
  viewersCount?: number;
  isExternalApi?: boolean;
  tags?: string[];
  languages?: string[];
}

interface MaleUser {
  username: string;
  fullName: string;
  password: string;
  gcashNumber: string;
  balanceCredit: number;
  tokens?: number;
  isRegistered: boolean;
  profilePic: string;
  hasVipPass?: boolean;
  vipExpiresAt?: number;
  isObm?: boolean;
  isObmApproved?: boolean;
  lastDeviceName?: string;
  lastAppMode?: 'Android App' | 'Mobile Web' | 'Desktop Web';
  clientIp?: string;
  isAccountDisabled?: boolean;
  lastSeenAt?: number;
  createdAt?: number;
  isOnlineNow?: boolean;
}

interface OnlinePresenceSession {
  sessionId: string;
  username: string;
  fullName: string;
  isRegistered: boolean;
  isObm: boolean;
  deviceName: string;
  appMode: 'Android App' | 'Mobile Web' | 'Desktop Web';
  clientIp?: string;
  lastSeenAt: number;
}

interface AdminOnlineSummary {
  totalOnlineAll: number;
  onlineRegisteredUsers: number;
  onlineObmUsers: number;
  onlineGuestViewers: number;
  activeSessions: OnlinePresenceSession[];
}

const INITIAL_MODELS: ModelAccount[] = [
  {
    id: 'm1',
    stageName: 'Mitz Chesca',
    realName: 'Mitz Chesca',
    password: 'password123',
    gcashNumber: '09171234567',
    age: 22,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 450,
    tokensReceived: 30,
    isPrivate: true,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: MODEL_ONLINE_PROMO_PIC,
    album: [
      '/src/assets/images/thumb_vlog_1_1795853149169.jpg',
      '/src/assets/images/thumb_vlog_3_1795853150336.jpg'
    ],
    withdrawalRequests: [{ id: 'w1', amount: 300, status: 'Paid', date: '2026-11-25' }]
  },
  {
    id: 'm2',
    stageName: 'Dina bay',
    realName: 'Dina bay',
    password: 'password123',
    gcashNumber: '09189876543',
    age: 24,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 150,
    tokensReceived: 54,
    isPrivate: false,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: DINA_BAY_PIC,
    album: [
      '/src/assets/images/thumb_vlog_2_1795853149646.jpg'
    ],
    withdrawalRequests: []
  },
  {
    id: 'm3',
    stageName: 'Lorenza Punzalan',
    realName: 'Lorenza Punzalan',
    password: 'password123',
    gcashNumber: '09195551234',
    age: 21,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 600,
    tokensReceived: 88,
    isPrivate: false,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: LORENZA_PUNZALAN_PIC,
    album: [
      '/src/assets/images/thumb_vlog_4_1795853149943.jpg'
    ],
    withdrawalRequests: []
  },
  {
    id: 'm4',
    stageName: 'JENNA MENDOZA',
    realName: 'JENNA MENDOZA',
    password: 'password123',
    gcashNumber: '09178884455',
    age: 23,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 300,
    tokensReceived: 20,
    isPrivate: true,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: JENNA_MENDOZA_PIC,
    album: [
      '/src/assets/images/thumb_vlog_4_1795853149943.jpg'
    ],
    withdrawalRequests: []
  },
  {
    id: 'm5',
    stageName: 'MIYA MAEDA',
    realName: 'MIYA MAEDA',
    password: 'password123',
    gcashNumber: '09179991122',
    age: 22,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 200,
    tokensReceived: 42,
    isPrivate: true,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: MIYA_MAEDA_PIC,
    album: [
      '/src/assets/images/thumb_vlog_1_1795853149169.jpg'
    ],
    withdrawalRequests: []
  },
  {
    id: 'm6',
    stageName: 'Juanna Mel D. abuyan',
    realName: 'Juanna Mel D. abuyan',
    password: 'password123',
    gcashNumber: '09177773344',
    age: 23,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 250,
    tokensReceived: 65,
    isPrivate: false,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: JUANNA_MEL_ABUYAN_PIC,
    album: [
      '/src/assets/images/thumb_vlog_2_1795853149646.jpg'
    ],
    withdrawalRequests: []
  },
  {
    id: 'm7',
    stageName: 'Chesca Smith',
    realName: 'Chesca Smith',
    password: 'password123',
    gcashNumber: '09176669988',
    age: 22,
    country: 'Philippines',
    countryCode: 'PH',
    tags: ['pinay', 'live'],
    balance: 500,
    tokensReceived: 75,
    isPrivate: false,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: MODEL_ONLINE_PROMO_PIC,
    album: [
      '/src/assets/images/thumb_vlog_1_1795853149169.jpg',
      '/src/assets/images/thumb_vlog_3_1795853150336.jpg'
    ],
    withdrawalRequests: []
  }
];

const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'chesca_video_1',
    title: '🔴 [FREE LIVE] Live Dance & Chat with Chesca Smith • Send Tokens 🪙',
    creator: 'Chesca Smith',
    views: '210K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_3_1795853150336.jpg',
    avatar: MODEL_ONLINE_PROMO_PIC,
    likes: '32.1K',
    isVerified: true,
    isHot: true,
    isLiveModel: true,
    isPrivateModel: false,
    description: 'Chesca Smith is live streaming now for free! Libreng panonood, mag-chat at mag-gift ng tokens (1 Token = ₱5 kay model).'
  },
  {
    id: '1',
    title: '🔒 [PRIVATE LIVE] 1-on-1 VIP Video Call (15M / ₱150 or Private Solo 1H / ₱500) with Mitz Chesca 🔴',
    creator: 'Mitz Chesca',
    views: '342K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Private Models',
    thumbnail: '/src/assets/images/thumb_vlog_1_1795853149169.jpg',
    avatar: MODEL_ONLINE_PROMO_PIC,
    likes: '45.2K',
    isVerified: true,
    isHot: true,
    isLiveModel: true,
    isPrivateModel: true,
    description: 'Mitz Chesca is a Private Model. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500 to unlock and watch clear live HD video call.'
  },
  {
    id: '2',
    title: '🔴 [FREE LIVE] Hangout & Live Chat with Dina bay • Send Tokens 🪙',
    creator: 'Dina bay',
    views: '189K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_2_1795853149646.jpg',
    avatar: DINA_BAY_PIC,
    likes: '28.9K',
    isVerified: true,
    isLiveModel: true,
    isPrivateModel: false,
    description: 'Connect live with Dina bay for FREE! Libreng panonood, mag-chat at mag-gift ng tokens (1 Token = ₱5 kay model).'
  },
  {
    id: '3',
    title: '🔴 [FREE LIVE] Neon Nightclub Vibes & Live Dance with Lorenza Punzalan 💃 • Send Tokens 🪙',
    creator: 'Lorenza Punzalan',
    views: '512K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_3_1795853150336.jpg',
    avatar: LORENZA_PUNZALAN_PIC,
    likes: '89.4K',
    isVerified: true,
    isLiveModel: true,
    isPrivateModel: false,
    description: 'High energy dance routine and backstage live access with Lorenza Punzalan. Free live streaming for all users!'
  },
  {
    id: '4',
    title: '🔒 [PRIVATE LIVE] Exclusive 1-on-1 VIP Video Chat with JENNA MENDOZA 🔴',
    creator: 'JENNA MENDOZA',
    views: '275K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Private Models',
    thumbnail: '/src/assets/images/thumb_vlog_4_1795853149943.jpg',
    avatar: JENNA_MENDOZA_PIC,
    likes: '61.5K',
    isVerified: true,
    isLiveModel: true,
    isPrivateModel: true,
    description: 'JENNA MENDOZA is a Private Model. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500 to unlock live stream.'
  },
  {
    id: '5',
    title: '🔒 [PRIVATE LIVE] VIP Live Room & Private Video Call with MIYA MAEDA 🔴',
    creator: 'MIYA MAEDA',
    views: '310K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Private Models',
    thumbnail: '/src/assets/images/thumb_vlog_1_1795853149169.jpg',
    avatar: MIYA_MAEDA_PIC,
    likes: '74.2K',
    isVerified: true,
    isLiveModel: true,
    isPrivateModel: true,
    description: 'MIYA MAEDA is a Private Model. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500 to unlock live video call.'
  },
  {
    id: '6',
    title: '🔴 [FREE LIVE] Live Chika & Chill Evening with Juanna Mel D. abuyan 🔥 • Send Tokens 🪙',
    creator: 'Juanna Mel D. abuyan',
    views: '298K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_2_1795853149646.jpg',
    avatar: JUANNA_MEL_ABUYAN_PIC,
    likes: '68.1K',
    isVerified: true,
    isLiveModel: true,
    isPrivateModel: false,
    description: 'Juanna Mel D. abuyan is online & broadcasting live for FREE! Send tokens to show support.'
  }
];

const CATEGORIES = [
  'All',
  '🔴 Live Model',
  '🔒 Private Model',
  '🍒 Teen (18+)',
  '💑 Couple'
];

const isPinayModel = (
  m: Pick<ModelAccount, 'countryCode' | 'country' | 'stageName' | 'realName' | 'tags' | 'languages'>
): boolean => {
  const cc = (m.countryCode || '').trim().toUpperCase();
  if (cc === 'PH') return true;
  const text = `${m.country || ''} ${m.stageName || ''} ${m.realName || ''}`.toLowerCase();
  if (/\b(philippines|pinay|filipina|filipino|pilipina|manila|cebu|davao|pinoy)\b/i.test(text)) return true;
  if ((m.tags || []).some((t) => /pinay|filipina/i.test(t))) return true;
  if ((m.languages || []).some((l) => /^(tl|fil)$/i.test(l))) return true;
  return false;
};

const isTeenModel = (m: Pick<ModelAccount, 'tags' | 'stageName' | 'realName' | 'age'>): boolean => {
  if ((m.tags || []).some((t) => /teen/i.test(t))) return true;
  if (/teen/i.test(`${m.stageName || ''} ${m.realName || ''}`)) return true;
  return typeof m.age === 'number' && m.age >= 18 && m.age <= 19;
};

const isCoupleModel = (m: Pick<ModelAccount, 'tags' | 'stageName' | 'realName'>): boolean => {
  if ((m.tags || []).some((t) => /couple/i.test(t))) return true;
  if (/\bcouples?\b/i.test(`${m.stageName || ''} ${m.realName || ''}`)) return true;
  return false;
};

const compareModelsPinayOnlineFirst = (a: ModelAccount, b: ModelAccount): number => {
  const pinayDiff = Number(isPinayModel(b)) - Number(isPinayModel(a));
  if (pinayDiff !== 0) return pinayDiff;
  const onlineDiff = Number(Boolean(b.isOnline)) - Number(Boolean(a.isOnline));
  if (onlineDiff !== 0) return onlineDiff;
  const localDiff = Number(!a.isExternalApi) - Number(!b.isExternalApi);
  if (localDiff !== 0) return localDiff;
  return (b.viewersCount || 0) - (a.viewersCount || 0);
};

const ONE_DAY_VIP_MS = 24 * 60 * 60 * 1000;

const isRestrictedAdminUsername = (rawUsername?: string | null): boolean => {
  const norm = (rawUsername || '').trim().replace(/^@/, '').toLowerCase();
  if (!norm) return false;
  return norm === 'obm.nhess' || /obm\.?nhess/i.test(norm) || /obm/i.test(norm);
};

export default function App() {
  const [isAgeVerified, setIsAgeVerified] = useState<boolean>(() => {
    try {
      return localStorage.getItem('chikas_age_verified') === 'true' || localStorage.getItem('chikas_admin_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const [vipExpiresAt, setVipExpiresAt] = useState<number | null>(() => {
    try {
      const isModelSession = Boolean(localStorage.getItem('chikas_logged_in_model_id'));
      if (isModelSession) return null;
      const rawExp = localStorage.getItem('chikas_vip_expires_at');
      if (rawExp) {
        const parsed = parseInt(rawExp, 10);
        if (Number.isFinite(parsed) && parsed > Date.now()) {
          return parsed;
        }
      }
    } catch {}
    return null;
  });
  const [hasAvailVideoCall, setHasAvailVideoCall] = useState<boolean>(() => {
    try {
      const isModelSession = Boolean(localStorage.getItem('chikas_logged_in_model_id'));
      if (isModelSession) return false;
      const savedUserRaw = localStorage.getItem('chikas_active_male_user');
      if (savedUserRaw) {
        const savedUser = JSON.parse(savedUserRaw) as Partial<MaleUser>;
        const savedIsObm = Boolean(savedUser?.isObm || /obm/i.test(savedUser?.username || ''));
        if (savedIsObm) {
          const explicitlyApproved =
            savedUser?.isObmApproved === true &&
            savedUser?.hasVipPass === true &&
            !savedUser?.isAccountDisabled;
          if (!explicitlyApproved) {
            localStorage.removeItem('chikas_vip_unlocked');
            return false;
          }
          return true;
        }
      }
      const unlocked = localStorage.getItem('chikas_vip_unlocked') === 'true';
      if (!unlocked) return false;
      const rawExp = localStorage.getItem('chikas_vip_expires_at');
      if (rawExp) {
        const parsed = parseInt(rawExp, 10);
        if (Number.isFinite(parsed) && parsed <= Date.now()) {
          localStorage.removeItem('chikas_vip_unlocked');
          localStorage.removeItem('chikas_vip_expires_at');
          return false;
        }
      }
      return true;
    } catch {
      return false;
    }
  });
  const [isPreviewLockedModalOpen, setIsPreviewLockedModalOpen] = useState(false);
  const [lockedTargetModel, setLockedTargetModel] = useState<ModelAccount | null>(null);
  
  // Male User Account State & Registered Users List (Persisted in localStorage)
  const [maleUser, setMaleUser] = useState<MaleUser>(() => {
    try {
      const saved = localStorage.getItem('chikas_active_male_user');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      username: '',
      fullName: '',
      password: '',
      gcashNumber: '',
      balanceCredit: 0,
      tokens: 0,
      isRegistered: false,
      profilePic: ''
    };
  });
  const [registeredUsers, setRegisteredUsers] = useState<MaleUser[]>(() => {
    let list: MaleUser[] = [];
    try {
      const saved = localStorage.getItem('chikas_registered_users');
      if (saved) list = JSON.parse(saved);
    } catch {}
    try {
      const activeSaved = localStorage.getItem('chikas_active_male_user');
      if (activeSaved) {
        const activeUser: MaleUser = JSON.parse(activeSaved);
        if (activeUser?.isRegistered && activeUser?.username?.trim()) {
          const norm = activeUser.username.trim().replace(/^@/, '').toLowerCase();
          if (!list.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === norm)) {
            list = [activeUser, ...list];
          }
        }
      }
    } catch {}
    return list;
  });
  const [loggedInModelId, setLoggedInModelId] = useState<string | null>(() => {
    try {
      return localStorage.getItem('chikas_logged_in_model_id') || null;
    } catch {
      return null;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  
  // Modals
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isGcashSyncModalOpen, setIsGcashSyncModalOpen] = useState(false);
  const [isVideoCallModalOpen, setIsVideoCallModalOpen] = useState(false);
  const [isUserRegisterModalOpen, setIsUserRegisterModalOpen] = useState(false);
  const [isModelRegisterModalOpen, setIsModelRegisterModalOpen] = useState(false);
  const [isModelDashboardOpen, setIsModelDashboardOpen] = useState(false);
  const [profileModalModel, setProfileModalModel] = useState<ModelAccount | null>(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState<string | null>(null);
  const [isBuyTokensModalOpen, setIsBuyTokensModalOpen] = useState(false);
  const [isGiftDrawerOpen, setIsGiftDrawerOpen] = useState(false);
  const [privatePlayerSize, setPrivatePlayerSize] = useState<'small' | 'medium' | 'full'>('medium');
  const [privatePlayerFit, setPrivatePlayerFit] = useState<'contain' | 'cover'>('contain');
  const [latestGiftEvent, setLatestGiftEvent] = useState<{ id: string; text: string; senderName: string } | null>(null);
  const [selectedTokenPackage, setSelectedTokenPackage] = useState<number>(10);
  const [customTokenAmount, setCustomTokenAmount] = useState<string>('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<'user' | 'model'>('user');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [toastNotice, setToastNotice] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [gcashTopUpAmount, setGcashTopUpAmount] = useState('150');
  const [gcashPayError, setGcashPayError] = useState('');
  const [pendingGcashPayments, setPendingGcashPayments] = useState<PendingGcashPayment[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_pending_gcash_payments');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const processedNotifIdsRef = useRef<Set<string>>(new Set());

  // Call duration option: 15 mins (₱150) or Private Solo 1 Hour (₱500)
  const [callPackage, setCallPackage] = useState<'15min' | '1hour'>('15min');
  
  // Admin & Secret Logo Click Counter (5 clicks)
  const [logoClicks, setLogoClicks] = useState(0);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      const savedUser = localStorage.getItem('chikas_active_male_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser) as Partial<MaleUser>;
        if (parsed?.isRegistered && isRestrictedAdminUsername(parsed.username)) {
          localStorage.removeItem('chikas_admin_logged_in');
          return false;
        }
      }
      return localStorage.getItem('chikas_admin_logged_in') === 'true';
    } catch {
      return false;
    }
  });
  const isAdminBlockedUser = Boolean(maleUser.isRegistered && isRestrictedAdminUsername(maleUser.username));
  const isObmAccount = Boolean(maleUser.isObm || /obm/i.test(maleUser.username || ''));
  const isObmApproved = Boolean(
    !isObmAccount ||
    (
      maleUser.isObmApproved === true &&
      maleUser.hasVipPass === true &&
      !maleUser.isAccountDisabled
    )
  );
  const isObmPendingApproval = Boolean(maleUser.isRegistered && isObmAccount && !isObmApproved);
  const isObmFreeUser = Boolean(maleUser.isRegistered && isObmAccount && isObmApproved && !maleUser.isAccountDisabled);
  const hasFullFreeWatchAccess = isObmAccount ? isObmFreeUser : Boolean(maleUser.isRegistered && hasAvailVideoCall);
  const [obmModelsOnline, setObmModelsOnline] = useState<boolean>(() => {
    try {
      return localStorage.getItem('chikas_obm_models_online') !== 'false';
    } catch {
      return true;
    }
  });
  const isAccountDisabled = Boolean(maleUser.isAccountDisabled);
  const isObmOfflineMode = Boolean(
    !isAdminLoggedIn &&
    !loggedInModelId &&
    (
      isAccountDisabled ||
      isObmPendingApproval ||
      !obmModelsOnline
    )
  );
  const [isTogglingObmSwitch, setIsTogglingObmSwitch] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [isChikasLogoMenuOpen, setIsChikasLogoMenuOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState<AdminTab>('notifications');
  const [adminUserFilterTab, setAdminUserFilterTab] = useState<'all' | 'obm' | 'normal'>('all');
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('chikas_site_theme_id');
      if (saved && SITE_DESIGN_THEMES.some((t) => t.id === saved)) {
        return saved;
      }
      return SITE_DESIGN_THEMES[0].id;
    } catch {
      return SITE_DESIGN_THEMES[0].id;
    }
  });
  const [layoutOverride, setLayoutOverride] = useState<ThemeLayoutVariant | null>(() => {
    try {
      const saved = localStorage.getItem('chikas_site_layout_override');
      if (saved && saved in LAYOUT_VARIANT_LABELS) {
        return saved as ThemeLayoutVariant;
      }
      return null;
    } catch {
      return null;
    }
  });
  const [isLayoutBarOpen, setIsLayoutBarOpen] = useState(false);
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [adminModelSearch, setAdminModelSearch] = useState('');
  const [adminLiveSearch, setAdminLiveSearch] = useState('');
  const [adminLiveFilter, setAdminLiveFilter] = useState<'ALL' | 'LIVE' | 'PRIVATE' | 'PINAY'>('ALL');
  const [adminWatchModel, setAdminWatchModel] = useState<ModelAccount | null>(null);
  const [adminWatchFit, setAdminWatchFit] = useState<'contain' | 'cover'>('contain');
  const [adminVisibleLiveCount, setAdminVisibleLiveCount] = useState(60);
  const [adminPreviewImage, setAdminPreviewImage] = useState<{ src: string; title: string } | null>(null);
  const lowEndHardware = useMemo(() => isLowEndDevice(), []);
  const clientSessionIdRef = useRef<string>(getOrCreateClientSessionId());
  const [adminServerUsers, setAdminServerUsers] = useState<MaleUser[]>([]);
  const adminStatusLockRef = useRef<
    Map<string, { isAccountDisabled: boolean; isObmApproved?: boolean; expiresAt: number }>
  >(new Map());
  const [adminOnlineSummary, setAdminOnlineSummary] = useState<AdminOnlineSummary>({
    totalOnlineAll: 0,
    onlineRegisteredUsers: 0,
    onlineObmUsers: 0,
    onlineGuestViewers: 0,
    activeSessions: [],
  });
  const [isLoadingAdminUsers, setIsLoadingAdminUsers] = useState(false);

  // Admin Notifications Feed (Model Registration Live Scan, Model Withdrawals, Cash-In, Promoters)
  const [adminNotifications, setAdminNotifications] = useState<AdminNotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_admin_notifications');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });


  // Deleted Model IDs State (Persisted in localStorage so deleted built-in models stay deleted)
  const [deletedModelIds, setDeletedModelIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_deleted_model_ids');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  });

  // Models State (Persisted in localStorage)
  const [modelsList, setModelsList] = useState<ModelAccount[]>(() => {
    let deletedSet = new Set<string>();
    try {
      const savedDeleted = localStorage.getItem('chikas_deleted_model_ids');
      if (savedDeleted) {
        const parsedDeleted = JSON.parse(savedDeleted);
        if (Array.isArray(parsedDeleted)) {
          deletedSet = new Set(parsedDeleted);
        }
      }
    } catch {}

    try {
      const saved = localStorage.getItem('chikas_models_list');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const normalizeSavedModel = (m: ModelAccount): ModelAccount => ({
            ...m,
            country: m.country || 'Philippines',
            countryCode: m.countryCode || 'PH',
            tags: Array.isArray(m.tags) && m.tags.length > 0 ? m.tags : ['pinay', 'live'],
            profilePic: m.profilePic || m.liveScanPic || MODEL_ONLINE_PROMO_PIC
          });
          const migrated = parsed
            .filter((m: ModelAccount) => !deletedSet.has(m.id) && !deletedSet.has(m.stageName))
            .map(normalizeSavedModel)
            .map((m: ModelAccount) => ({
              ...m,
              isOnline: typeof m.isOnline === 'boolean' ? m.isOnline : true,
              profilePic: m.profilePic || m.liveScanPic || MODEL_ONLINE_PROMO_PIC
            }));
          for (const defaultModel of INITIAL_MODELS) {
            if (deletedSet.has(defaultModel.id) || deletedSet.has(defaultModel.stageName)) continue;
            if (!migrated.some((m: ModelAccount) => m.id === defaultModel.id || m.stageName.toLowerCase() === defaultModel.stageName.toLowerCase())) {
              migrated.push(defaultModel);
            }
          }
          return migrated.filter(m => !deletedSet.has(m.id) && !deletedSet.has(m.stageName));
        }
      }
    } catch {}
    return INITIAL_MODELS.filter(m => !deletedSet.has(m.id) && !deletedSet.has(m.stageName));
  });
  const [selectedModel, setSelectedModel] = useState<ModelAccount>(() => modelsList[0] || INITIAL_MODELS[0]);

  // Simulated Live Models Count (starts at 1,000, rises every minute up to 4,000)
  const [simulatedLiveCount, setSimulatedLiveCount] = useState<number>(1000);

  // External Live Models API & Dicts Config (https://go.whitetrafsa.com/api/models & /api/dicts)
  const [externalApiConfig, setExternalApiConfig] = useState<{
    userId: string;
    gender: string;
    modelsCountry: string;
    tag: string;
    profileEthnicity: string;
    sortBy: string;
    limit: number;
    extraParams: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('chikas_whitetrafsa_config');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          userId: typeof parsed.userId === 'string' ? parsed.userId : '',
          gender: typeof parsed.gender === 'string' ? parsed.gender : 'female',
          modelsCountry: typeof parsed.modelsCountry === 'string' ? parsed.modelsCountry : '',
          tag: typeof parsed.tag === 'string' ? parsed.tag : '',
          profileEthnicity: typeof parsed.profileEthnicity === 'string' ? parsed.profileEthnicity : '',
          sortBy: typeof parsed.sortBy === 'string' ? parsed.sortBy : '',
          limit: typeof parsed.limit === 'number' && parsed.limit >= 1 ? Math.min(400, parsed.limit) : 400,
          extraParams: typeof parsed.extraParams === 'string' ? parsed.extraParams : ''
        };
      }
    } catch {}
    return {
      userId: '',
      gender: 'female',
      modelsCountry: '',
      tag: '',
      profileEthnicity: '',
      sortBy: '',
      limit: 400,
      extraParams: ''
    };
  });
  const [externalDicts, setExternalDicts] = useState<{
    country: string[];
    language: string[];
    tag: string[];
    sortBy: string[];
    gender: string[];
    profileEthnicity: string[];
    profileBodyType: string[];
    profileHairColor: string[];
  }>({
    country: ['ph', 'jp', 'kr', 'th', 'vn', 'id', 'us', 'co', 'ro', 'ru', 'ua', 'br', 'es', 'gb'],
    language: ['en', 'ja', 'ko', 'th', 'vi', 'es'],
    tag: ['girls/pinay', 'girls/japanese', 'girls/korean', 'girls/thai', 'girls/asian', 'girls/hd', 'girls/latina'],
    sortBy: ['viewersCount', 'favoritedCount', 'ratingTrending'],
    gender: ['female', 'maleFemale', 'male', 'trans', 'couple'],
    profileEthnicity: ['ethnicityAsian', 'ethnicityLatino', 'ethnicityEbony', 'ethnicityWhite', 'ethnicityMixed', 'ethnicityIndian'],
    profileBodyType: ['bodyTypeThin', 'bodyTypeAverage', 'bodyTypeAthletic', 'bodyTypeCurvy'],
    profileHairColor: ['hairColorBlack', 'hairColorBlonde', 'hairColorRed']
  });
  const cachedBootstrapModels = useMemo(() => {
    try {
      const cached = safeReadJson<{ savedAt?: number; total?: number; models?: ModelAccount[] } | null>(
        'chikas_ext_models_cache_v1',
        null,
        'session'
      );
      if (
        cached &&
        typeof cached.savedAt === 'number' &&
        Date.now() - cached.savedAt < 2 * 60 * 1000 &&
        Array.isArray(cached.models) &&
        cached.models.length > 0
      ) {
        return cached;
      }
    } catch {}
    return null;
  }, []);

  const [externalModelsList, setExternalModelsList] = useState<ModelAccount[]>(
    () => cachedBootstrapModels?.models || []
  );
  const [externalModelsTotal, setExternalModelsTotal] = useState<number>(
    () => cachedBootstrapModels?.total || 0
  );
  const [externalGlobalLiveTotal, setExternalGlobalLiveTotal] = useState<number>(
    () => cachedBootstrapModels?.total || 0
  );
  const [externalModelsOffset, setExternalModelsOffset] = useState<number>(0);
  const [externalUserIdConfigured, setExternalUserIdConfigured] = useState<boolean>(false);
  const [isLoadingExternalModels, setIsLoadingExternalModels] = useState<boolean>(false);
  const [isSyncingAllModels, setIsSyncingAllModels] = useState<boolean>(false);
  const [syncAllProgress, setSyncAllProgress] = useState<{ synced: number; total: number } | null>(null);
  const syncSessionIdRef = useRef<number>(0);
  const syncAbortControllerRef = useRef<AbortController | null>(null);
  const beginNewSyncSession = () => {
    const mySessionId = ++syncSessionIdRef.current;
    if (syncAbortControllerRef.current) {
      try {
        syncAbortControllerRef.current.abort();
      } catch {}
    }
    const controller = new AbortController();
    syncAbortControllerRef.current = controller;
    return { mySessionId, signal: controller.signal };
  };
  const [visibleLiveCount, setVisibleLiveCount] = useState<number>(() => (isLowEndDevice() ? 20 : 36));
  const [visibleFeaturedCount, setVisibleFeaturedCount] = useState<number>(() => (isLowEndDevice() ? 12 : 20));
  const isUserScrollingRef = useRef<boolean>(false);
  const scrollSettleTimerRef = useRef<number | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      isUserScrollingRef.current = true;
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
      scrollSettleTimerRef.current = window.setTimeout(() => {
        isUserScrollingRef.current = false;
      }, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollSettleTimerRef.current !== null) {
        window.clearTimeout(scrollSettleTimerRef.current);
      }
    };
  }, []);
  const [uploadedAppFile, setUploadedAppFile] = useState<{ name: string; url: string; size: string; uploadedAt: string } | null>({
    name: 'chikasph.apk',
    url: 'https://raw.githubusercontent.com/binago/Chikass.ph/bc7f05f240ea0ad328a842e5ac67603e3609bc49/chikasph-v1.0.0-1%20(1).apk',
    size: 'Official Direct APK',
    uploadedAt: 'Active Verified Build',
  });
  const [isUploadingAppFile, setIsUploadingAppFile] = useState<boolean>(false);
  const [uploadAppFileProgress, setUploadAppFileProgress] = useState<{ percent: number; statusText: string } | null>(null);
  const [customDirectAppUrl, setCustomDirectAppUrl] = useState<string>('https://raw.githubusercontent.com/binago/Chikass.ph/bc7f05f240ea0ad328a842e5ac67603e3609bc49/chikasph-v1.0.0-1%20(1).apk');
  const [customDirectAppName, setCustomDirectAppName] = useState<string>('chikasph.apk');
  const loadMoreSentinelRef = useRef<HTMLDivElement | null>(null);
  const [externalModelsError, setExternalModelsError] = useState<string>('');
  const [activeSmartSearchLabel, setActiveSmartSearchLabel] = useState<string>('');
  const [isSearchSuggestionsOpen, setIsSearchSuggestionsOpen] = useState<boolean>(false);

  const countryDisplayNames = useRef<Intl.DisplayNames | null>(null);
  if (!countryDisplayNames.current && typeof Intl !== 'undefined' && 'DisplayNames' in Intl) {
    try {
      countryDisplayNames.current = new Intl.DisplayNames(['en'], { type: 'region' });
    } catch {}
  }

  const getCountryFlag = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(clean)) return '🌍';
    return String.fromCodePoint(...[...clean].map(c => 127397 + c.charCodeAt(0)));
  };

  const formatCountryLabel = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (!clean) return 'All Countries';
    const flag = getCountryFlag(clean);
    let name = clean;
    try {
      name = countryDisplayNames.current?.of(clean) || clean;
    } catch {}
    return `${flag} ${name} (${clean})`;
  };

  const formatDictTokenLabel = (raw: string, prefixToStrip: string) => {
    const stripped = raw.startsWith(prefixToStrip) ? raw.slice(prefixToStrip.length) : raw;
    return stripped.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
  };

  const useDirectExternalApiRef = useRef<boolean>(false);

  const sanitizeClientHttpsUrl = (raw: unknown): string => {
    if (typeof raw !== 'string' || !raw.trim()) return '';
    try {
      const parsed = new URL(raw.trim());
      if (parsed.protocol === 'https:') return parsed.toString();
    } catch {}
    return '';
  };

  const normalizeUpstreamModelsResponse = (
    rawData: Record<string, unknown>,
    countryParam: string,
    queryTagParam = ''
  ) => {
    const rawModels = Array.isArray(rawData?.models) ? (rawData.models as Array<Record<string, unknown>>) : [];
    const normalizedAll = rawModels
      .map((item) => {
        const idStr = String(item.id ?? '').replace(/[^a-zA-Z0-9_-]/g, '');
        const username = typeof item.username === 'string' ? item.username.trim().slice(0, 64) : '';
        if (!idStr || !username) return null;

        const status = typeof item.status === 'string' ? item.status.toLowerCase() : 'public';
        const isPrivate = status !== 'public';
        const avatarUrl = sanitizeClientHttpsUrl(item.avatarUrl);
        const snapshotUrl =
          sanitizeClientHttpsUrl(item.previewUrlThumbBig) ||
          sanitizeClientHttpsUrl(item.snapshotUrl) ||
          sanitizeClientHttpsUrl(item.previewUrl) ||
          avatarUrl;

        const streamObj = (item.stream && typeof item.stream === 'object' ? item.stream : {}) as Record<string, unknown>;
        const streamUrls = (streamObj.urls && typeof streamObj.urls === 'object' ? streamObj.urls : {}) as Record<string, unknown>;
        const streamUrl =
          sanitizeClientHttpsUrl(streamObj.url) ||
          sanitizeClientHttpsUrl(streamUrls['480p']) ||
          sanitizeClientHttpsUrl(streamUrls.original) ||
          sanitizeClientHttpsUrl(streamUrls['240p']);

        const countryCode =
          typeof item.modelsCountry === 'string' ? item.modelsCountry.trim().toUpperCase().slice(0, 4) : 'INTL';
        const viewersCount = Number.isFinite(Number(item.viewersCount)) ? Number(item.viewersCount) : 0;
        const languages = Array.isArray(item.languages)
          ? item.languages.filter((l): l is string => typeof l === 'string').slice(0, 5)
          : [];
        const baseTags = Array.isArray(item.tags)
          ? item.tags.filter((t): t is string => typeof t === 'string')
          : [];
        const inferredTags = new Set<string>(baseTags);
        if (queryTagParam) {
          inferredTags.add(queryTagParam);
          const slug = queryTagParam.includes('/') ? queryTagParam.split('/').pop() || '' : queryTagParam;
          if (slug) inferredTags.add(slug);
          if (/teen/i.test(queryTagParam)) {
            inferredTags.add('teen');
            inferredTags.add('teens');
          }
          if (/pinay|filipina/i.test(queryTagParam)) {
            inferredTags.add('pinay');
          }
        }
        if (countryCode.toLowerCase() === 'ph') {
          inferredTags.add('pinay');
        }
        const tags = Array.from(inferredTags).slice(0, 12);

        return {
          id: `ext_${idStr}`,
          username,
          avatarUrl,
          snapshotUrl,
          streamUrl,
          countryCode,
          status,
          isOnline: status !== 'offline',
          isPrivate,
          viewersCount,
          tags,
          languages,
        };
      })
      .filter((m): m is NonNullable<typeof m> => m !== null);

    const normalizedModels =
      countryParam && countryParam !== 'all'
        ? normalizedAll.filter((m) => m.countryCode.toLowerCase() === countryParam.toLowerCase())
        : normalizedAll;

    const upstreamTotal = Number(rawData?.total) || normalizedModels.length;
    const isCountryFiltered =
      Boolean(countryParam && countryParam !== 'all') &&
      normalizedModels.length < normalizedAll.length;

    return {
      count: normalizedModels.length,
      rawCount: rawModels.length,
      total: isCountryFiltered ? normalizedModels.length : upstreamTotal,
      globalTotal: upstreamTotal,
      userIdConfigured: false,
      models: normalizedModels,
    };
  };

  const fetchModelsBatchWithFallback = async (
    queryString: string,
    countryParam: string,
    signal?: AbortSignal
  ) => {
    const queryTagParam = new URLSearchParams(queryString).get('tag') || '';
    const { isSlow, isOffline } = getNetworkQuality();
    if (isOffline) {
      return {
        ok: false,
        data: {
          error: 'Offline mode active. Showing cached models cleanly without hanging.',
          models: [],
          total: 0,
        },
      };
    }
    const timeoutMs = isSlow ? 6500 : 9000;

    const parseJsonSafe = async (resp: Response) => {
      try {
        const rawText = await resp.text();
        const trimmed = rawText.trim();
        if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return null;
        return JSON.parse(trimmed);
      } catch {
        return null;
      }
    };

    let proxyStatusInfo = '';
    if (!useDirectExternalApiRef.current) {
      try {
        const proxyResp = await fetchWithTimeout(
          `/api/external-models?${queryString}`,
          { headers: { Accept: 'application/json' } },
          timeoutMs,
          signal
        );
        const proxyJson = await parseJsonSafe(proxyResp);
        if (proxyResp.ok && proxyJson && Array.isArray(proxyJson.models)) {
          return { ok: true, data: proxyJson };
        }
        proxyStatusInfo = `proxy:${proxyResp.status}`;
        // Permanently bypass proxy only when host serves HTML (static deploy) or 404
        const ctype = (proxyResp.headers.get('content-type') || '').toLowerCase();
        if (proxyResp.status === 404 || ctype.includes('text/html')) {
          useDirectExternalApiRef.current = true;
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError' && signal?.aborted) {
          throw err;
        }
        proxyStatusInfo = 'proxy:timeout';
      }
    }

    try {
      const directResp = await fetchWithTimeout(
        `https://go.whitetrafsa.com/api/models?${queryString}`,
        { headers: { Accept: 'application/json' } },
        timeoutMs,
        signal
      );
      const directJson = await parseJsonSafe(directResp);
      if (!directResp.ok || !directJson || typeof directJson !== 'object') {
        return {
          ok: false,
          data: {
            error: `Live models API unavailable (${proxyStatusInfo || 'direct'}:${directResp.status}).`,
            models: [],
            total: 0,
          },
        };
      }

      return {
        ok: true,
        data: normalizeUpstreamModelsResponse(directJson as Record<string, unknown>, countryParam, queryTagParam),
      };
    } catch {
      return {
        ok: false,
        data: {
          error: `Mahina o walang internet connection (${proxyStatusInfo || 'network'}).`,
          models: [],
          total: 0,
        },
      };
    }
  };

  const fetchExternalDicts = async () => {
    const { isOffline, isSlow } = getNetworkQuality();
    if (isOffline) return;

    const applyDictsData = (data: Record<string, unknown>) => {
      startTransition(() => {
        setExternalDicts(prev => ({
          country: Array.isArray(data.country) && data.country.length > 0 ? (data.country as string[]) : prev.country,
          language: Array.isArray(data.language) && data.language.length > 0 ? (data.language as string[]) : prev.language,
          tag: Array.isArray(data.tag) && data.tag.length > 0 ? (data.tag as string[]) : prev.tag,
          sortBy: Array.isArray(data.sortBy) && data.sortBy.length > 0 ? (data.sortBy as string[]) : prev.sortBy,
          gender: Array.isArray(data.gender) && data.gender.length > 0 ? (data.gender as string[]) : prev.gender,
          profileEthnicity: Array.isArray(data.profileEthnicity) && data.profileEthnicity.length > 0 ? (data.profileEthnicity as string[]) : prev.profileEthnicity,
          profileBodyType: Array.isArray(data.profileBodyType) && data.profileBodyType.length > 0 ? (data.profileBodyType as string[]) : prev.profileBodyType,
          profileHairColor: Array.isArray(data.profileHairColor) && data.profileHairColor.length > 0 ? (data.profileHairColor as string[]) : prev.profileHairColor
        }));
      });
    };

    try {
      const res = await fetchWithTimeout('/api/external-dicts', { headers: { Accept: 'application/json' } }, isSlow ? 5500 : 7500);
      const text = await res.text();
      if (res.ok && text.trim().startsWith('{')) {
        applyDictsData(JSON.parse(text));
        return;
      }
    } catch {}

    try {
      const directRes = await fetchWithTimeout(
        'https://go.whitetrafsa.com/api/dicts',
        { headers: { Accept: 'application/json' } },
        isSlow ? 5500 : 7500
      );
      const text = await directRes.text();
      if (directRes.ok && text.trim().startsWith('{')) {
        applyDictsData(JSON.parse(text));
      }
    } catch {}
  };

  const mapApiModelItem = (
    item: {
      id: string;
      username: string;
      avatarUrl?: string;
      snapshotUrl?: string;
      streamUrl?: string;
      countryCode?: string;
      status?: string;
      isOnline?: boolean;
      isPrivate?: boolean;
      viewersCount?: number;
      tags?: string[];
      languages?: string[];
      gender?: string;
    },
    extraTags?: string[]
  ): ModelAccount => {
    const isPriv = Boolean(item.isPrivate || (item.status && item.status !== 'public'));
    const isLiveOnline =
      item.isOnline !== undefined
        ? Boolean(item.isOnline)
        : (item.status ? item.status.toLowerCase() !== 'offline' : true);
    const mergedTags = Array.from(
      new Set([
        ...(Array.isArray(item.tags) ? item.tags : []),
        ...(Array.isArray(extraTags) ? extraTags : []),
      ])
    );
    const cc = (item.countryCode || '').toUpperCase();
    if (cc === 'PH' && !mergedTags.includes('pinay')) {
      mergedTags.push('pinay');
    }
    if ((item.gender || '').toLowerCase().includes('couple')) {
      if (!mergedTags.includes('couple')) mergedTags.push('couple');
      if (!mergedTags.includes('couples')) mergedTags.push('couples');
    }
    return {
      id: item.id,
      stageName: item.username,
      realName: item.username,
      password: '',
      gcashNumber: '',
      age: 21,
      country: cc === 'PH' ? 'Philippines' : cc || 'LIVE',
      countryCode: item.countryCode || '',
      balance: 0,
      tokensReceived: 0,
      isPrivate: isPriv,
      isUpgraded: true,
      isOnline: isLiveOnline,
      status: 'Active',
      profilePic: item.snapshotUrl || item.avatarUrl || '',
      avatarUrl: item.avatarUrl || item.snapshotUrl || '',
      album: [],
      withdrawalRequests: [],
      streamUrl: item.streamUrl || '',
      viewersCount: typeof item.viewersCount === 'number' ? item.viewersCount : 0,
      isExternalApi: true,
      tags: mergedTags,
      languages: Array.isArray(item.languages) ? item.languages : []
    };
  };

  const upsertModelIntoMap = (seenMap: Map<string, ModelAccount>, incoming: ModelAccount): boolean => {
    const existing = seenMap.get(incoming.id);
    if (!existing) {
      seenMap.set(incoming.id, incoming);
      return true;
    }
    const mergedTags = Array.from(new Set([...(existing.tags || []), ...(incoming.tags || [])]));
    const resolvedCc =
      existing.countryCode?.toUpperCase() === 'PH' || incoming.countryCode?.toUpperCase() === 'PH'
        ? 'PH'
        : existing.countryCode || incoming.countryCode;
    seenMap.set(incoming.id, {
      ...existing,
      countryCode: resolvedCc,
      country: resolvedCc === 'PH' ? 'Philippines' : existing.country || incoming.country,
      isOnline: existing.isOnline || incoming.isOnline,
      viewersCount: Math.max(existing.viewersCount || 0, incoming.viewersCount || 0),
      tags: mergedTags,
    });
    return false;
  };

  const fetchExternalLiveModels = async (
    override?: Partial<typeof externalApiConfig>,
    options?: { append?: boolean; offsetOverride?: number; mergeCountryAndTag?: boolean }
  ) => {
    const { mySessionId, signal } = beginNewSyncSession();
    setIsSyncingAllModels(false);
    setSyncAllProgress(null);

    const cfg = { ...externalApiConfig, ...override };
    const nextOffset = options?.offsetOverride ?? 0;
    const isAppend = Boolean(options?.append);
    if (!isAppend) setVisibleLiveCount(lowEndHardware ? 24 : 48);

    setIsLoadingExternalModels(true);
    setExternalModelsError('');
    try {
      const buildParams = (countryVal: string, tagVal: string, customLimit?: number) => {
        const qs = new URLSearchParams();
        const lim = customLimit ?? (tagVal && !countryVal ? 400 : Math.min(400, Math.max(1, Number(cfg.limit) || 400)));
        qs.set('limit', String(lim));
        if (nextOffset > 0) qs.set('offset', String(nextOffset));
        if (cfg.gender && cfg.gender !== 'all') qs.set('gender', cfg.gender.trim());
        if (countryVal.trim()) qs.set('modelsCountry', countryVal.trim().toLowerCase());
        if (tagVal.trim()) qs.set('tag', tagVal.trim());
        if (cfg.profileEthnicity.trim()) qs.set('profileEthnicity', cfg.profileEthnicity.trim());
        if (cfg.sortBy.trim()) qs.set('sortBy', cfg.sortBy.trim());
        if (cfg.userId.trim()) qs.set('userId', cfg.userId.trim());

        if (cfg.extraParams.trim()) {
          const extra = new URLSearchParams(cfg.extraParams.trim().replace(/^\?/, ''));
          extra.forEach((val, key) => {
            if (key && !qs.has(key)) qs.set(key, val);
          });
        }
        return qs.toString();
      };

      const shouldMergePair = Boolean(options?.mergeCountryAndTag && cfg.modelsCountry.trim() && cfg.tag.trim() && !isAppend);

      let mappedModels: ModelAccount[] = [];
      let totalCount = 0;
      let userIdActive = false;

      if (shouldMergePair) {
        const [countryBatch, tagBatch] = await Promise.all([
          fetchModelsBatchWithFallback(buildParams(cfg.modelsCountry, '', 400), cfg.modelsCountry, signal),
          fetchModelsBatchWithFallback(buildParams('', cfg.tag, 120), '', signal)
        ]);
        const countryData = countryBatch.data;
        const tagData = tagBatch.data;
        const seenMap = new Map<string, ModelAccount>();
        for (const item of Array.isArray(countryData.models) ? countryData.models : []) {
          if (!item?.id) continue;
          upsertModelIntoMap(seenMap, mapApiModelItem(item));
        }
        const tagExtras = cfg.tag ? [cfg.tag, ...(cfg.tag.includes('teen') ? ['teen', 'teens'] : []), ...(cfg.tag.includes('pinay') ? ['pinay'] : [])] : [];
        for (const item of Array.isArray(tagData.models) ? tagData.models : []) {
          if (!item?.id) continue;
          upsertModelIntoMap(seenMap, mapApiModelItem(item, tagExtras));
        }
        mappedModels = Array.from(seenMap.values());
        totalCount = Math.max(Number(countryData.total) || 0, Number(tagData.total) || 0, mappedModels.length);
        userIdActive = Boolean(countryData.userIdConfigured || tagData.userIdConfigured);
      } else {
        const batch = await fetchModelsBatchWithFallback(
          buildParams(cfg.modelsCountry, cfg.tag),
          cfg.modelsCountry,
          signal
        );
        const data = batch.data;
        if (!batch.ok || !Array.isArray(data.models)) {
          if (syncSessionIdRef.current === mySessionId) {
            setExternalModelsError(data.error || 'Could not load live models feed.');
          }
          return;
        }
        const tagExtras = cfg.tag ? [cfg.tag, ...(cfg.tag.includes('teen') ? ['teen', 'teens'] : []), ...(cfg.tag.includes('pinay') ? ['pinay'] : [])] : [];
        mappedModels = data.models.map((item: Parameters<typeof mapApiModelItem>[0]) => mapApiModelItem(item, tagExtras));
        totalCount = typeof data.total === 'number' ? data.total : mappedModels.length;
        userIdActive = Boolean(data.userIdConfigured);
      }

      if (syncSessionIdRef.current !== mySessionId) return;

      const globalFromResp = !cfg.modelsCountry.trim() && !cfg.tag.trim() && !cfg.profileEthnicity.trim()
        ? totalCount
        : 0;
      startTransition(() => {
        if (globalFromResp > 0) {
          setExternalGlobalLiveTotal(globalFromResp);
        }
        setExternalModelsTotal(totalCount);
        setExternalUserIdConfigured(userIdActive);
        setExternalModelsOffset(nextOffset);

        if (isAppend) {
          setExternalModelsList(prev => {
            const mergedMap = new Map<string, ModelAccount>();
            prev.forEach(m => mergedMap.set(m.id, m));
            mappedModels.forEach(m => upsertModelIntoMap(mergedMap, m));
            return Array.from(mergedMap.values());
          });
        } else {
          setExternalModelsList(mappedModels);
        }
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (syncSessionIdRef.current === mySessionId) {
        setExternalModelsError('Mahina ang internet connection. Paki-retry mamaya.');
      }
    } finally {
      if (syncSessionIdRef.current === mySessionId) {
        setIsLoadingExternalModels(false);
      }
    }
  };

  // Sync Teen (18+) models and merge into current synced pool without discarding Pinay or global online models
  const syncTeenModelsIntoPool = async () => {
    try {
      const [teenPhBatch, teenBatch0, teenBatch400] = await Promise.all([
        fetchModelsBatchWithFallback('limit=400&gender=female&modelsCountry=ph&tag=girls%2Fteens', 'ph').catch(() => ({ ok: false, data: { models: [] } })),
        fetchModelsBatchWithFallback('limit=400&gender=female&tag=girls%2Fteens', '').catch(() => ({ ok: false, data: { models: [] } })),
        fetchModelsBatchWithFallback('limit=400&offset=400&gender=female&tag=girls%2Fteens', '').catch(() => ({ ok: false, data: { models: [] } })),
      ]);

      const incoming: ModelAccount[] = [];
      for (const raw of Array.isArray(teenPhBatch.data?.models) ? teenPhBatch.data.models : []) {
        incoming.push(mapApiModelItem({ ...raw, countryCode: 'PH' }, ['girls/teens', 'teen', 'teens', 'pinay']));
      }
      for (const batch of [teenBatch0, teenBatch400]) {
        for (const raw of Array.isArray(batch.data?.models) ? batch.data.models : []) {
          incoming.push(mapApiModelItem(raw, ['girls/teens', 'teen', 'teens']));
        }
      }
      if (incoming.length === 0) return;

      setExternalModelsList((prev) => {
        const mergedMap = new Map<string, ModelAccount>();
        prev.forEach((m) => mergedMap.set(m.id, m));
        incoming.forEach((m) => upsertModelIntoMap(mergedMap, m));
        return Array.from(mergedMap.values());
      });
    } catch {}
  };

  // Sync live Couple models and merge into current synced pool without discarding Pinay, Teen, or global online models
  const syncCoupleModelsIntoPool = async () => {
    try {
      const [couplePhBatch, coupleBatch0, coupleBatch400] = await Promise.all([
        fetchModelsBatchWithFallback('limit=400&gender=couple&modelsCountry=ph', 'ph').catch(() => ({ ok: false, data: { models: [] } })),
        fetchModelsBatchWithFallback('limit=400&gender=couple', '').catch(() => ({ ok: false, data: { models: [] } })),
        fetchModelsBatchWithFallback('limit=400&offset=400&gender=couple', '').catch(() => ({ ok: false, data: { models: [] } })),
      ]);

      const incoming: ModelAccount[] = [];
      for (const raw of Array.isArray(couplePhBatch.data?.models) ? couplePhBatch.data.models : []) {
        incoming.push(mapApiModelItem({ ...raw, countryCode: 'PH', gender: 'couple' }, ['couple', 'couples', 'pinay']));
      }
      for (const batch of [coupleBatch0, coupleBatch400]) {
        for (const raw of Array.isArray(batch.data?.models) ? batch.data.models : []) {
          incoming.push(mapApiModelItem({ ...raw, gender: 'couple' }, ['couple', 'couples']));
        }
      }
      if (incoming.length === 0) return;

      setExternalModelsList((prev) => {
        const mergedMap = new Map<string, ModelAccount>();
        prev.forEach((m) => mergedMap.set(m.id, m));
        incoming.forEach((m) => upsertModelIntoMap(mergedMap, m));
        return Array.from(mergedMap.values());
      });
    } catch {}
  };

  // Sync ALL live models progressively into the site (Pinay first + Teen 18+ synced + All Online Live models)
  const syncAllExternalModels = async (override?: Partial<typeof externalApiConfig>) => {
    const { mySessionId, signal } = beginNewSyncSession();
    const { isOffline, isSlow } = getNetworkQuality();
    const isConstrained = isSlow || lowEndHardware;
    const cfg = { ...externalApiConfig, ...override };
    setVisibleLiveCount(isConstrained ? 24 : 48);

    if (isOffline) {
      setIsLoadingExternalModels(false);
      setIsSyncingAllModels(false);
      return;
    }

    setIsLoadingExternalModels(true);
    setIsSyncingAllModels(true);
    setExternalModelsError('');
    setSyncAllProgress(null);

    try {
      const buildBatchQuery = (offsetVal: number, customCountry?: string, customTag?: string, customLimit = 400) => {
        const qs = new URLSearchParams();
        qs.set('limit', String(customLimit));
        if (offsetVal > 0) qs.set('offset', String(offsetVal));
        if (cfg.gender && cfg.gender !== 'all') qs.set('gender', cfg.gender.trim());
        const cVal = customCountry !== undefined ? customCountry : cfg.modelsCountry;
        const tVal = customTag !== undefined ? customTag : cfg.tag;
        if (cVal.trim()) qs.set('modelsCountry', cVal.trim().toLowerCase());
        if (tVal.trim()) qs.set('tag', tVal.trim());
        if (cfg.profileEthnicity.trim()) qs.set('profileEthnicity', cfg.profileEthnicity.trim());
        if (cfg.sortBy.trim()) qs.set('sortBy', cfg.sortBy.trim());
        if (cfg.userId.trim()) qs.set('userId', cfg.userId.trim());
        if (cfg.extraParams.trim()) {
          const extra = new URLSearchParams(cfg.extraParams.trim().replace(/^\?/, ''));
          extra.forEach((val, key) => {
            if (key && !qs.has(key)) qs.set(key, val);
          });
        }
        return qs.toString();
      };

      const isDefaultFullSync = !cfg.modelsCountry.trim() && !cfg.tag.trim() && !cfg.profileEthnicity.trim();
      const seenMap = new Map<string, ModelAccount>();
      let totalAvailable = 0;
      let userIdActive = false;
      let firstRawCount = 0;

      if (isDefaultFullSync) {
        // Wave 0 Priority Parallel Sync: super lightweight on low-end Android / slow connections so UI loads instantly
        const emptyFallback = { ok: false, data: { models: [] } };
        const [phBatch, pinayTagBatch, teenBatch, teenPhBatch, globalBatch0] = isConstrained
          ? await Promise.all([
              fetchModelsBatchWithFallback(buildBatchQuery(0, 'ph', '', 60), 'ph', signal).catch(() => emptyFallback),
              Promise.resolve(emptyFallback),
              Promise.resolve(emptyFallback),
              Promise.resolve(emptyFallback),
              fetchModelsBatchWithFallback(buildBatchQuery(0, '', '', 80), '', signal),
            ])
          : await Promise.all([
              fetchModelsBatchWithFallback(buildBatchQuery(0, 'ph', '', 400), 'ph', signal).catch(() => emptyFallback),
              fetchModelsBatchWithFallback(buildBatchQuery(0, '', 'girls/pinay', 120), '', signal).catch(() => emptyFallback),
              fetchModelsBatchWithFallback(buildBatchQuery(0, '', 'girls/teens', 400), '', signal).catch(() => emptyFallback),
              fetchModelsBatchWithFallback(buildBatchQuery(0, 'ph', 'girls/teens', 400), 'ph', signal).catch(() => emptyFallback),
              fetchModelsBatchWithFallback(buildBatchQuery(0, '', '', 400), '', signal),
            ]);

        if (syncSessionIdRef.current !== mySessionId) return;

        if (!globalBatch0.ok && !phBatch.ok && !teenBatch.ok) {
          setExternalModelsError((globalBatch0.data as { error?: string })?.error || 'Could not sync live models.');
          return;
        }

        for (const raw of Array.isArray(phBatch.data?.models) ? phBatch.data.models : []) {
          upsertModelIntoMap(seenMap, mapApiModelItem({ ...raw, countryCode: 'PH' }, ['pinay']));
        }
        for (const raw of Array.isArray(pinayTagBatch.data?.models) ? pinayTagBatch.data.models : []) {
          upsertModelIntoMap(seenMap, mapApiModelItem(raw, ['girls/pinay', 'pinay']));
        }
        for (const raw of Array.isArray(teenPhBatch.data?.models) ? teenPhBatch.data.models : []) {
          upsertModelIntoMap(seenMap, mapApiModelItem({ ...raw, countryCode: 'PH' }, ['girls/teens', 'teen', 'teens', 'pinay']));
        }
        for (const raw of Array.isArray(teenBatch.data?.models) ? teenBatch.data.models : []) {
          upsertModelIntoMap(seenMap, mapApiModelItem(raw, ['girls/teens', 'teen', 'teens']));
        }
        for (const raw of Array.isArray(globalBatch0.data?.models) ? globalBatch0.data.models : []) {
          upsertModelIntoMap(seenMap, mapApiModelItem(raw));
        }

        totalAvailable = Math.max(
          Number(globalBatch0.data?.total) || 0,
          Number(teenBatch.data?.total) || 0,
          seenMap.size
        );
        userIdActive = Boolean(globalBatch0.data?.userIdConfigured || phBatch.data?.userIdConfigured);
        firstRawCount = Number(globalBatch0.data?.rawCount ?? globalBatch0.data?.models?.length ?? 0);
      } else {
        const firstBatch = await fetchModelsBatchWithFallback(
          buildBatchQuery(0, undefined, undefined, isSlow ? 200 : 400),
          cfg.modelsCountry,
          signal
        );
        const firstData = firstBatch.data;
        if (syncSessionIdRef.current !== mySessionId) return;

        if (!firstBatch.ok || !Array.isArray(firstData.models)) {
          setExternalModelsError(firstData.error || 'Could not sync live models.');
          return;
        }

        const tagExtras = cfg.tag ? [cfg.tag, ...(cfg.tag.includes('teen') ? ['teen', 'teens'] : []), ...(cfg.tag.includes('pinay') ? ['pinay'] : [])] : [];
        for (const raw of firstData.models) {
          upsertModelIntoMap(seenMap, mapApiModelItem(raw, tagExtras));
        }
        totalAvailable = Number(firstData.total) || seenMap.size;
        userIdActive = Boolean(firstData.userIdConfigured);
        firstRawCount = Number(firstData.rawCount ?? firstData.models.length ?? 0);
      }

      const initialSnapshot = Array.from(seenMap.values());
      startTransition(() => {
        if (isDefaultFullSync && totalAvailable > 0) {
          setExternalGlobalLiveTotal(totalAvailable);
        }
        setExternalModelsTotal(totalAvailable);
        setExternalUserIdConfigured(userIdActive);
        setExternalModelsList(initialSnapshot);
      });
      if (isDefaultFullSync && initialSnapshot.length > 0) {
        safeWriteJson(
          'chikas_ext_models_cache_v1',
          {
            savedAt: Date.now(),
            total: totalAvailable,
            models: initialSnapshot.slice(0, 150),
          },
          'session'
        );
      }
      setIsLoadingExternalModels(false);
      setSyncAllProgress({ synced: seenMap.size, total: totalAvailable });

      // If strict country filter returned < 400 raw or no more results, stop early
      const isStrictCountry = Boolean(cfg.modelsCountry.trim());
      if (isStrictCountry && firstRawCount < 400) {
        setIsSyncingAllModels(false);
        return;
      }

      // Adaptive background waves: yield smoothly during active scroll so touch/scrolling stays 60fps
      const currentNet = getNetworkQuality();
      if (currentNet.isOffline || currentNet.saveData || lowEndHardware) {
        setIsSyncingAllModels(false);
        return;
      }

      const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
      const WAVE_SIZE = currentNet.isSlow || isMobileViewport ? 1 : 2;
      const BATCH_SIZE = currentNet.isSlow || isMobileViewport ? 200 : 400;
      const maxOffset = Math.min(
        totalAvailable + BATCH_SIZE,
        currentNet.isSlow ? 600 : isMobileViewport ? 1600 : 3200
      );
      const waveYieldMs = currentNet.isSlow ? 420 : isMobileViewport ? 340 : 240;

      for (let offset = BATCH_SIZE, waveIndex = 0; offset < maxOffset; offset += WAVE_SIZE * BATCH_SIZE, waveIndex++) {
        if (syncSessionIdRef.current !== mySessionId || getNetworkQuality().isOffline) return;

        await new Promise((r) => setTimeout(r, waveYieldMs));
        if (syncSessionIdRef.current !== mySessionId) return;

        // Wait briefly if the user is actively dragging/flicking down the page
        let scrollWaitLoops = 0;
        while (isUserScrollingRef.current && scrollWaitLoops < 6) {
          scrollWaitLoops++;
          await new Promise((r) => setTimeout(r, 140));
          if (syncSessionIdRef.current !== mySessionId) return;
        }

        const offsets: number[] = [];
        for (let i = 0; i < WAVE_SIZE; i++) {
          const o = offset + i * BATCH_SIZE;
          if (o < maxOffset) offsets.push(o);
        }
        if (offsets.length === 0) break;

        const wavePromises = offsets.map(o =>
          fetchModelsBatchWithFallback(buildBatchQuery(o, undefined, undefined, BATCH_SIZE), cfg.modelsCountry, signal)
            .then(res => (res.ok ? res.data : { models: [] }))
            .catch(() => ({ models: [] }))
        );
        // Also fetch extra Teen (18+) and Couple pages on first background wave so both catalogs are rich & synced
        const extraTeenPromise =
          !currentNet.isSlow && isDefaultFullSync && offset === BATCH_SIZE
            ? fetchModelsBatchWithFallback(buildBatchQuery(400, '', 'girls/teens', 400), '', signal)
                .then(res => (res.ok ? res.data : { models: [] }))
                .catch(() => ({ models: [] }))
            : Promise.resolve({ models: [] });
        const extraCouplePromise =
          !currentNet.isSlow && isDefaultFullSync && offset === BATCH_SIZE
            ? fetchModelsBatchWithFallback('limit=400&gender=couple', '', signal)
                .then(res => (res.ok ? res.data : { models: [] }))
                .catch(() => ({ models: [] }))
            : Promise.resolve({ models: [] });

        const [waveResults, extraTeenData, extraCoupleData] = await Promise.all([
          Promise.all(wavePromises),
          extraTeenPromise,
          extraCouplePromise
        ]);
        if (syncSessionIdRef.current !== mySessionId) return;

        let addedInWave = 0;
        let lastBatchEmpty = false;
        let latestWaveTotal = totalAvailable;
        const tagExtras = cfg.tag ? [cfg.tag, ...(cfg.tag.includes('teen') ? ['teen', 'teens'] : []), ...(cfg.tag.includes('pinay') ? ['pinay'] : [])] : [];
        for (const page of waveResults) {
          const pageTotal = Number((page as { total?: number })?.total) || 0;
          if (pageTotal > latestWaveTotal) latestWaveTotal = pageTotal;
          const arr = Array.isArray(page?.models) ? page.models : [];
          if (arr.length === 0) {
            lastBatchEmpty = true;
          }
          for (const raw of arr) {
            if (upsertModelIntoMap(seenMap, mapApiModelItem(raw, tagExtras))) {
              addedInWave++;
            }
          }
        }
        for (const raw of Array.isArray(extraTeenData?.models) ? extraTeenData.models : []) {
          if (upsertModelIntoMap(seenMap, mapApiModelItem(raw, ['girls/teens', 'teen', 'teens']))) {
            addedInWave++;
          }
        }
        for (const raw of Array.isArray(extraCoupleData?.models) ? extraCoupleData.models : []) {
          if (upsertModelIntoMap(seenMap, mapApiModelItem({ ...raw, gender: 'couple' }, ['couple', 'couples']))) {
            addedInWave++;
          }
        }

        const isFinalWave = offset + WAVE_SIZE * BATCH_SIZE >= maxOffset || addedInWave === 0 || (isStrictCountry && lastBatchEmpty);
        if (waveIndex % 2 === 0 || isFinalWave) {
          // Avoid triggering large React list diffs mid-scroll
          let commitWait = 0;
          while (isUserScrollingRef.current && commitWait < 5) {
            commitWait++;
            await new Promise((r) => setTimeout(r, 120));
            if (syncSessionIdRef.current !== mySessionId) return;
          }
          const snapshot = Array.from(seenMap.values());
          totalAvailable = Math.max(latestWaveTotal, snapshot.length);
          startTransition(() => {
            if (isDefaultFullSync) {
              setExternalGlobalLiveTotal(totalAvailable);
            }
            setExternalModelsTotal(totalAvailable);
            setExternalModelsList(snapshot);
            setSyncAllProgress({ synced: snapshot.length, total: totalAvailable });
          });
        } else {
          totalAvailable = Math.max(latestWaveTotal, seenMap.size);
        }

        if (addedInWave === 0 || (isStrictCountry && lastBatchEmpty)) {
          break;
        }
      }
      if (isDefaultFullSync && seenMap.size > 0) {
        const finalGlobalCount = Math.max(totalAvailable, seenMap.size);
        startTransition(() => {
          setExternalGlobalLiveTotal(finalGlobalCount);
          setExternalModelsTotal(finalGlobalCount);
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (syncSessionIdRef.current === mySessionId) {
        setExternalModelsError('Mahina ang internet connection. Paki-retry mamaya.');
      }
    } finally {
      if (syncSessionIdRef.current === mySessionId) {
        setIsLoadingExternalModels(false);
        setIsSyncingAllModels(false);
      }
    }
  };

  // Auto-load more cards in smooth, small frame-aligned batches without blocking scroll
  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    let rafHandle: number | null = null;
    let settleTimer: number | null = null;
    const stepSize = lowEndHardware || (typeof window !== 'undefined' && window.innerWidth < 768) ? 18 : 24;

    const scheduleBatchAppend = () => {
      if (rafHandle !== null || settleTimer !== null) return;
      const runAppend = () => {
        rafHandle = requestAnimationFrame(() => {
          rafHandle = null;
          startTransition(() => {
            setVisibleLiveCount((prev) => prev + stepSize);
          });
        });
      };
      if (isUserScrollingRef.current) {
        settleTimer = window.setTimeout(() => {
          settleTimer = null;
          runAppend();
        }, 90);
      } else {
        runAppend();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          scheduleBatchAppend();
        }
      },
      { rootMargin: '420px 0px' }
    );
    observer.observe(sentinel);
    return () => {
      observer.disconnect();
      if (rafHandle !== null) cancelAnimationFrame(rafHandle);
      if (settleTimer !== null) window.clearTimeout(settleTimer);
    };
  }, [lowEndHardware, searchQuery, selectedCategory]);

  // Smart Search Resolver: maps natural terms like "pinay", "teen", "japanese", "korean", country names, or dict tags to live API params
  const resolveSmartSearchFilter = (rawInput: string): {
    modelsCountry: string;
    tag: string;
    profileEthnicity: string;
    label: string;
    mergeCountryAndTag?: boolean;
  } | null => {
    const q = rawInput.trim().toLowerCase();
    if (!q) return null;

    if (['pinay', 'filipina', 'filipino', 'pilipina', 'philippines', 'ph', 'pinoy'].includes(q)) {
      return { modelsCountry: 'ph', tag: 'girls/pinay', profileEthnicity: '', label: '🇵🇭 Pinay / Philippines Live', mergeCountryAndTag: true };
    }
    if (['teen', 'teens', 'teen 18+', '18+', 'bagets'].includes(q)) {
      return { modelsCountry: '', tag: 'girls/teens', profileEthnicity: '', label: '🍒 Teen (18+) Live Models' };
    }
    if (['japanese', 'japan', 'jp', 'jav', 'nippon', 'hapon'].includes(q)) {
      return { modelsCountry: 'jp', tag: 'girls/japanese', profileEthnicity: '', label: '🇯🇵 Japanese Live Models', mergeCountryAndTag: true };
    }
    if (['korean', 'korea', 'kr', 'kpop', 'koreana'].includes(q)) {
      return { modelsCountry: 'kr', tag: 'girls/korean', profileEthnicity: '', label: '🇰🇷 Korean Live Models', mergeCountryAndTag: true };
    }
    if (['thai', 'thailand', 'th'].includes(q)) {
      return { modelsCountry: 'th', tag: 'girls/thai', profileEthnicity: '', label: '🇹🇭 Thai Live Models', mergeCountryAndTag: true };
    }
    if (['vietnam', 'vietnamese', 'vn'].includes(q)) {
      return { modelsCountry: 'vn', tag: '', profileEthnicity: '', label: '🇻🇳 Vietnamese Live Models' };
    }
    if (['indonesia', 'indonesian', 'indo', 'id'].includes(q)) {
      return { modelsCountry: 'id', tag: '', profileEthnicity: '', label: '🇮🇩 Indonesian Live Models' };
    }
    if (['china', 'chinese', 'cn', 'taiwan', 'tw', 'hongkong', 'hk'].includes(q)) {
      const code = q === 'taiwan' || q === 'tw' ? 'tw' : q === 'hongkong' || q === 'hk' ? 'hk' : 'cn';
      return { modelsCountry: code, tag: '', profileEthnicity: '', label: `${getCountryFlag(code)} ${code.toUpperCase()} Live Models` };
    }
    if (['usa', 'american', 'us'].includes(q)) {
      return { modelsCountry: 'us', tag: 'girls/american', profileEthnicity: '', label: '🇺🇸 American Live Models', mergeCountryAndTag: true };
    }
    if (['asian', 'asiana'].includes(q)) {
      return { modelsCountry: '', tag: 'girls/asian', profileEthnicity: 'ethnicityAsian', label: '🌸 Asian Live Models' };
    }
    if (['latina', 'latin', 'colombian', 'brazilian', 'mexican'].includes(q)) {
      const countryMap: Record<string, string> = { colombian: 'co', brazilian: 'br', mexican: 'mx' };
      const cCode = countryMap[q] || '';
      return { modelsCountry: cCode, tag: cCode ? '' : 'girls/latina', profileEthnicity: cCode ? '' : 'ethnicityLatino', label: `💃 ${q.charAt(0).toUpperCase() + q.slice(1)} Live Models` };
    }
    if (['ebony', 'black'].includes(q)) {
      return { modelsCountry: '', tag: '', profileEthnicity: 'ethnicityEbony', label: 'Ebony Live Models' };
    }
    if (['white', 'european', 'russian'].includes(q)) {
      return { modelsCountry: q === 'russian' ? 'ru' : '', tag: '', profileEthnicity: q === 'russian' ? '' : 'ethnicityWhite', label: 'European / White Live Models' };
    }
    if (['indian', 'india', 'in'].includes(q)) {
      return { modelsCountry: 'in', tag: '', profileEthnicity: 'ethnicityIndian', label: '🇮🇳 Indian Live Models' };
    }

    // Match exact 2-letter country code from /api/dicts
    if (/^[a-z]{2}$/.test(q) && externalDicts.country.includes(q)) {
      return { modelsCountry: q, tag: '', profileEthnicity: '', label: formatCountryLabel(q) };
    }

    // Match full country name from /api/dicts via Intl.DisplayNames
    if (q.length >= 4 && countryDisplayNames.current) {
      const matchedCountryCode = externalDicts.country.find(code => {
        try {
          const name = countryDisplayNames.current?.of(code.toUpperCase())?.toLowerCase() || '';
          return name === q || name.startsWith(q);
        } catch {
          return false;
        }
      });
      if (matchedCountryCode) {
        return { modelsCountry: matchedCountryCode, tag: '', profileEthnicity: '', label: formatCountryLabel(matchedCountryCode) };
      }
    }

    // Match dictionary tag (exact or `girls/<term>`)
    const exactTag = externalDicts.tag.find(t => t.toLowerCase() === q || t.toLowerCase() === `girls/${q}`);
    if (exactTag) {
      return { modelsCountry: '', tag: exactTag, profileEthnicity: '', label: `🏷️ ${exactTag}` };
    }

    return null;
  };

  const lastAutoSearchRef = useRef<string>('');

  const applySmartSearchOrFilter = (queryValue: string) => {
    lastAutoSearchRef.current = queryValue.trim().toLowerCase();
    setSearchQuery(queryValue);
    setIsSearchSuggestionsOpen(false);
    const trimmed = queryValue.trim();

    if (!trimmed) {
      setActiveSmartSearchLabel('');
      const resetCfg = { ...externalApiConfig, modelsCountry: '', tag: '', profileEthnicity: '' };
      setExternalApiConfig(resetCfg);
      try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(resetCfg)); } catch {}
      void fetchExternalLiveModels(resetCfg, { offsetOverride: 0 });
      return;
    }

    if (['couple', 'couples'].includes(trimmed.toLowerCase())) {
      setSearchQuery('');
      setActiveSmartSearchLabel('');
      handleSelectCategory('💑 Couple');
      return;
    }

    const resolved = resolveSmartSearchFilter(trimmed);
    if (resolved) {
      setActiveSmartSearchLabel(resolved.label);
      const nextCfg = {
        ...externalApiConfig,
        modelsCountry: resolved.modelsCountry,
        tag: resolved.tag,
        profileEthnicity: resolved.profileEthnicity
      };
      setExternalApiConfig(nextCfg);
      try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(nextCfg)); } catch {}
      void fetchExternalLiveModels(nextCfg, {
        offsetOverride: 0,
        mergeCountryAndTag: resolved.mergeCountryAndTag
      });
    } else {
      // Clear API nationality/tag override if user searches a specific model username
      if (activeSmartSearchLabel) {
        setActiveSmartSearchLabel('');
        const resetCfg = { ...externalApiConfig, modelsCountry: '', tag: '', profileEthnicity: '' };
        setExternalApiConfig(resetCfg);
        void fetchExternalLiveModels(resetCfg, { offsetOverride: 0 });
      }
    }
  };

  const handleSelectCategory = (category: string) => {
    startTransition(() => {
      setSelectedCategory(category);
    });
    if (category === '🍒 Teen (18+)') {
      void syncTeenModelsIntoPool();
    } else if (category === '💑 Couple') {
      void syncCoupleModelsIntoPool();
    }
  };

  // Auto-trigger live API search when user types a recognized nationality/country/tag (e.g. "pinay", "japanese")
  useEffect(() => {
    const trimmed = searchQuery.trim();
    const norm = trimmed.toLowerCase();
    if (!trimmed || norm === lastAutoSearchRef.current) return;
    const resolved = resolveSmartSearchFilter(trimmed);
    if (!resolved) return;
    const timer = setTimeout(() => {
      if (norm !== lastAutoSearchRef.current) {
        applySmartSearchOrFilter(trimmed);
      }
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // Periodically sync the live count of ALL online models + top live rooms every 60 seconds (skips when offline/hidden/slow)
  useEffect(() => {
    const syncLiveTotalHeartbeat = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      if (lowEndHardware || activeVideo) return;
      const net = getNetworkQuality();
      if (net.isOffline || net.isSlow) return;

      try {
        const genderQuery =
          externalApiConfig.gender && externalApiConfig.gender !== 'all'
            ? `&gender=${encodeURIComponent(externalApiConfig.gender.trim())}`
            : '';
        const [globalRes, phRes] = await Promise.all([
          fetchModelsBatchWithFallback(`limit=40${genderQuery}`, '').catch(() => ({ ok: false, data: { models: [], total: 0 } })),
          fetchModelsBatchWithFallback(`limit=40&modelsCountry=ph${genderQuery}`, 'ph').catch(() => ({ ok: false, data: { models: [] } })),
        ]);

        const apiLiveTotal = Number((globalRes.data as { globalTotal?: number; total?: number })?.globalTotal ?? globalRes.data?.total ?? 0);
        startTransition(() => {
          if (globalRes.ok && apiLiveTotal > 0) {
            setExternalGlobalLiveTotal(apiLiveTotal);
            if (!externalApiConfig.modelsCountry.trim() && !externalApiConfig.tag.trim() && !externalApiConfig.profileEthnicity.trim()) {
              setExternalModelsTotal((prev) => Math.max(apiLiveTotal, prev > apiLiveTotal ? apiLiveTotal : prev));
            }
          }

          const freshModels: ModelAccount[] = [];
          for (const raw of Array.isArray(phRes.data?.models) ? phRes.data.models : []) {
            freshModels.push(mapApiModelItem({ ...raw, countryCode: 'PH' }, ['pinay']));
          }
          for (const raw of Array.isArray(globalRes.data?.models) ? globalRes.data.models : []) {
            freshModels.push(mapApiModelItem(raw));
          }

          if (freshModels.length > 0) {
            setExternalModelsList((prev) => {
              const merged = new Map<string, ModelAccount>();
              prev.forEach((m) => merged.set(m.id, m));
              freshModels.forEach((m) => upsertModelIntoMap(merged, m));
              return Array.from(merged.values());
            });
          }
        });
      } catch {}
    };

    const interval = setInterval(() => {
      void syncLiveTotalHeartbeat();
    }, 60000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalApiConfig.gender, externalApiConfig.modelsCountry, externalApiConfig.tag, externalApiConfig.profileEthnicity]);

  // Model registration form
  const [modelForm, setModelForm] = useState({
    stageName: '',
    realName: '',
    password: '',
    gcashNumber: '',
    age: '',
    idNumber: '',
    country: 'Philippines',
    profilePic: '',
    liveScanPic: '',
    email: '',
    modelType: 'private' as 'private' | 'live'
  });

  const [newAlbumPhotoUrl, setNewAlbumPhotoUrl] = useState('');
  const [isLiveScanCameraActive, setIsLiveScanCameraActive] = useState(false);
  const [liveScanCameraError, setLiveScanCameraError] = useState('');
  const liveScanVideoRef = useRef<HTMLVideoElement | null>(null);
  const liveScanStreamRef = useRef<MediaStream | null>(null);
  const [isModelLiveBroadcast, setIsModelLiveBroadcast] = useState(false);
  const [modelCameraFacing, setModelCameraFacing] = useState<'user' | 'environment'>('user');
  const [liveCameraError, setLiveCameraError] = useState('');
  const modelLiveVideoRef = useRef<HTMLVideoElement | null>(null);
  const modelLiveStreamRef = useRef<MediaStream | null>(null);

  // Random Video Call State (15s limit for Female; Free Unlimited for Male-to-Male; ₱150/15m extension for Female)
  const [isRandomCallOpen, setIsRandomCallOpen] = useState(false);
  const [randomCallerGender, setRandomCallerGender] = useState<'male' | 'female'>('male');
  const [randomSelectedCountry, setRandomSelectedCountry] = useState<string>('ALL');
  const [randomCallPhase, setRandomCallPhase] = useState<'idle' | 'searching' | 'connected' | 'expired'>('idle');
  const [randomMatch, setRandomMatch] = useState<RandomCallParticipant | null>(null);
  const [randomSecondsLeft, setRandomSecondsLeft] = useState<number | null>(null);
  const [randomElapsedSeconds, setRandomElapsedSeconds] = useState<number>(0);
  const [isRandomExtended15Min, setIsRandomExtended15Min] = useState(false);
  const [randomCameraFacing, setRandomCameraFacing] = useState<'user' | 'environment'>('user');
  const [randomCameraError, setRandomCameraError] = useState('');
  const randomLocalVideoRef = useRef<HTMLVideoElement | null>(null);
  const randomLocalStreamRef = useRef<MediaStream | null>(null);

  const stopRandomCallStream = () => {
    if (randomLocalStreamRef.current) {
      randomLocalStreamRef.current.getTracks().forEach(t => t.stop());
      randomLocalStreamRef.current = null;
    }
    if (randomLocalVideoRef.current) {
      randomLocalVideoRef.current.srcObject = null;
    }
  };

  const startRandomCallStream = async (facingOverride?: 'user' | 'environment') => {
    const targetFacing = facingOverride || randomCameraFacing;
    setRandomCameraError('');
    if (randomLocalStreamRef.current) {
      randomLocalStreamRef.current.getTracks().forEach(t => t.stop());
      randomLocalStreamRef.current = null;
    }
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: targetFacing } },
            audio: true
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        }
        randomLocalStreamRef.current = stream;
        if (randomLocalVideoRef.current) {
          randomLocalVideoRef.current.srcObject = stream;
        }
      } catch {
        setRandomCameraError('Camera preview unavailable (or denied). Random call audio/room simulation active.');
      }
    } else {
      setRandomCameraError('Camera not detected in this browser preview.');
    }
  };

  const handleSwitchRandomCamera = async () => {
    const nextFacing = randomCameraFacing === 'user' ? 'environment' : 'user';
    setRandomCameraFacing(nextFacing);
    await startRandomCallStream(nextFacing);
    showToast(nextFacing === 'environment' ? 'Switched to Back Camera' : 'Switched to Front Camera', 'success');
  };

  useEffect(() => {
    if (isRandomCallOpen && randomLocalVideoRef.current && randomLocalStreamRef.current) {
      if (randomLocalVideoRef.current.srcObject !== randomLocalStreamRef.current) {
        randomLocalVideoRef.current.srcObject = randomLocalStreamRef.current;
      }
    }
  }, [isRandomCallOpen, randomCallPhase]);

  const isRandomCountdownActive = randomSecondsLeft !== null;

  useEffect(() => {
    if (!isRandomCallOpen || randomCallPhase !== 'connected') return;
    const timer = setInterval(() => {
      setRandomElapsedSeconds(prev => prev + 1);
      if (isRandomCountdownActive) {
        setRandomSecondsLeft(prev => {
          if (prev === null) return null;
          if (prev <= 1) {
            setRandomCallPhase('expired');
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isRandomCallOpen, randomCallPhase, isRandomCountdownActive]);

  const handleCloseRandomCall = () => {
    stopRandomCallStream();
    setIsRandomCallOpen(false);
    setRandomCallPhase('idle');
    setRandomSecondsLeft(null);
    setRandomElapsedSeconds(0);
    setIsRandomExtended15Min(false);
  };

  const INTERNATIONAL_PARTICIPANTS: RandomCallParticipant[] = [
    // Japan 🇯🇵
    {
      id: 'jp_sakura',
      name: 'Sakura Tanaka',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
      location: 'Tokyo, Japan',
      countryCode: 'JP',
      countryName: 'Japan',
      countryFlag: '🇯🇵'
    },
    {
      id: 'jp_aoi',
      name: 'Aoi Takahashi',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
      location: 'Osaka, Japan',
      countryCode: 'JP',
      countryName: 'Japan',
      countryFlag: '🇯🇵'
    },
    {
      id: 'jp_kenji',
      name: '@Kenji_Tokyo',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
      location: 'Tokyo, Japan',
      countryCode: 'JP',
      countryName: 'Japan',
      countryFlag: '🇯🇵'
    },
    // South Korea 🇰🇷
    {
      id: 'kr_minji',
      name: 'Min-ji Kim',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
      location: 'Seoul, South Korea',
      countryCode: 'KR',
      countryName: 'South Korea',
      countryFlag: '🇰🇷'
    },
    {
      id: 'kr_jieun',
      name: 'Ji-eun Park',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&auto=format&fit=crop&q=80',
      location: 'Busan, South Korea',
      countryCode: 'KR',
      countryName: 'South Korea',
      countryFlag: '🇰🇷'
    },
    {
      id: 'kr_junho',
      name: '@Junho_Seoul',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
      location: 'Seoul, South Korea',
      countryCode: 'KR',
      countryName: 'South Korea',
      countryFlag: '🇰🇷'
    },
    // United States 🇺🇸
    {
      id: 'us_jessica',
      name: 'Jessica Miller',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
      location: 'Los Angeles, USA',
      countryCode: 'US',
      countryName: 'United States',
      countryFlag: '🇺🇸'
    },
    {
      id: 'us_chloe',
      name: 'Chloe Davis',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&auto=format&fit=crop&q=80',
      location: 'Miami, USA',
      countryCode: 'US',
      countryName: 'United States',
      countryFlag: '🇺🇸'
    },
    {
      id: 'us_brandon',
      name: '@Brandon_NYC',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=80',
      location: 'New York, USA',
      countryCode: 'US',
      countryName: 'United States',
      countryFlag: '🇺🇸'
    },
    // Thailand 🇹🇭
    {
      id: 'th_ploi',
      name: 'Nong Ploi',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=500&auto=format&fit=crop&q=80',
      location: 'Bangkok, Thailand',
      countryCode: 'TH',
      countryName: 'Thailand',
      countryFlag: '🇹🇭'
    },
    {
      id: 'th_natnicha',
      name: 'Natnicha Chok',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
      location: 'Chiang Mai, Thailand',
      countryCode: 'TH',
      countryName: 'Thailand',
      countryFlag: '🇹🇭'
    },
    {
      id: 'th_somchai',
      name: '@Somchai_BKK',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
      location: 'Bangkok, Thailand',
      countryCode: 'TH',
      countryName: 'Thailand',
      countryFlag: '🇹🇭'
    },
    // Vietnam 🇻🇳
    {
      id: 'vn_linh',
      name: 'Linh Nguyen',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
      location: 'Ho Chi Minh, Vietnam',
      countryCode: 'VN',
      countryName: 'Vietnam',
      countryFlag: '🇻🇳'
    },
    {
      id: 'vn_maiphuong',
      name: 'Mai Phuong',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
      location: 'Hanoi, Vietnam',
      countryCode: 'VN',
      countryName: 'Vietnam',
      countryFlag: '🇻🇳'
    },
    {
      id: 'vn_duchuy',
      name: '@DucHuy_VN',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
      location: 'Da Nang, Vietnam',
      countryCode: 'VN',
      countryName: 'Vietnam',
      countryFlag: '🇻🇳'
    },
    // Singapore 🇸🇬
    {
      id: 'sg_cheryl',
      name: 'Cheryl Tan',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&auto=format&fit=crop&q=80',
      location: 'Marina Bay, Singapore',
      countryCode: 'SG',
      countryName: 'Singapore',
      countryFlag: '🇸🇬'
    },
    {
      id: 'sg_marcus',
      name: '@Marcus_SG',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=80',
      location: 'Orchard, Singapore',
      countryCode: 'SG',
      countryName: 'Singapore',
      countryFlag: '🇸🇬'
    },
    // United Arab Emirates (Dubai) 🇦🇪
    {
      id: 'ae_fatima',
      name: 'Fatima Al-Zahra',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
      location: 'Downtown Dubai, UAE',
      countryCode: 'AE',
      countryName: 'United Arab Emirates (Dubai)',
      countryFlag: '🇦🇪'
    },
    {
      id: 'ae_tariq',
      name: '@Tariq_DXB',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
      location: 'Abu Dhabi, UAE',
      countryCode: 'AE',
      countryName: 'United Arab Emirates (Dubai)',
      countryFlag: '🇦🇪'
    },
    // Australia 🇦🇺
    {
      id: 'au_chloe',
      name: 'Chloe Walker',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&auto=format&fit=crop&q=80',
      location: 'Sydney, Australia',
      countryCode: 'AU',
      countryName: 'Australia',
      countryFlag: '🇦🇺'
    },
    {
      id: 'au_liam',
      name: '@Liam_SYD',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
      location: 'Melbourne, Australia',
      countryCode: 'AU',
      countryName: 'Australia',
      countryFlag: '🇦🇺'
    },
    // Canada 🇨🇦
    {
      id: 'ca_sarah',
      name: 'Sarah Tremblay',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=500&auto=format&fit=crop&q=80',
      location: 'Toronto, Canada',
      countryCode: 'CA',
      countryName: 'Canada',
      countryFlag: '🇨🇦'
    },
    {
      id: 'ca_lucas',
      name: '@Lucas_YVR',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=500&auto=format&fit=crop&q=80',
      location: 'Vancouver, Canada',
      countryCode: 'CA',
      countryName: 'Canada',
      countryFlag: '🇨🇦'
    },
    // United Kingdom 🇬🇧
    {
      id: 'gb_olivia',
      name: 'Olivia Taylor',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
      location: 'London, United Kingdom',
      countryCode: 'GB',
      countryName: 'United Kingdom',
      countryFlag: '🇬🇧'
    },
    {
      id: 'gb_james',
      name: '@James_London',
      gender: 'male',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
      location: 'Manchester, UK',
      countryCode: 'GB',
      countryName: 'United Kingdom',
      countryFlag: '🇬🇧'
    },
    // Germany 🇩🇪
    {
      id: 'de_hannah',
      name: 'Hannah Weber',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
      location: 'Berlin, Germany',
      countryCode: 'DE',
      countryName: 'Germany',
      countryFlag: '🇩🇪'
    },
    // Brazil 🇧🇷
    {
      id: 'br_larissa',
      name: 'Larissa Santos',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
      location: 'Rio de Janeiro, Brazil',
      countryCode: 'BR',
      countryName: 'Brazil',
      countryFlag: '🇧🇷'
    },
    // Spain 🇪🇸
    {
      id: 'es_sofia',
      name: 'Sofia Martinez',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=500&auto=format&fit=crop&q=80',
      location: 'Madrid, Spain',
      countryCode: 'ES',
      countryName: 'Spain',
      countryFlag: '🇪🇸'
    },
    // Italy 🇮🇹
    {
      id: 'it_chiara',
      name: 'Chiara Rossi',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
      location: 'Milan, Italy',
      countryCode: 'IT',
      countryName: 'Italy',
      countryFlag: '🇮🇹'
    },
    // Indonesia 🇮🇩
    {
      id: 'id_siti',
      name: 'Siti Rahma',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&auto=format&fit=crop&q=80',
      location: 'Jakarta, Indonesia',
      countryCode: 'ID',
      countryName: 'Indonesia',
      countryFlag: '🇮🇩'
    },
    // Malaysia 🇲🇾
    {
      id: 'my_nurul',
      name: 'Nurul Huda',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=500&auto=format&fit=crop&q=80',
      location: 'Kuala Lumpur, Malaysia',
      countryCode: 'MY',
      countryName: 'Malaysia',
      countryFlag: '🇲🇾'
    },
    // Hong Kong 🇭🇰
    {
      id: 'hk_wingyan',
      name: 'Wing-Yan Chan',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
      location: 'Hong Kong Central',
      countryCode: 'HK',
      countryName: 'Hong Kong',
      countryFlag: '🇭🇰'
    },
    // Taiwan 🇹🇼
    {
      id: 'tw_tingyu',
      name: 'Ting-Yu Chen',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500&auto=format&fit=crop&q=80',
      location: 'Taipei, Taiwan',
      countryCode: 'TW',
      countryName: 'Taiwan',
      countryFlag: '🇹🇼'
    },
    // Saudi Arabia 🇸🇦
    {
      id: 'sa_layla',
      name: 'Layla Al-Harbi',
      gender: 'female',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
      location: 'Riyadh, Saudi Arabia',
      countryCode: 'SA',
      countryName: 'Saudi Arabia',
      countryFlag: '🇸🇦'
    }
  ];

  const startRandomMatchSearch = (overrideCallerGender?: 'male' | 'female', overrideCountry?: string) => {
    const activeGender: 'male' | 'female' =
      overrideCallerGender ||
      (loggedInModelId ? 'female' : maleUser.isRegistered ? 'male' : randomCallerGender);

    const targetCountry = overrideCountry !== undefined ? overrideCountry : randomSelectedCountry;
    if (overrideCountry !== undefined) {
      setRandomSelectedCountry(overrideCountry);
    }

    setRandomCallerGender(activeGender);
    setRandomCallPhase('searching');
    setIsRandomExtended15Min(false);
    setRandomElapsedSeconds(0);
    setRandomSecondsLeft(null);

    const femalePool: RandomCallParticipant[] = modelsList.map(m => {
      const isMiya = m.stageName.toLowerCase().includes('miya');
      return {
        id: `f_${m.id}`,
        name: m.stageName,
        gender: 'female',
        avatar: m.profilePic,
        location: isMiya ? 'Tokyo, Japan' : `${m.stageName.includes('Lorenza') ? 'Davao' : m.stageName.includes('Dina') ? 'Cebu' : 'Manila'}, Philippines`,
        countryCode: isMiya ? 'JP' : 'PH',
        countryName: isMiya ? 'Japan' : 'Philippines',
        countryFlag: isMiya ? '🇯🇵' : '🇵🇭',
        modelRef: m
      };
    });

    const sampleMaleCallers: RandomCallParticipant[] = [
      { id: 'male_carlo', name: '@Carlo_PH', gender: 'male', avatar: '', location: 'Manila, Philippines', countryCode: 'PH', countryName: 'Philippines', countryFlag: '🇵🇭' },
      { id: 'male_mark', name: '@Mark_MNL', gender: 'male', avatar: '', location: 'Quezon City, Philippines', countryCode: 'PH', countryName: 'Philippines', countryFlag: '🇵🇭' },
      { id: 'male_jake', name: '@Jake_Cebu', gender: 'male', avatar: '', location: 'Cebu, Philippines', countryCode: 'PH', countryName: 'Philippines', countryFlag: '🇵🇭' },
      { id: 'male_ryan', name: '@Ryan_DVO', gender: 'male', avatar: '', location: 'Davao, Philippines', countryCode: 'PH', countryName: 'Philippines', countryFlag: '🇵🇭' }
    ];

    const registeredMalePool: RandomCallParticipant[] = registeredUsers
      .filter(u => !maleUser.isRegistered || u.username.toLowerCase() !== maleUser.username.toLowerCase())
      .map(u => ({
        id: `mu_${u.username}`,
        name: `@${u.username}`,
        gender: 'male',
        avatar: u.profilePic || '',
        location: 'CHIKAS User • Philippines',
        countryCode: 'PH',
        countryName: 'Philippines',
        countryFlag: '🇵🇭'
      }));

    const allParticipants: RandomCallParticipant[] = [
      ...femalePool,
      ...sampleMaleCallers,
      ...registeredMalePool,
      ...INTERNATIONAL_PARTICIPANTS
    ];

    let candidatePool = allParticipants;
    if (isObmOfflineMode) {
      candidatePool = candidatePool.filter(p => p.gender !== 'female');
    }
    if (targetCountry && targetCountry !== 'ALL') {
      candidatePool = candidatePool.filter(p => p.countryCode === targetCountry);
    }

    if (candidatePool.length === 0 && targetCountry !== 'ALL' && !isObmOfflineMode) {
      const cInfo = RANDOM_CALL_COUNTRIES.find(c => c.code === targetCountry);
      const fallbackCountryName = cInfo ? cInfo.name : 'International';
      const fallbackFlag = cInfo ? cInfo.flag : '🌍';
      candidatePool = [
        {
          id: `intl_${targetCountry}_f`,
          name: `${fallbackCountryName} Model`,
          gender: 'female',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
          location: `${fallbackCountryName}`,
          countryCode: targetCountry,
          countryName: fallbackCountryName,
          countryFlag: fallbackFlag
        }
      ];
    }

    const offlineSafeFallback = isObmOfflineMode
      ? allParticipants.filter(p => p.gender !== 'female')
      : allParticipants;
    const poolWithoutCurrent = candidatePool.filter(p => p.id !== randomMatch?.id);
    const pickFrom = poolWithoutCurrent.length > 0 ? poolWithoutCurrent : (candidatePool.length > 0 ? candidatePool : offlineSafeFallback);
    const picked = pickFrom[Math.floor(Math.random() * pickFrom.length)];

    setTimeout(() => {
      setRandomMatch(picked);
      setIsRandomExtended15Min(false);
      setRandomElapsedSeconds(0);
      // Male-to-male calls, Admin sessions, and OBM registered users are free and unlimited; female matches for other users have a 15-second free preview
      if ((activeGender === 'male' && picked.gender === 'male') || isAdminLoggedIn || isObmFreeUser) {
        setRandomSecondsLeft(null);
      } else {
        setRandomSecondsLeft(15);
      }
      setRandomCallPhase('connected');
      if (!randomLocalStreamRef.current) {
        startRandomCallStream();
      } else if (randomLocalVideoRef.current && !randomLocalVideoRef.current.srcObject) {
        randomLocalVideoRef.current.srcObject = randomLocalStreamRef.current;
      }
    }, 900);
  };

  const handleOpenRandomCall = () => {
    if (loggedInModelId) {
      setRandomCallerGender('female');
    } else if (maleUser.isRegistered) {
      setRandomCallerGender('male');
    }
    setRandomCallPhase('idle');
    setRandomMatch(null);
    setRandomSecondsLeft(null);
    setRandomElapsedSeconds(0);
    setIsRandomExtended15Min(false);
    setIsRandomCallOpen(true);
    startRandomCallStream();
  };

  const handleExtendRandomFemaleCall = () => {
    if (!randomMatch || randomMatch.gender !== 'female') return;
    if (isAdminLoggedIn || isObmFreeUser) {
      setIsRandomExtended15Min(true);
      setRandomSecondsLeft(null);
      showToast(
        isAdminLoggedIn
          ? `Admin Free Watch: Unlimited video call with ${randomMatch.name} (no charge).`
          : `Free Watch (OBM): Unlimited video call with ${randomMatch.name} (libre at walang bayad).`,
        'success'
      );
      return;
    }
    if (loggedInModelId) {
      showToast('Only registered male users can avail the ₱150 / 15-minute call extension.', 'error');
      return;
    }
    if (!maleUser.isRegistered) {
      handleCloseRandomCall();
      setIsUserRegisterModalOpen(true);
      showToast('Please Sign Up or Log In as a User first to avail ₱150 (15 mins).', 'error');
      return;
    }
    if (maleUser.balanceCredit < 150) {
      if (randomMatch.modelRef) {
        setSelectedModel(randomMatch.modelRef);
      }
      handleCloseRandomCall();
      showToast(`Insufficient Credit Balance (₱${maleUser.balanceCredit}.00). Top up ₱150 via GCash to extend for 15 mins with ${randomMatch.name}!`, 'error');
      handleOpenGcashTopUp(150);
      return;
    }

    const nextVipExpiresAt = Date.now() + ONE_DAY_VIP_MS;
    const updatedBalance = maleUser.balanceCredit - 150;
    const updatedUser: MaleUser = {
      ...maleUser,
      balanceCredit: updatedBalance,
      hasVipPass: true,
      vipExpiresAt: nextVipExpiresAt
    };
    const normalized = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
    const nextUsers = registeredUsers.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized)
      ? registeredUsers.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized ? updatedUser : u)
      : [updatedUser, ...registeredUsers];

    setMaleUser(updatedUser);
    setRegisteredUsers(nextUsers);
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
      localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
      localStorage.setItem('chikas_vip_unlocked', 'true');
      localStorage.setItem('chikas_vip_expires_at', String(nextVipExpiresAt));
    } catch {}
    setVipExpiresAt(nextVipExpiresAt);
    setHasAvailVideoCall(true);
    setIsPreviewLockedModalOpen(false);

    if (randomMatch.modelRef) {
      const targetModelId = randomMatch.modelRef.id;
      setModelsList(prev => prev.map(m => m.id === targetModelId ? { ...m, balance: m.balance + 150 } : m));
    }

    setIsRandomExtended15Min(true);
    setRandomSecondsLeft(900); // 15 minutes = 900 seconds
    setRandomCallPhase('connected');
    startRandomCallStream();
    showToast(`Paid ₱150! Enjoy your 15-minute VIP Video Call with ${randomMatch.name}. Remaining Credit: ₱${updatedBalance}.00`, 'success');
  };

  // Isolated standalone promoter route check (?promoter=upload / ?ref=promoter / #promoter)
  const isPromoterStandalone = typeof window !== 'undefined' && (() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('promoter') === 'upload' || params.get('ref') === 'promoter' || window.location.hash === '#promoter';
  })();

  // Dynamic Shareable Promoter Upload Link pointing to isolated promoter landing page
  const promoterShareLink = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?promoter=upload`
    : '?promoter=upload';

  // Isolated standalone chikas.ph.com Yellow Live Dating Portal check (?site=chikas.ph.com / #chikas.ph.com)
  const isChikasDatingStandalone = typeof window !== 'undefined' && (() => {
    const params = new URLSearchParams(window.location.search);
    const siteParam = (params.get('site') || '').toLowerCase();
    return siteParam === 'chikas.ph.com' || window.location.hash.toLowerCase() === '#chikas.ph.com';
  })();

  const chikasDatingShareLink = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?site=chikas.ph.com`
    : '?site=chikas.ph.com';

  const [isChikasDatingOpen, setIsChikasDatingOpen] = useState(false);
  const [chikasPinayModels, setChikasPinayModels] = useState<ModelAccount[]>([]);

  useEffect(() => {
    if (!(isChikasDatingStandalone || isChikasDatingOpen) || chikasPinayModels.length > 0) return;
    let cancelled = false;
    (async () => {
      try {
        const [phBatch, pinayTagBatch] = await Promise.all([
          fetchModelsBatchWithFallback('limit=220&modelsCountry=ph&gender=female', 'ph'),
          fetchModelsBatchWithFallback('limit=110&tag=girls%2Fpinay&gender=female', '')
        ]);
        if (cancelled) return;
        const combined = [
          ...(Array.isArray(phBatch.data?.models) ? phBatch.data.models : []),
          ...(Array.isArray(pinayTagBatch.data?.models) ? pinayTagBatch.data.models : [])
        ];
        const seen = new Set<string>();
        const mapped: ModelAccount[] = [];
        for (const item of combined) {
          if (!item?.id || seen.has(item.id)) continue;
          seen.add(item.id);
          mapped.push(mapApiModelItem(item));
        }
        if (mapped.length > 0) {
          setChikasPinayModels(mapped);
        }
      } catch {}
    })();
    return () => {
      cancelled = true;
    };
  }, [isChikasDatingStandalone, isChikasDatingOpen, chikasPinayModels.length]);

  // Admin Video Ads Management for Endorsement & Promoter Payments
  const [videoAds, setVideoAds] = useState<{ id: string; title: string; adUrl: string; promoterName: string; rewardAmount: number; status: 'Active' | 'Pending Payment' }[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_video_ads');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdUrl, setNewAdUrl] = useState('');
  const [newAdPromoter, setNewAdPromoter] = useState('');
  const [newAdReward, setNewAdReward] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('chikas_video_ads', JSON.stringify(videoAds));
    } catch {}
  }, [videoAds]);

  useEffect(() => {
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(registeredUsers));
    } catch {}
  }, [registeredUsers]);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastNotice({ text, type });
  };

  useEffect(() => {
    if (!toastNotice) return;
    const timer = setTimeout(() => setToastNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [toastNotice]);

  useEffect(() => {
    try {
      localStorage.setItem('chikas_deleted_model_ids', JSON.stringify(deletedModelIds));
    } catch {}
  }, [deletedModelIds]);

  useEffect(() => {
    try {
      localStorage.setItem('chikas_models_list', JSON.stringify(modelsList));
    } catch {}
    if (modelsList.length > 0 && !modelsList.some(m => m.id === selectedModel.id)) {
      setSelectedModel(modelsList[0]);
    }
  }, [modelsList, selectedModel.id]);

  useEffect(() => {
    try {
      if (maleUser.isRegistered) {
        localStorage.setItem('chikas_active_male_user', JSON.stringify(maleUser));
      } else {
        localStorage.removeItem('chikas_active_male_user');
      }
    } catch {}
  }, [maleUser]);

  useEffect(() => {
    try {
      if (loggedInModelId) {
        localStorage.setItem('chikas_logged_in_model_id', loggedInModelId);
      } else {
        localStorage.removeItem('chikas_logged_in_model_id');
      }
    } catch {}
  }, [loggedInModelId]);

  // Sync Admin OBM ON/OFF switch, OBM approval status & user offline status with backend + cross-tab localStorage
  useEffect(() => {
    let active = true;
    const syncObmSwitch = async () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const uParam = maleUser.username ? `?username=${encodeURIComponent(maleUser.username)}` : '';
        const res = await fetchWithTimeout(`/api/obm-switch${uParam}`, { headers: { Accept: 'application/json' } }, 3000);
        if (!res.ok) return;
        const data = await res.json() as {
          obmModelsOnline?: boolean;
          userFound?: boolean;
          isAccountDisabled?: boolean;
          isObmApproved?: boolean;
        };
        if (active && !isTogglingObmSwitch && typeof data.obmModelsOnline === 'boolean') {
          const nextVal = data.obmModelsOnline;
          if (nextVal !== obmModelsOnline) {
            if (!nextVal && !isAdminLoggedIn && !loggedInModelId) {
              setActiveVideo(null);
              setIsVideoCallModalOpen(false);
              stopModelLiveStream();
              showToast('Admin Switch OFF: Naka-offline ang mga models at live streams.', 'error');
            } else if (nextVal && !isAdminLoggedIn && !loggedInModelId) {
              showToast('Admin Switch ON: Online na ulit ang mga models at live streams!', 'success');
            }
            setObmModelsOnline(nextVal);
            try {
              localStorage.setItem('chikas_obm_models_online', String(nextVal));
            } catch {}
          }
        }
        // Polling sync: only update if server explicitly has different status and it matches persisted backend state
        const serverApproved = isObmAccount
          ? Boolean(data.userFound === true && data.isObmApproved === true && !data.isAccountDisabled)
          : undefined;
        const currentApproved = Boolean(
          maleUser.isObmApproved === true &&
          maleUser.hasVipPass === true &&
          !maleUser.isAccountDisabled
        );
        const hasApprovalDiff =
          maleUser.isRegistered &&
          isObmAccount &&
          data.userFound === true &&
          typeof serverApproved === 'boolean' &&
          serverApproved !== currentApproved;
        const serverDisabled =
          data.userFound === true && typeof data.isAccountDisabled === 'boolean'
            ? data.isAccountDisabled
            : Boolean(maleUser.isAccountDisabled);
        const hasDisabledDiff =
          maleUser.isRegistered &&
          data.userFound === true &&
          typeof data.isAccountDisabled === 'boolean' &&
          data.isAccountDisabled !== Boolean(maleUser.isAccountDisabled);

        if (active && (hasApprovalDiff || hasDisabledDiff)) {
          const nextDisabled = serverDisabled;
          const nextApproved = isObmAccount ? Boolean(serverApproved) : maleUser.isObmApproved;

          setMaleUser(prev => {
            const updated: MaleUser = {
              ...prev,
              isAccountDisabled: nextDisabled,
              ...(isObmAccount
                ? { isObmApproved: nextApproved, hasVipPass: nextApproved }
                : {}),
            };
            try {
              localStorage.setItem('chikas_active_male_user', JSON.stringify(updated));
            } catch {}
            return updated;
          });

          if (isObmAccount) {
            const activeApproved = Boolean(nextApproved && !nextDisabled);
            setHasAvailVideoCall(activeApproved);
            try {
              if (activeApproved) {
                localStorage.setItem('chikas_vip_unlocked', 'true');
              } else {
                localStorage.removeItem('chikas_vip_unlocked');
                localStorage.removeItem('chikas_vip_expires_at');
              }
            } catch {}
            if (activeApproved && !currentApproved) {
              showToast('Na-approve na ng Admin ang iyong OBM account! Bukas na ang libreng panonood.', 'success');
            }
          }

          if (nextDisabled || (isObmAccount && nextApproved === false)) {
            setActiveVideo(null);
            setIsVideoCallModalOpen(false);
            stopModelLiveStream();
            if (hasDisabledDiff && nextDisabled) {
              showToast('Naka-OFF ang iyong account sa Admin Dashboard.', 'error');
            }
          }
        }
      } catch {}
    };
    void syncObmSwitch();
    const intervalId = window.setInterval(syncObmSwitch, 2500);
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'chikas_obm_models_online' && e.newValue !== null) {
        const nextVal = e.newValue !== 'false';
        setObmModelsOnline(nextVal);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('storage', onStorage);
    };
  }, [obmModelsOnline, isTogglingObmSwitch, isObmAccount, maleUser.isRegistered, maleUser.username, maleUser.isAccountDisabled, maleUser.isObmApproved, maleUser.hasVipPass]);

  // Ensure restricted accounts (e.g. obm.nhess and OBM users) can never open or inherit the Admin Dashboard
  useEffect(() => {
    if (!isAdminBlockedUser) return;
    if (isAdminLoggedIn) setIsAdminLoggedIn(false);
    if (isAdminDashboardOpen) setIsAdminDashboardOpen(false);
    if (isAdminLoginModalOpen) setIsAdminLoginModalOpen(false);
    if (isChikasLogoMenuOpen) setIsChikasLogoMenuOpen(false);
    try {
      localStorage.removeItem('chikas_admin_logged_in');
    } catch {}
  }, [isAdminBlockedUser, isAdminLoggedIn, isAdminDashboardOpen, isAdminLoginModalOpen, isChikasLogoMenuOpen]);

  const getClientDeletedUsernames = (): Set<string> => {
    try {
      const raw = localStorage.getItem('chikas_deleted_usernames');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) {
          return new Set(arr.map(s => String(s).trim().toLowerCase()));
        }
      }
    } catch {}
    return new Set();
  };

  const addClientDeletedUsername = (normUsername: string) => {
    if (!normUsername) return;
    try {
      const set = getClientDeletedUsernames();
      set.add(normUsername.trim().toLowerCase());
      localStorage.setItem('chikas_deleted_usernames', JSON.stringify(Array.from(set)));
    } catch {}
  };

  // Apply low-end Android CSS fast-path once on mount + migrate legacy local users to persistent server storage
  useEffect(() => {
    if (typeof document !== 'undefined' && lowEndHardware) {
      document.documentElement.classList.add('low-end-device');
    }
    const migrateLocalUsers = async () => {
      try {
        const stored = localStorage.getItem('chikas_registered_users');
        if (!stored) return;
        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed) || parsed.length === 0) return;
        const deletedSet = getClientDeletedUsernames();
        const validUsers = parsed.filter((u: MaleUser) => {
          const norm = (u?.username || '').trim().replace(/^@/, '').toLowerCase();
          return norm && !deletedSet.has(norm);
        });
        if (validUsers.length === 0) return;
        const dev = await getDeviceInfoAsync();
        await fetchWithTimeout(
          '/api/users/migrate-local',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              users: validUsers,
              deviceName: dev.deviceName,
              appMode: dev.appMode,
            }),
          },
          5000
        );
      } catch {}
    };
    void migrateLocalUsers();
    window.addEventListener('online', migrateLocalUsers);
    return () => {
      window.removeEventListener('online', migrateLocalUsers);
    };
  }, [lowEndHardware]);

  // Live Online Presence Heartbeat (tracks online user count + phone/device model for Admin Dashboard)
  useEffect(() => {
    let active = true;
    const sendHeartbeat = async () => {
      if (!active) return;
      if (typeof document !== 'undefined' && document.hidden) return;
      try {
        const dev = await getDeviceInfoAsync();
        await fetchWithTimeout(
          '/api/presence/heartbeat',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sessionId: clientSessionIdRef.current,
              username: maleUser.isRegistered ? maleUser.username : '',
              fullName: maleUser.isRegistered ? maleUser.fullName : 'Guest',
              isRegistered: Boolean(maleUser.isRegistered),
              deviceName: dev.deviceName,
              appMode: dev.appMode,
            }),
          },
          4000
        );
      } catch {}
    };

    void sendHeartbeat();
    const timer = window.setInterval(sendHeartbeat, 18000);
    const onVisChange = () => {
      if (!document.hidden) void sendHeartbeat();
    };
    const onPageExit = () => {
      try {
        if (navigator.sendBeacon) {
          const blob = new Blob(
            [JSON.stringify({ sessionId: clientSessionIdRef.current })],
            { type: 'application/json' }
          );
          navigator.sendBeacon('/api/presence/offline', blob);
        }
      } catch {}
    };
    document.addEventListener('visibilitychange', onVisChange);
    window.addEventListener('pagehide', onPageExit);

    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisChange);
      window.removeEventListener('pagehide', onPageExit);
    };
  }, [maleUser.isRegistered, maleUser.username, maleUser.fullName]);

  // Sync logged-in user's credit, tokens, profile pic & VIP state to server so they never lose balances across app/browser
  useEffect(() => {
    if (!maleUser.isRegistered || !maleUser.username.trim()) return;
    const timer = window.setTimeout(() => {
      const dev = getDeviceInfoSync();
      void fetchWithTimeout(
        '/api/users/sync',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: maleUser.username,
            balanceCredit: maleUser.balanceCredit,
            tokens: maleUser.tokens ?? 0,
            profilePic: maleUser.profilePic || '',
            hasVipPass: maleUser.hasVipPass,
            vipExpiresAt: maleUser.vipExpiresAt,
            deviceName: dev.deviceName,
            appMode: dev.appMode,
          }),
        },
        4500
      ).catch(() => {});
    }, 600);
    return () => window.clearTimeout(timer);
  }, [
    maleUser.isRegistered,
    maleUser.username,
    maleUser.balanceCredit,
    maleUser.tokens,
    maleUser.profilePic,
    maleUser.hasVipPass,
    maleUser.vipExpiresAt,
  ]);

  const fetchAdminUsersAndPresence = async () => {
    try {
      const res = await fetchWithTimeout('/api/admin/users', { headers: { Accept: 'application/json' } }, 5000);
      if (!res.ok) return;
      const data = (await res.json()) as {
        users?: MaleUser[];
        onlineSummary?: AdminOnlineSummary;
      };
      if (Array.isArray(data?.users)) {
        const deletedSet = getClientDeletedUsernames();
        const nowTs = Date.now();
        setAdminServerUsers(() => {
          const map = new Map<string, MaleUser>();
          for (const u of data.users!) {
            const norm = u.username.trim().replace(/^@/, '').toLowerCase();
            if (!norm || deletedSet.has(norm)) continue;
            const lock = adminStatusLockRef.current.get(norm);
            if (lock && lock.expiresAt > nowTs) {
              map.set(norm, {
                ...u,
                isAccountDisabled: lock.isAccountDisabled,
                ...(typeof lock.isObmApproved === 'boolean'
                  ? { isObmApproved: lock.isObmApproved, hasVipPass: lock.isObmApproved }
                  : {}),
              });
            } else {
              if (lock) adminStatusLockRef.current.delete(norm);
              map.set(norm, u);
            }
          }
          // Also retain any local registered users not yet synced to server (excluding deleted)
          for (const lu of registeredUsers) {
            const norm = lu.username.trim().replace(/^@/, '').toLowerCase();
            if (norm && !deletedSet.has(norm) && !map.has(norm)) {
              map.set(norm, lu);
            }
          }
          return Array.from(map.values());
        });
      }
      if (data.onlineSummary) {
        setAdminOnlineSummary(data.onlineSummary);
      }
    } catch {}
  };

  useEffect(() => {
    if (!isAdminDashboardOpen || !isAdminLoggedIn || isAdminBlockedUser) return;
    void fetchAdminUsersAndPresence();
    const timer = window.setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        void fetchAdminUsersAndPresence();
      }
    }, 8000);
    return () => window.clearInterval(timer);
  }, [isAdminDashboardOpen, isAdminLoggedIn, isAdminBlockedUser]);

  // Immediately close active model stream or female call when Admin flips OBM switch OFF
  useEffect(() => {
    if (!isObmOfflineMode) return;
    if (activeVideo) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setActiveVideo(null);
      setIsGiftDrawerOpen(false);
    }
    setIsVideoCallModalOpen(false);
    if (randomCallPhase === 'connected' && randomMatch?.gender === 'female') {
      stopRandomCallStream();
      setRandomMatch(null);
      setRandomCallPhase('idle');
    }
  }, [isObmOfflineMode, activeVideo, randomCallPhase, randomMatch]);

  const handleToggleObmModelsSwitch = async (forcedState?: boolean) => {
    if (isTogglingObmSwitch) return;
    const nextOnline = typeof forcedState === 'boolean' ? forcedState : !obmModelsOnline;
    setObmModelsOnline(nextOnline);
    try {
      localStorage.setItem('chikas_obm_models_online', String(nextOnline));
    } catch {}
    setIsTogglingObmSwitch(true);
    try {
      await fetchWithTimeout(
        '/api/obm-switch',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ obmModelsOnline: nextOnline }),
        },
        4500
      );
    } catch {} finally {
      setIsTogglingObmSwitch(false);
    }
    showToast(
      nextOnline
        ? 'OBM Switch ON: Online na ulit ang live ng lahat ng models.'
        : 'OBM Switch OFF: Naka-offline na ang live ng mga models (kita pa rin sa Home Page pero hindi mabubuksan ang live).',
      nextOnline ? 'success' : 'error'
    );
  };

  const isTrialLocked = Boolean(!hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn);

  useEffect(() => {
    try {
      if (hasAvailVideoCall) {
        localStorage.setItem('chikas_vip_unlocked', 'true');
        if (vipExpiresAt) {
          localStorage.setItem('chikas_vip_expires_at', String(vipExpiresAt));
        }
      } else {
        localStorage.removeItem('chikas_vip_unlocked');
        localStorage.removeItem('chikas_vip_expires_at');
      }
    } catch {}
  }, [hasAvailVideoCall, vipExpiresAt]);

  // Enforce 1-day (24-hour) Free Live expiration after user has availed (never expires for approved OBM free accounts)
  useEffect(() => {
    if (!hasAvailVideoCall || !vipExpiresAt || loggedInModelId || isObmFreeUser) return;
    const remainingMs = vipExpiresAt - Date.now();
    const expireVipPass = () => {
      try {
        localStorage.removeItem('chikas_vip_unlocked');
        localStorage.removeItem('chikas_vip_expires_at');
      } catch {}
      setHasAvailVideoCall(false);
      setVipExpiresAt(null);
      setActiveVideo(null);
      setToastNotice({
        text: 'Natapos na ang 1-Day Free Live access. Mag-avail ulit sa model para magbukas muli.',
        type: 'error',
      });
    };
    if (remainingMs <= 0) {
      expireVipPass();
      return;
    }
    const timeoutId = window.setTimeout(expireVipPass, Math.min(remainingMs, 2147483647));
    return () => window.clearTimeout(timeoutId);
  }, [hasAvailVideoCall, vipExpiresAt, loggedInModelId, isObmFreeUser]);

  const openModelStream = (video: VideoItem, preferredModel?: ModelAccount) => {
    if (isObmPendingApproval) {
      setActiveVideo(null);
      showToast(
        '⏳ Pending Admin Approval: Hintayin munang i-approve ng Admin ang iyong OBM account bago makapanood ng live.',
        'error'
      );
      return;
    }
    if (isObmOfflineMode) {
      setActiveVideo(null);
      showToast(
        isAccountDisabled
          ? 'Naka-OFF ang iyong account sa Admin Dashboard — naka-offline ang live ng mga models.'
          : 'Naka-offline muna ang live ng model na ito (Admin Switch OFF).',
        'error'
      );
      return;
    }
    const matchedModel =
      preferredModel ||
      modelsList.find(
        (m) =>
          m.stageName.toLowerCase() === video.creator.toLowerCase() ||
          m.realName.toLowerCase() === video.creator.toLowerCase()
      ) ||
      externalModelsList.find(
        (m) => m.stageName.toLowerCase() === video.creator.toLowerCase()
      );

    if (video.isPrivateModel && !hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn) {
      handleAvailVideoCall(matchedModel);
      return;
    }

    if (isTrialLocked) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setActiveVideo(null);
      setLockedTargetModel(matchedModel || null);
      setIsPreviewLockedModalOpen(true);
      showToast(
        !maleUser.isRegistered
          ? 'Mag-register at mag-avail muna bago makapanood ng live!'
          : 'Mag-avail muna sa model (₱150 / ₱500) bago makapanood ng live!',
        'error'
      );
      return;
    }

    setActiveVideo(video);
  };

  const handleAddVideoAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdTitle || !newAdUrl) {
      showToast('Please fill in Ad Title and Video Ad URL / Link.', 'error');
      return;
    }
    const newAd = {
      id: 'ad_' + Date.now(),
      title: newAdTitle,
      adUrl: newAdUrl,
      promoterName: newAdPromoter || 'Independent Promoter',
      rewardAmount: parseFloat(newAdReward) || 500,
      status: 'Active' as const
    };
    setVideoAds([newAd, ...videoAds]);
    setNewAdTitle('');
    setNewAdUrl('');
    setNewAdPromoter('');
    setNewAdReward('');
    showToast('Video Ad Link successfully uploaded/submitted for site endorsement!', 'success');
  };

  // Promoter Endorsement Portal State
  const [isPromoterPortalOpen, setIsPromoterPortalOpen] = useState(false);
  const [promoterSubmissions, setPromoterSubmissions] = useState<{
    id: string;
    promoterName: string;
    gcashNumber: string;
    duration: '2m' | '6m' | '10m' | '30s' | '1m';
    reward: number;
    videoUrl: string;
    videoFileName?: string;
    status: 'Pending GCash Payout' | 'Paid';
    date: string;
  }[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_promoter_submissions');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('chikas_promoter_submissions', JSON.stringify(promoterSubmissions));
    } catch {}
  }, [promoterSubmissions]);

  // Auto-open Cash-In (?cashin=gcash) or Model Registration (?register=model)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('cashin') === 'gcash') {
        const amtParam = parseInt(params.get('amount') || '150', 10);
        if (amtParam >= 50) setGcashTopUpAmount(String(amtParam));
        setIsAgeVerified(true);
        setIsGcashSyncModalOpen(true);
      }
      if (params.get('register') === 'model' || params.get('apply') === 'model') {
        setIsAgeVerified(true);
        setIsModelRegisterModalOpen(true);
      }
    }
    void fetchExternalDicts();
    fetchWithTimeout('/api/app-file', {}, 5000)
      .then(r => r.json())
      .then(d => { if (d?.appFile) setUploadedAppFile(d.appFile); })
      .catch(() => {});
    const syncTimer = window.setTimeout(() => {
      void syncAllExternalModels();
    }, 60);
    const handleBackOnline = () => {
      void fetchExternalDicts();
      void syncAllExternalModels();
    };
    window.addEventListener('online', handleBackOnline);
    return () => {
      window.clearTimeout(syncTimer);
      window.removeEventListener('online', handleBackOnline);
      try {
        syncAbortControllerRef.current?.abort();
      } catch {}
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const uploadChunkXhr = (
    chunkBlob: Blob,
    uploadId: string,
    fileName: string,
    chunkIndex: number,
    totalChunks: number,
    totalSize: number
  ): Promise<{ ok: boolean; completed?: boolean; appFile?: typeof uploadedAppFile; error?: string }> => {
    return new Promise((resolve) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/upload-app-file-chunk', true);
      xhr.timeout = 90000;

      xhr.onload = () => {
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({ ok: true, completed: data.completed, appFile: data.appFile });
          } else {
            resolve({ ok: false, error: data.error || `HTTP ${xhr.status}` });
          }
        } catch {
          resolve({ ok: false, error: `Invalid server response (${xhr.status})` });
        }
      };

      xhr.onerror = () => {
        resolve({ ok: false, error: 'Connection interrupted' });
      };

      xhr.ontimeout = () => {
        resolve({ ok: false, error: 'Upload timeout' });
      };

      const fd = new FormData();
      fd.append('chunk', chunkBlob, `${fileName}.part`);
      fd.append('uploadId', uploadId);
      fd.append('fileName', fileName);
      fd.append('chunkIndex', String(chunkIndex));
      fd.append('totalChunks', String(totalChunks));
      fd.append('totalSize', String(totalSize));

      xhr.send(fd);
    });
  };

  const uploadAppFileWithChunks = async (file: File) => {
    setIsUploadingAppFile(true);
    const CHUNK_SIZE = 2 * 1024 * 1024; // 2 MB chunks (ultra-stable on mobile networks & VPN)
    const totalChunks = Math.ceil(file.size / CHUNK_SIZE);
    const uploadId = `up_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const totalMb = (file.size / (1024 * 1024)).toFixed(1);

    setUploadAppFileProgress({
      percent: 0,
      statusText: `Simula ng upload para sa ${file.name} (${totalMb} MB)...`,
    });

    try {
      for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
        const start = chunkIndex * CHUNK_SIZE;
        const end = Math.min(start + CHUNK_SIZE, file.size);
        const chunkBlob = file.slice(start, end);

        let retryCount = 0;
        let success = false;
        let lastError = '';

        while (retryCount < 5 && !success) {
          const result = await uploadChunkXhr(
            chunkBlob,
            uploadId,
            file.name,
            chunkIndex,
            totalChunks,
            file.size
          );

          if (result.ok) {
            if (result.completed && result.appFile) {
              setUploadedAppFile(result.appFile);
              showToast(`Matagumpay na nai-upload ang ${result.appFile.name}! Maaari na itong ma-download ng mga user.`, 'success');
              setUploadAppFileProgress(null);
              setIsUploadingAppFile(false);
              return;
            }
            success = true;
          } else {
            retryCount++;
            lastError = result.error || 'Glitch sa koneksyon';
            if (retryCount < 5) {
              setUploadAppFileProgress({
                percent: Math.round((chunkIndex / totalChunks) * 100),
                statusText: `Nire-retry ang bahagi ${chunkIndex + 1}/${totalChunks}... (attempt ${retryCount + 1})`,
              });
              await new Promise(r => setTimeout(r, 1200 * retryCount));
            }
          }
        }

        if (!success) {
          throw new Error(lastError || `Nabigo sa bahagi ${chunkIndex + 1} ng ${totalChunks}`);
        }

        const uploadedMb = (end / (1024 * 1024)).toFixed(1);
        const percent = Math.min(99, Math.round(((chunkIndex + 1) / totalChunks) * 100));
        setUploadAppFileProgress({
          percent,
          statusText: `Nag-uuupload: ${uploadedMb} MB / ${totalMb} MB (${percent}%)`,
        });
      }
    } catch (err: unknown) {
      console.error('App file upload failed:', err);
      const msg = err instanceof Error ? err.message : 'Network error';
      showToast(`Upload status: ${msg}. Subukan muli o maglagay ng direct link sa ibaba.`, 'error');
      setUploadAppFileProgress(null);
    } finally {
      setIsUploadingAppFile(false);
    }
  };

  const handleSaveDirectAppUrl = async () => {
    if (!customDirectAppUrl.trim()) {
      showToast('Paki-lagay ang valid download link (hal. Google Drive, MediaFire, o direct APK link).', 'error');
      return;
    }
    try {
      const res = await fetch('/api/set-app-file-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: customDirectAppUrl.trim(),
          name: customDirectAppName.trim() || 'CHIKAS_App.apk',
          size: 'Cloud APK',
        }),
      });
      const data = await res.json();
      if (res.ok && data?.appFile) {
        setUploadedAppFile(data.appFile);
        showToast('Direct app download link matagumpay na nai-save!', 'success');
        setCustomDirectAppUrl('');
      } else {
        showToast(data.error || 'Nabigong i-save ang download link.', 'error');
      }
    } catch {
      showToast('Nabigong i-save ang download link.', 'error');
    }
  };

  const handleDeleteAppFile = async () => {
    try {
      const res = await fetch('/api/delete-app-file', { method: 'POST' });
      if (res.ok) {
        setUploadedAppFile(null);
        showToast('Tinanggal ang app file.', 'success');
      }
    } catch {}
  };

  const [promoterForm, setPromoterForm] = useState({
    promoterName: '',
    gcashNumber: '',
    duration: '2m' as '2m' | '6m' | '10m',
    videoUrl: '',
    videoFileName: ''
  });

  const getPromoterRewardAmount = (dur: string) => {
    if (dur === '10m') return 1000;
    if (dur === '6m') return 750;
    if (dur === '2m') return 360;
    if (dur === '1m') return 100;
    return 50;
  };

  const getPromoterDurationLabel = (dur: string) => {
    if (dur === '10m') return '10 Minutes (₱1,000)';
    if (dur === '6m') return '6 Minutes (₱750)';
    if (dur === '2m') return '2 Minutes (₱360)';
    if (dur === '1m') return '1 Minute (₱100)';
    return '30 Seconds (₱50)';
  };

  const pushAdminNotification = (
    category: AdminNotificationItem['category'],
    title: string,
    message: string,
    amount?: number,
    extra?: { imageUrl?: string; profilePicUrl?: string }
  ) => {
    const newNotif: AdminNotificationItem = {
      id: 'adm_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      category,
      title,
      message,
      amount,
      imageUrl: extra?.imageUrl,
      profilePicUrl: extra?.profilePicUrl,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false
    };
    setAdminNotifications(prev => {
      const next = [newNotif, ...prev].slice(0, 50);
      try {
        localStorage.setItem('chikas_admin_notifications', JSON.stringify(next));
      } catch {}
      return next;
    });
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const ch = new BroadcastChannel('chikas_admin_notif_channel');
        ch.postMessage(newNotif);
        ch.close();
      } catch {}
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`CHIKAS.PH Admin — ${title}`, { body: message });
      } catch {}
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem('chikas_admin_notifications', JSON.stringify(adminNotifications));
    } catch {}
  }, [adminNotifications]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'chikas_admin_notifications' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setAdminNotifications(parsed);
        } catch {}
      }
    };
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('chikas_admin_notif_channel');
      channel.onmessage = (event) => {
        const item = event.data as AdminNotificationItem | undefined;
        if (!item?.id) return;
        setAdminNotifications(prev => prev.some(n => n.id === item.id) ? prev : [item, ...prev].slice(0, 50));
      };
    }
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      channel?.close();
    };
  }, []);

  const activeSiteTheme = useMemo(() => getSiteThemeById(activeThemeId), [activeThemeId]);
  const effectiveSiteLayout: ThemeLayoutVariant = layoutOverride || activeSiteTheme.layoutVariant;

  // Apply selected theme tokens to CSS variables & root attributes
  useEffect(() => {
    const root = document.documentElement;
    const c = activeSiteTheme.colors;
    root.style.setProperty('--theme-bg', c.bg);
    root.style.setProperty('--theme-bg-solid', c.bgSolid);
    root.style.setProperty('--theme-header', c.headerBg);
    root.style.setProperty('--theme-surface', c.surface);
    root.style.setProperty('--theme-surface-alt', c.surfaceAlt);
    root.style.setProperty('--theme-border', c.border);
    root.style.setProperty('--theme-text', c.text);
    root.style.setProperty('--theme-muted', c.textMuted);
    root.style.setProperty('--theme-accent', c.accent);
    root.style.setProperty('--theme-accent2', c.accent2);
    root.style.setProperty('--theme-accent3', c.accent3);
    root.style.setProperty('--theme-cta-text', c.ctaText);
    root.style.setProperty('--theme-cta-gradient', c.ctaGradient);
    root.style.setProperty('--theme-banner-gradient', c.bannerGradient);
    if (activeSiteTheme.mode === 'light') {
      root.classList.remove('dark');
    } else {
      root.classList.add('dark');
    }
    try {
      localStorage.setItem('chikas_site_theme_id', activeSiteTheme.id);
      if (layoutOverride) {
        localStorage.setItem('chikas_site_layout_override', layoutOverride);
      } else {
        localStorage.removeItem('chikas_site_layout_override');
      }
    } catch {}
  }, [activeSiteTheme, layoutOverride]);

  // Sync saved website theme from server on initial load
  useEffect(() => {
    let mounted = true;
    fetch('/api/site-theme')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!mounted || !data || typeof data.themeId !== 'string') return;
        const localSaved = (() => {
          try {
            return localStorage.getItem('chikas_site_theme_id');
          } catch {
            return null;
          }
        })();
        if (!localSaved && SITE_DESIGN_THEMES.some((t) => t.id === data.themeId)) {
          setActiveThemeId(data.themeId);
          setLayoutOverride(
            typeof data.layoutOverride === 'string' && data.layoutOverride in LAYOUT_VARIANT_LABELS
              ? (data.layoutOverride as ThemeLayoutVariant)
              : null
          );
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleApplySiteTheme = (nextThemeId: string, clearLayout = false) => {
    const nextLayout = clearLayout ? null : layoutOverride;
    setActiveThemeId(nextThemeId);
    if (clearLayout) {
      setLayoutOverride(null);
    }
    const chosen = getSiteThemeById(nextThemeId);
    fetch('/api/site-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ themeId: nextThemeId, layoutOverride: nextLayout }),
    }).catch(() => {});
    showToast(`Theme updated: ${chosen.number}. ${chosen.name} (${chosen.layoutLabel})`, 'success');
  };

  const handleApplyLayoutOverride = (nextLayout: ThemeLayoutVariant | null) => {
    setLayoutOverride(nextLayout);
    fetch('/api/site-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ themeId: activeThemeId, layoutOverride: nextLayout }),
    }).catch(() => {});
    showToast(
      nextLayout
        ? `Layout switched to: ${LAYOUT_VARIANT_LABELS[nextLayout]}`
        : `Restored preset layout: ${activeSiteTheme.layoutLabel}`,
      'success'
    );
  };

  const handleQuickSwitchLayout = (nextLayout: ThemeLayoutVariant) => {
    if (isAdminLoggedIn && !isAdminBlockedUser) {
      handleApplyLayoutOverride(nextLayout);
    } else {
      setLayoutOverride(nextLayout);
      showToast(`Layout: ${LAYOUT_VARIANT_LABELS[nextLayout]}`, 'success');
    }
  };

  const handleSelectAdminTab = (tab: AdminTab) => {
    setAdminActiveTab(tab);
    const categoryMap: Partial<Record<AdminTab, AdminNotificationItem['category']>> = {
      users: 'obm_approval',
      models: 'model_register',
      model_withdrawals: 'model_withdrawal',
      user_cashin: 'user_cashin',
      promoters: 'promoter'
    };
    const cat = categoryMap[tab];
    if (cat) {
      setAdminNotifications(prev => prev.map(n => n.category === cat ? { ...n, isRead: true } : n));
    }
  };

  const handlePromoterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoterForm.promoterName.trim() || !promoterForm.gcashNumber.trim() || !promoterForm.videoUrl.trim()) {
      showToast('Please enter your GCash Name, GCash Mobile Number, and upload your promotional video.', 'error');
      return;
    }
    const reward = getPromoterRewardAmount(promoterForm.duration);
    const newSub = {
      id: 'sub_' + Date.now(),
      promoterName: promoterForm.promoterName.trim(),
      gcashNumber: promoterForm.gcashNumber.trim(),
      duration: promoterForm.duration,
      reward: reward,
      videoUrl: promoterForm.videoUrl.trim(),
      videoFileName: promoterForm.videoFileName,
      status: 'Pending GCash Payout' as const,
      date: new Date().toISOString().split('T')[0]
    };
    setPromoterSubmissions([newSub, ...promoterSubmissions]);
    pushAdminNotification(
      'promoter',
      'New Promoter Video Upload',
      `${newSub.promoterName} (GCash: ${newSub.gcashNumber}) submitted a ${getPromoterDurationLabel(newSub.duration)} promotional video for ₱${reward.toLocaleString()}.00 payout.`,
      reward
    );
    setPromoterForm({ promoterName: '', gcashNumber: '', duration: '2m', videoUrl: '', videoFileName: '' });
    showToast(`Video submitted successfully! Pending GCash payout of ₱${reward.toLocaleString()}.00 after Admin review.`, 'success');
  };

  const [likesCount, setLikesCount] = useState(45200);
  const [hasLiked, setHasLiked] = useState(false);
  const [comments, setComments] = useState([
    { id: 1, user: 'JohnDoe_PH', text: 'Great layout! All live models are visible right away on screen.', time: '1 hour ago' },
    { id: 2, user: 'Mark_Gamer', text: 'CHIKAS.PH is awesome!', time: '3 hours ago' },
  ]);
  const [newComment, setNewComment] = useState('');

  // Logo click handler: Admin icon dropdown when logged in, 5-click Easter egg otherwise (blocked for obm.nhess / OBM users)
  const handleLogoClick = () => {
    if (isAdminBlockedUser) {
      setLogoClicks(0);
      setIsAdminLoginModalOpen(false);
      setIsAdminDashboardOpen(false);
      setIsChikasLogoMenuOpen(false);
      return;
    }
    if (isAdminLoggedIn) {
      setLogoClicks(0);
      setIsChikasLogoMenuOpen(prev => !prev);
      return;
    }
    const nextClicks = logoClicks + 1;
    setLogoClicks(nextClicks);
    if (nextClicks >= 5) {
      setLogoClicks(0);
      setAuthError('');
      setIsAdminLoginModalOpen(true);
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (isAdminBlockedUser) {
      setAdminPasswordInput('');
      setIsAdminLoginModalOpen(false);
      setIsAdminDashboardOpen(false);
      showToast(`Hindi pinapayagan ang @${maleUser.username} na magbukas ng Admin Dashboard.`, 'error');
      return;
    }
    if (adminPasswordInput === '122792Edwin') {
      setIsAdminLoggedIn(true);
      setIsAgeVerified(true);
      setIsChikasLogoMenuOpen(false);
      try {
        localStorage.setItem('chikas_admin_logged_in', 'true');
        localStorage.setItem('chikas_age_verified', 'true');
      } catch {}
      setIsAdminLoginModalOpen(false);
      setIsAdminDashboardOpen(true);
      setAdminPasswordInput('');
      showToast('Admin Login Successful! Libreng panonood ng lahat ng synced models ay naka-activate.', 'success');
    } else {
      setAuthError('Incorrect Admin Password!');
    }
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setIsAdminDashboardOpen(false);
    setIsChikasLogoMenuOpen(false);
    setAdminWatchModel(null);
    setAdminPasswordInput('');
    setAuthError('');
    try {
      localStorage.removeItem('chikas_admin_logged_in');
    } catch {}
    showToast('Admin Logged Out successfully!', 'success');
  };

  const applyPaymentNotificationCredit = (targetUsername: string, amount: number, modelName: string, notifId: string, refNo?: string, receiptUrl?: string) => {
    if (processedNotifIdsRef.current.has(notifId)) return;
    processedNotifIdsRef.current.add(notifId);

    const normTarget = targetUsername.trim().replace(/^@/, '').toLowerCase();

    setRegisteredUsers(prev => {
      const next = prev.map(u => {
        if (u.username.trim().replace(/^@/, '').toLowerCase() === normTarget) {
          return { ...u, balanceCredit: u.balanceCredit + amount };
        }
        return u;
      });
      try {
        localStorage.setItem('chikas_registered_users', JSON.stringify(next));
      } catch {}
      return next;
    });

    setMaleUser(prev => {
      if (prev.isRegistered && prev.username.trim().replace(/^@/, '').toLowerCase() === normTarget) {
        const updatedUser = { ...prev, balanceCredit: prev.balanceCredit + amount };
        try {
          localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
        } catch {}
        return updatedUser;
      }
      return prev;
    });

    setPendingGcashPayments(prev => {
      const exists = prev.some(p => p.id === notifId);
      const next = exists
        ? prev.map(p => p.id === notifId ? { ...p, amount, refNo: refNo || p.refNo, receiptUrl: receiptUrl || p.receiptUrl, status: 'Paid & Credited' as const } : p)
        : [
            {
              id: notifId,
              username: targetUsername,
              amount,
              modelName,
              gcashNumber: maleUser.gcashNumber || 'GCash',
              refNo: refNo || 'QR-AUTO',
              receiptUrl: receiptUrl || '',
              status: 'Paid & Credited' as const,
              createdAt: new Date().toLocaleTimeString()
            },
            ...prev
          ];
      try {
        localStorage.setItem('chikas_pending_gcash_payments', JSON.stringify(next));
      } catch {}
      return next;
    });

    setIsGcashSyncModalOpen(false);
    showToast(`✅ GCash payment approved! ₱${amount}.00 credited to user balance successfully.`, 'success');
  };

  useEffect(() => {
    try {
      localStorage.setItem('chikas_pending_gcash_payments', JSON.stringify(pendingGcashPayments));
    } catch {}
  }, [pendingGcashPayments]);

  const clearCashInQueryParam = () => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.has('cashin') || params.has('amount')) {
      params.delete('cashin');
      params.delete('amount');
      const nextSearch = params.toString();
      const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);
    }
  };

  const handleCloseCashInModal = () => {
    setIsGcashSyncModalOpen(false);
    clearCashInQueryParam();
  };

  const handleBackToHomeFromCashIn = () => {
    setIsGcashSyncModalOpen(false);
    setIsVideoCallModalOpen(false);
    clearCashInQueryParam();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenGcashTopUp = (presetAmount?: number) => {
    if (!maleUser.isRegistered) {
      setIsUserRegisterModalOpen(true);
      return;
    }
    if (presetAmount) {
      setGcashTopUpAmount(String(presetAmount));
    }
    setGcashPayError('');
    setIsGcashSyncModalOpen(true);
  };

  // Compress uploaded image or video frame to persistent compact JPEG Data URL for localStorage
  const compressImageToDataUrl = (fileOrSource: File | HTMLVideoElement, maxSize = 640): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (fileOrSource instanceof HTMLVideoElement) {
        const vw = fileOrSource.videoWidth || 640;
        const vh = fileOrSource.videoHeight || 480;
        const scale = Math.min(1, maxSize / Math.max(vw, vh));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vw * scale);
        canvas.height = Math.round(vh * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(fileOrSource, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result || ''));
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        img.onerror = () => resolve(String(reader.result || ''));
        img.src = String(reader.result || '');
      };
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(fileOrSource);
    });
  };

  const stopLiveScanCamera = () => {
    if (liveScanStreamRef.current) {
      liveScanStreamRef.current.getTracks().forEach(t => t.stop());
      liveScanStreamRef.current = null;
    }
    if (liveScanVideoRef.current) {
      liveScanVideoRef.current.srcObject = null;
    }
    setIsLiveScanCameraActive(false);
  };

  useEffect(() => {
    if (isModelRegisterModalOpen && isLiveScanCameraActive && liveScanVideoRef.current && liveScanStreamRef.current) {
      liveScanVideoRef.current.srcObject = liveScanStreamRef.current;
    }
  }, [isModelRegisterModalOpen, isLiveScanCameraActive]);

  useEffect(() => {
    if (!isModelRegisterModalOpen) {
      stopLiveScanCamera();
      setLiveScanCameraError('');
    }
  }, [isModelRegisterModalOpen]);

  const handleStartLiveScanCamera = async () => {
    setLiveScanCameraError('');
    stopLiveScanCamera();
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setLiveScanCameraError('Camera API is not available in this browser. Please upload a live selfie photo instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'user' } },
        audio: false
      });
      liveScanStreamRef.current = stream;
      setIsLiveScanCameraActive(true);
      setTimeout(() => {
        if (liveScanVideoRef.current) {
          liveScanVideoRef.current.srcObject = stream;
        }
      }, 50);
    } catch {
      setLiveScanCameraError('Camera access was denied or unavailable. Please allow camera access or upload a live selfie photo below.');
    }
  };

  const handleCaptureLiveScan = async () => {
    if (!liveScanVideoRef.current) return;
    try {
      const dataUrl = await compressImageToDataUrl(liveScanVideoRef.current, 600);
      setModelForm(prev => ({ ...prev, liveScanPic: dataUrl }));
      stopLiveScanCamera();
      showToast('Live Scan Verification Picture captured!', 'success');
    } catch {
      setLiveScanCameraError('Could not capture live scan image. Please try again or upload a photo.');
    }
  };

  const stopModelLiveStream = () => {
    if (modelLiveStreamRef.current) {
      modelLiveStreamRef.current.getTracks().forEach(track => track.stop());
      modelLiveStreamRef.current = null;
    }
    if (modelLiveVideoRef.current) {
      modelLiveVideoRef.current.srcObject = null;
    }
    setIsModelLiveBroadcast(false);
    setLiveCameraError('');
  };

  useEffect(() => {
    if (isModelDashboardOpen && isModelLiveBroadcast && modelLiveVideoRef.current && modelLiveStreamRef.current) {
      modelLiveVideoRef.current.srcObject = modelLiveStreamRef.current;
    }
  }, [isModelDashboardOpen, isModelLiveBroadcast]);

  useEffect(() => {
    return () => {
      if (modelLiveStreamRef.current) {
        modelLiveStreamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startModelCameraStream = async (facingOverride?: 'user' | 'environment') => {
    const targetFacing = facingOverride || modelCameraFacing;
    setLiveCameraError('');
    if (modelLiveStreamRef.current) {
      modelLiveStreamRef.current.getTracks().forEach(track => track.stop());
      modelLiveStreamRef.current = null;
    }
    if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: targetFacing } },
            audio: true
          });
        } catch {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        }
        modelLiveStreamRef.current = stream;
        if (modelLiveVideoRef.current) {
          modelLiveVideoRef.current.srcObject = stream;
        }
      } catch {
        setLiveCameraError('Your Model status is LIVE. (Allow Camera permission if you want live video preview.)');
      }
    }
  };

  const handleSwitchModelCamera = async () => {
    const nextFacing = modelCameraFacing === 'user' ? 'environment' : 'user';
    setModelCameraFacing(nextFacing);
    if (isModelLiveBroadcast) {
      await startModelCameraStream(nextFacing);
    }
    showToast(nextFacing === 'environment' ? 'Switched to Back Camera' : 'Switched to Front Camera', 'success');
  };

  const handleToggleModelLiveBroadcast = async () => {
    if (maleUser.isRegistered || !loggedInModelId) {
      showToast('Access Denied: Male users cannot go live. Only registered Models can go live.', 'error');
      return;
    }

    if (isModelLiveBroadcast) {
      stopModelLiveStream();
      setModelsList(prev => prev.map(m => m.id === loggedInModelId ? { ...m, isOnline: false } : m));
      return;
    }

    setModelsList(prev => prev.map(m => m.id === loggedInModelId ? { ...m, isOnline: true } : m));
    setIsModelLiveBroadcast(true);
    await startModelCameraStream();
  };

  const handleOpenModelDashboard = () => {
    if (maleUser.isRegistered) {
      showToast('Access Denied: Male users cannot go live or open a Model Account. Only registered Models can access this.', 'error');
      return;
    }
    if (!loggedInModelId) {
      setLoginRole('model');
      setIsLoginModalOpen(true);
      showToast('Only registered Models can go live. Please Log In with your Model Name/Username and Password.', 'error');
      return;
    }
    setIsModelDashboardOpen(true);
  };

  const handleAvailVideoCall = (preferredModel?: ModelAccount) => {
    if (isObmPendingApproval) {
      showToast(
        '⏳ Pending Admin Approval: Hintayin munang i-approve ng Admin ang iyong OBM account sa Admin Dashboard bago makapanood.',
        'error'
      );
      return;
    }
    if (isObmOfflineMode) {
      showToast(
        isAccountDisabled
          ? 'Naka-OFF ang iyong account sa Admin Dashboard — naka-offline ang live ng mga models.'
          : 'Naka-offline muna ang live ng mga models ngayon (Admin Switch OFF).',
        'error'
      );
      return;
    }
    if (isAdminLoggedIn || isObmFreeUser) {
      const target = preferredModel || modelsList.find(m => m.isPrivate) || modelsList[0] || externalModelsList[0];
      if (target) {
        const matched =
          videoByCreatorMap.get(target.stageName.toLowerCase()) ||
          INITIAL_VIDEOS.find(v => v.creator === target.stageName);
        if (matched) {
          openModelStream(matched, target);
        } else {
          setActiveVideo({
            id: target.isExternalApi ? target.id : `${isAdminLoggedIn ? 'admin_free' : 'obm_free'}_${target.id}`,
            title: isAdminLoggedIn
              ? `👑 [ADMIN FREE LIVE] ${target.stageName} 🔴`
              : `🔓 [OBM FREE LIVE] ${target.stageName} 🔴`,
            creator: target.stageName,
            views: typeof target.viewersCount === 'number' && target.viewersCount > 0 ? target.viewersCount.toLocaleString() : 'Free',
            timeAgo: 'Live Now',
            duration: 'LIVE',
            category: target.isPrivate ? 'Private Model' : 'Live Model',
            thumbnail: target.profilePic || MODEL_ONLINE_PROMO_PIC,
            avatar: target.profilePic || MODEL_ONLINE_PROMO_PIC,
            likes: 'VIP',
            isVerified: true,
            isHot: true,
            isLiveModel: true,
            isPrivateModel: Boolean(target.isPrivate),
            streamUrl: target.streamUrl,
            description: isAdminLoggedIn
              ? `${target.stageName} — Admin Free Watch Access (No Payment, No Timer).`
              : `${target.stageName} — OBM Free Watch Access (Naka-Unlock, Walang Oras at Walang Bayad).`
          });
        }
        showToast(
          isAdminLoggedIn
            ? `Admin Free Watch: Pinapanood si ${target.stageName} nang walang bayad.`
            : `Free Watch (OBM): Naka-unlock at libre mong mapapanood si ${target.stageName}!`,
          'success'
        );
      } else if (isAdminLoggedIn) {
        setAdminActiveTab('admin_live_panel');
        setIsAdminDashboardOpen(true);
      }
      return;
    }
    if (loggedInModelId) {
      showToast('You are currently logged in as a Model and cannot book another Model account.', 'error');
      return;
    }
    if (!maleUser.isRegistered || !maleUser.username) {
      setIsUserRegisterModalOpen(true);
      showToast('Mag-register at mag-avail muna bago makapanood ng live!', 'error');
      return;
    }
    if (preferredModel) {
      setSelectedModel(preferredModel);
    } else if (!selectedModel.isPrivate) {
      const firstPrivate = modelsList.find(m => m.isPrivate);
      if (firstPrivate) setSelectedModel(firstPrivate);
    }
    setIsVideoCallModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    const cost = callPackage === '1hour' ? 500 : 150;
    const durationText = callPackage === '1hour' ? 'Private Solo 1 Hour' : '15 Minutes';

    if (maleUser.balanceCredit < cost) {
      showToast(`Insufficient Credit Balance (₱${maleUser.balanceCredit}.00). Top up ₱${cost} via GCash first!`, 'error');
      handleOpenGcashTopUp(cost);
      return;
    }

    const nextVipExpiresAt = Date.now() + ONE_DAY_VIP_MS;
    const updatedBalance = maleUser.balanceCredit - cost;
    const updatedUser: MaleUser = {
      ...maleUser,
      balanceCredit: updatedBalance,
      hasVipPass: true,
      vipExpiresAt: nextVipExpiresAt
    };
    const normalized = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
    const nextUsers = registeredUsers.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized)
      ? registeredUsers.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized ? updatedUser : u)
      : [updatedUser, ...registeredUsers];

    setMaleUser(updatedUser);
    setRegisteredUsers(nextUsers);
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
      localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
      localStorage.setItem('chikas_vip_unlocked', 'true');
      localStorage.setItem('chikas_vip_expires_at', String(nextVipExpiresAt));
    } catch {}
    setVipExpiresAt(nextVipExpiresAt);
    setHasAvailVideoCall(true);
    setIsPreviewLockedModalOpen(false);
    setIsVideoCallModalOpen(false);
    
    setModelsList(prev => prev.map(m => {
      if (m.stageName === selectedModel.stageName) {
        return { ...m, balance: m.balance + cost };
      }
      return m;
    }));

    if (isChikasDatingStandalone || isChikasDatingOpen) {
      showToast(`Paid ₱${cost} (${durationText}) for ${selectedModel.stageName}! VIP Photo & Live Chat access is now unlocked.`, 'success');
      return;
    }

    const matchedLiveVideo =
      videoByCreatorMap.get(selectedModel.stageName.toLowerCase()) ||
      INITIAL_VIDEOS.find(v => v.creator === selectedModel.stageName) || {
        id: `model_stream_${selectedModel.id}`,
        title: selectedModel.isPrivate
          ? `🔒 [PRIVATE LIVE] 1-on-1 VIP Video Call (15M / ₱150 or Private Solo 1H / ₱500) with ${selectedModel.stageName} 🔴`
          : `🔴 [1-DAY FREE LIVE UNLOCKED] Watch ${selectedModel.stageName} 🔴`,
        creator: selectedModel.stageName,
        views: '1.2K',
        timeAgo: 'Live Now',
        duration: 'LIVE',
        category: selectedModel.isPrivate ? 'Private Model' : 'Live Model',
        thumbnail: selectedModel.profilePic || MODEL_ONLINE_PROMO_PIC,
        avatar: selectedModel.profilePic || MODEL_ONLINE_PROMO_PIC,
        likes: '1.8K',
        isVerified: true,
        isHot: true,
        isLiveModel: true,
        isPrivateModel: Boolean(selectedModel.isPrivate),
        streamUrl: selectedModel.streamUrl,
        description: `${selectedModel.stageName} is now unlocked with 1-Day Free Live access.`
      };
    setActiveVideo(matchedLiveVideo);

    showToast(`Paid ₱${cost} (${durationText}) for ${selectedModel.stageName}! Bukas na ang 1-Day Free Live access. Credit: ₱${updatedBalance}.00.`, 'success');
  };

  const handleUserRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const cleanUsername = maleUser.username.trim().replace(/^@/, '');
    const cleanFullName = maleUser.fullName.trim();
    const cleanGcash = maleUser.gcashNumber.trim();
    if (!cleanUsername || !cleanFullName || !maleUser.password || !cleanGcash) {
      setAuthError('Please fill in Username, Full Name, Password, and GCash number.');
      return;
    }

    const dev = await getDeviceInfoAsync();
    let serverUser: Partial<MaleUser> | null = null;
    let serverDatabaseMode: string = 'local';
    let serverErrorMsg = '';

    try {
      const resp = await fetchWithTimeout(
        '/api/users/register',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUsername,
            fullName: cleanFullName,
            password: maleUser.password,
            gcashNumber: cleanGcash,
            profilePic: maleUser.profilePic || '',
            deviceName: dev.deviceName,
            appMode: dev.appMode,
            sessionId: clientSessionIdRef.current,
          }),
        },
        10000
      );
      const data = (await resp.json().catch(() => ({}))) as {
        user?: Partial<MaleUser>;
        error?: string;
        databaseMode?: string;
      };
      if (resp.status === 409) {
        serverErrorMsg = data.error || `Username @${cleanUsername} is already registered! Click "Already have an account? Log In here" below.`;
      } else if (resp.ok && data.user) {
        serverUser = data.user;
        serverDatabaseMode = data.databaseMode || 'local';
      } else if (resp.status >= 400) {
        serverErrorMsg = data.error || 'Server error while saving your account. Please try again.';
      }
    } catch {}

    if (serverErrorMsg) {
      setAuthError(serverErrorMsg);
      return;
    }

    if (!serverUser) {
      const duplicateUser = registeredUsers.find(
        u => u.username.trim().replace(/^@/, '').toLowerCase() === cleanUsername.toLowerCase()
      );
      if (duplicateUser) {
        setAuthError(`Username @${cleanUsername} is already registered! Click "Already have an account? Log In here" below.`);
        return;
      }
    }

    const isObmAcct = /obm/i.test(cleanUsername);
    // Strict policy: Newly registered OBM accounts ALWAYS start Pending Admin Approval.
    // The system NEVER auto-approves OBM users on registration.
    const obmApproved = false;
    const registeredUser: MaleUser = {
      ...maleUser,
      password: maleUser.password,
      username: serverUser?.username || cleanUsername,
      fullName: serverUser?.fullName || cleanFullName,
      gcashNumber: serverUser?.gcashNumber || cleanGcash,
      balanceCredit: serverUser?.balanceCredit ?? 0,
      tokens: serverUser?.tokens ?? 0,
      isRegistered: true,
      isObm: isObmAcct,
      isObmApproved: isObmAcct ? false : true,
      hasVipPass: false,
      isAccountDisabled: isObmAcct ? true : Boolean(serverUser?.isAccountDisabled),
      lastDeviceName: serverUser?.lastDeviceName || dev.deviceName,
      lastAppMode: (serverUser?.lastAppMode as MaleUser['lastAppMode']) || dev.appMode,
      lastSeenAt: serverUser?.lastSeenAt || Date.now(),
      isOnlineNow: true,
    };
    const nextRegisteredUsers = [
      registeredUser,
      ...registeredUsers.filter(u => u.username.trim().replace(/^@/, '').toLowerCase() !== cleanUsername.toLowerCase())
    ];
    setMaleUser(registeredUser);
    setRegisteredUsers(nextRegisteredUsers);
    setVipExpiresAt(null);
    setHasAvailVideoCall(isObmAcct && obmApproved);
    setIsPreviewLockedModalOpen(false);
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(nextRegisteredUsers));
      localStorage.setItem('chikas_active_male_user', JSON.stringify(registeredUser));
      localStorage.removeItem('chikas_admin_logged_in');
      if (isObmAcct && obmApproved) {
        localStorage.setItem('chikas_vip_unlocked', 'true');
        localStorage.removeItem('chikas_vip_expires_at');
      } else {
        localStorage.removeItem('chikas_vip_unlocked');
        localStorage.removeItem('chikas_vip_expires_at');
      }
    } catch {}
    setIsAdminLoggedIn(false);
    setIsAdminDashboardOpen(false);
    setIsAdminLoginModalOpen(false);
    setIsChikasLogoMenuOpen(false);
    stopModelLiveStream();
    setLoggedInModelId(null);
    setIsModelDashboardOpen(false);
    setIsUserRegisterModalOpen(false);
    if (isObmAcct && !obmApproved) {
      pushAdminNotification(
        'obm_approval',
        'New OBM User Pending Admin Approval',
        `OBM User @${cleanUsername} (${cleanFullName}) registered and is waiting for Admin approval sa Users tab.`
      );
      showToast(
        `Registration successful! Ang iyong OBM account (@${cleanUsername}) ay Pending Admin Approval pa — hintayin munang i-approve ng Admin sa Admin Dashboard bago makapanood.`,
        'error'
      );
    } else if (isObmAcct) {
      showToast(`Registration successful! Welcome @${cleanUsername}. Approved OBM Free Watch Active!`, 'success');
    } else {
      showToast(`Registration successful! Welcome @${cleanUsername}. Mag-avail muna sa model bago makapanood ng live!`, 'success');
      setIsVideoCallModalOpen(true);
    }
  };

  const handleModelRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!modelForm.stageName.trim() || !modelForm.realName.trim() || !modelForm.password || !modelForm.gcashNumber.trim() || !modelForm.age || !modelForm.idNumber?.trim() || !modelForm.country?.trim() || !modelForm.profilePic?.trim() || !modelForm.liveScanPic?.trim()) {
      setAuthError('Please fill in all required model registration fields, including Profile Picture and Live Scan Verification Picture.');
      return;
    }
    const existingModel = modelsList.find(
      m => m.stageName.toLowerCase() === modelForm.stageName.trim().toLowerCase()
    );
    if (existingModel) {
      setAuthError('This Model Name / Username is already registered! Please choose another name or Log In if you own this account.');
      return;
    }
    const newModel: ModelAccount = {
      id: 'm_' + Date.now(),
      stageName: modelForm.stageName.trim(),
      realName: modelForm.realName.trim(),
      password: modelForm.password,
      gcashNumber: modelForm.gcashNumber.trim(),
      age: parseInt(modelForm.age) || 21,
      idNumber: modelForm.idNumber.trim(),
      country: modelForm.country.trim(),
      profilePic: modelForm.profilePic.trim(),
      liveScanPic: modelForm.liveScanPic.trim(),
      balance: 0,
      tokensReceived: 0,
      isPrivate: modelForm.modelType === 'private',
      isUpgraded: false,
      isOnline: true,
      status: 'Pending Upgrade',
      album: [],
      withdrawalRequests: []
    };

    pushAdminNotification(
      'model_register',
      `New Model Registration & Live Scan: @${newModel.stageName} (${newModel.isPrivate ? 'Private Model' : 'Free Live Model'})`,
      `Model @${newModel.stageName} (${newModel.realName}) from ${newModel.country} registered as ${newModel.isPrivate ? 'Private Model (₱150/15m • ₱500/1h)' : 'Free Live Model (₱5/Token earnings)'} with Live Scan verification picture saved to Admin.`,
      0,
      { imageUrl: newModel.liveScanPic, profilePicUrl: newModel.profilePic }
    );

    const nextModels = [newModel, ...modelsList];
    setModelsList(nextModels);
    try {
      localStorage.setItem('chikas_models_list', JSON.stringify(nextModels));
      localStorage.setItem('chikas_logged_in_model_id', newModel.id);
      localStorage.removeItem('chikas_active_male_user');
      localStorage.removeItem('chikas_vip_unlocked');
    } catch {}
    stopLiveScanCamera();
    setMaleUser({
      username: '',
      fullName: '',
      password: '',
      gcashNumber: '',
      balanceCredit: 0,
      isRegistered: false,
      profilePic: ''
    });
    setHasAvailVideoCall(false);
    setIsPreviewLockedModalOpen(false);
    setLoggedInModelId(newModel.id);
    setIsModelRegisterModalOpen(false);
    showToast(`Model Registration successful! Welcome @${newModel.stageName}.`, 'success');
    setIsModelDashboardOpen(true);
    setModelForm({ stageName: '', realName: '', password: '', gcashNumber: '', age: '', idNumber: '', country: 'Philippines', profilePic: '', liveScanPic: '', email: '', modelType: 'private' });
  };

  const handleLogoutAccount = () => {
    if (maleUser.isRegistered && maleUser.username.trim()) {
      const normalized = maleUser.username.trim().replace(/^@/, '').toLowerCase();
      const updatedUser = { ...maleUser, isRegistered: true };
      const nextUsers = registeredUsers.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized)
        ? registeredUsers.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized ? updatedUser : u)
        : [updatedUser, ...registeredUsers];
      setRegisteredUsers(nextUsers);
      try {
        localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
      } catch {}
    }
    setMaleUser({
      username: '',
      fullName: '',
      password: '',
      gcashNumber: '',
      balanceCredit: 0,
      isRegistered: false,
      profilePic: ''
    });
    stopModelLiveStream();
    try {
      localStorage.removeItem('chikas_vip_unlocked');
      localStorage.removeItem('chikas_vip_expires_at');
    } catch {}
    setVipExpiresAt(null);
    setHasAvailVideoCall(false);
    setActiveVideo(null);
    setLoggedInModelId(null);
    setIsModelDashboardOpen(false);
    setIsProfileMenuOpen(false);
    showToast('Logged out successfully! You can sign up or log in again anytime.', 'success');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const rawQuery = loginIdentifier.trim();
    const cleanQuery = rawQuery.replace(/^@/, '').toLowerCase();
    if (!cleanQuery || !loginPassword) {
      setAuthError('Please enter your Username/Name and Password.');
      return;
    }

    if (loginRole === 'user') {
      const dev = await getDeviceInfoAsync();
      let foundUser: MaleUser | null = null;
      let serverAuthFailedMsg = '';
      let serverNotFound = false;

      try {
        const resp = await fetchWithTimeout(
          '/api/users/login',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              identifier: rawQuery,
              password: loginPassword,
              deviceName: dev.deviceName,
              appMode: dev.appMode,
              sessionId: clientSessionIdRef.current,
            }),
          },
          10000
        );
        const data = (await resp.json().catch(() => ({}))) as {
          user?: Partial<MaleUser>;
          error?: string;
          notFound?: boolean;
        };
        if (resp.ok && data.user?.username) {
          foundUser = {
            username: data.user.username,
            fullName: data.user.fullName || data.user.username,
            password: '',
            gcashNumber: data.user.gcashNumber || '',
            balanceCredit: Number(data.user.balanceCredit) || 0,
            tokens: Number(data.user.tokens) || 0,
            isRegistered: true,
            profilePic: data.user.profilePic || '',
            isObm: Boolean(data.user.isObm || /obm/i.test(data.user.username)),
            isObmApproved: data.user.isObmApproved,
            isAccountDisabled: Boolean(data.user.isAccountDisabled),
            hasVipPass: Boolean(data.user.hasVipPass),
            vipExpiresAt: data.user.vipExpiresAt,
            lastDeviceName: data.user.lastDeviceName || dev.deviceName,
            lastAppMode: (data.user.lastAppMode as MaleUser['lastAppMode']) || dev.appMode,
            lastSeenAt: data.user.lastSeenAt || Date.now(),
            isOnlineNow: true,
          };
        } else if (resp.status === 401) {
          serverAuthFailedMsg = data.error || 'Incorrect password for this account! Please check your password.';
        } else if (resp.status === 404 || data.notFound) {
          serverNotFound = true;
        } else if (resp.status >= 400) {
          serverAuthFailedMsg = data.error || `Login service error (${resp.status}). Please try again.`;
        }
      } catch {
        serverNotFound = true;
      }

      if (serverAuthFailedMsg) {
        setAuthError(serverAuthFailedMsg);
        return;
      }

      let allUsers = [...registeredUsers];
      try {
        const stored = localStorage.getItem('chikas_registered_users');
        if (stored) {
          const parsed: MaleUser[] = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            parsed.forEach(pu => {
              const pNorm = pu.username.trim().replace(/^@/, '').toLowerCase();
              if (!allUsers.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === pNorm)) {
                allUsers.push(pu);
              }
            });
          }
        }
      } catch {}

      const matchesIdentifier = (u: MaleUser) =>
        u.username.trim().replace(/^@/, '').toLowerCase() === cleanQuery ||
        u.fullName.trim().toLowerCase() === rawQuery.toLowerCase();

      // Fallback for legacy browser-only users; migrate to server immediately on match
      if (!foundUser && serverNotFound) {
        const localMatch = allUsers.find(
          u => matchesIdentifier(u) && (u.password === loginPassword || u.password.trim() === loginPassword.trim())
        );
        if (localMatch) {
          foundUser = localMatch;
          void fetchWithTimeout(
            '/api/users/migrate-local',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                users: [localMatch],
                deviceName: dev.deviceName,
                appMode: dev.appMode,
              }),
            },
            4500
          ).catch(() => {});
        }
      }

      if (foundUser) {
        stopModelLiveStream();
        const isObmAcct = Boolean(foundUser.isObm || /obm/i.test(foundUser.username || ''));
        const obmApproved = isObmAcct
          ? Boolean(foundUser.isObmApproved === true && foundUser.hasVipPass === true && !foundUser.isAccountDisabled)
          : true;
        const activeUser: MaleUser = {
          ...foundUser,
          isRegistered: true,
          isObm: isObmAcct,
          isObmApproved: obmApproved,
          hasVipPass: isObmAcct ? obmApproved : foundUser.hasVipPass,
          isAccountDisabled: isObmAcct ? !obmApproved : Boolean(foundUser.isAccountDisabled),
          vipExpiresAt: isObmAcct ? undefined : foundUser.vipExpiresAt,
          lastDeviceName: foundUser.lastDeviceName || dev.deviceName,
          lastAppMode: foundUser.lastAppMode || dev.appMode,
        };
        const expTs = isObmAcct ? null : (activeUser.vipExpiresAt || null);
        const userHasVip = isObmAcct ? obmApproved : Boolean(activeUser.hasVipPass && (!expTs || expTs > Date.now()));
        const nextExp = isObmAcct ? null : (userHasVip ? (expTs || Date.now() + ONE_DAY_VIP_MS) : null);
        const updatedAllUsers = [
          activeUser,
          ...allUsers.filter(u => u.username.trim().replace(/^@/, '').toLowerCase() !== activeUser.username.trim().replace(/^@/, '').toLowerCase())
        ];
        setMaleUser(activeUser);
        setRegisteredUsers(updatedAllUsers);
        setVipExpiresAt(nextExp);
        setHasAvailVideoCall(userHasVip);
        setIsPreviewLockedModalOpen(false);
        try {
          localStorage.setItem('chikas_registered_users', JSON.stringify(updatedAllUsers));
          localStorage.setItem('chikas_active_male_user', JSON.stringify(activeUser));
          localStorage.removeItem('chikas_admin_logged_in');
          if (userHasVip && (nextExp || (isObmAcct && obmApproved))) {
            localStorage.setItem('chikas_vip_unlocked', 'true');
            if (nextExp) {
              localStorage.setItem('chikas_vip_expires_at', String(nextExp));
            } else {
              localStorage.removeItem('chikas_vip_expires_at');
            }
          } else {
            localStorage.removeItem('chikas_vip_unlocked');
            localStorage.removeItem('chikas_vip_expires_at');
          }
        } catch {}
        setIsAdminLoggedIn(false);
        setIsAdminDashboardOpen(false);
        setIsAdminLoginModalOpen(false);
        setIsChikasLogoMenuOpen(false);
        setLoggedInModelId(null);
        setIsModelDashboardOpen(false);
        setIsLoginModalOpen(false);
        setLoginIdentifier('');
        setLoginPassword('');
        setAuthError('');
        showToast(
          isObmAcct
            ? obmApproved
              ? `Welcome back, @${foundUser.username}! Approved OBM Free Watch Active.`
              : `Welcome back, @${foundUser.username}! Pending Admin Approval pa ang iyong OBM account — hintayin munang i-approve ng Admin.`
            : userHasVip
              ? `Welcome back, @${foundUser.username}! 1-Day Free Live Active.`
              : `Welcome back, @${foundUser.username}! Mag-avail muna sa model bago makapanood ng live.`,
          isObmAcct && !obmApproved ? 'error' : 'success'
        );
      } else {
        const usernameExists = allUsers.some(matchesIdentifier);
        if (usernameExists) {
          setAuthError('Incorrect password for this account! Please check your password.');
        } else {
          setAuthError('This username is not registered yet. Please Sign Up (User) first or check the spelling.');
        }
      }
    } else {
      const foundModel = modelsList.find(
        m => (m.stageName.trim().toLowerCase() === rawQuery.toLowerCase() || m.realName.trim().toLowerCase() === rawQuery.toLowerCase()) &&
             (m.password === loginPassword || m.password.trim() === loginPassword.trim())
      );
      if (foundModel) {
        setMaleUser({
          username: '',
          fullName: '',
          password: '',
          gcashNumber: '',
          balanceCredit: 0,
          isRegistered: false,
          profilePic: ''
        });
        try {
          localStorage.removeItem('chikas_vip_unlocked');
          localStorage.removeItem('chikas_vip_expires_at');
        } catch {}
        setVipExpiresAt(null);
        setHasAvailVideoCall(false);
        setIsPreviewLockedModalOpen(false);
        setLoggedInModelId(foundModel.id);
        setIsLoginModalOpen(false);
        setLoginIdentifier('');
        setLoginPassword('');
        setAuthError('');
        setIsModelDashboardOpen(true);
        showToast(`Welcome back, ${foundModel.stageName}!`, 'success');
      } else {
        setAuthError('Incorrect Model Name/Username or Password!');
      }
    }
  };

  // Combine INITIAL_VIDEOS (only if not deleted from modelsList), registered modelsList, and live API externalModelsList (Pinay & online first)
  const allStreamVideos: VideoItem[] = useMemo(() => {
    const activeLocalCreators = new Set(modelsList.map(m => m.stageName.toLowerCase()));
    const activeInitialVideos = INITIAL_VIDEOS.filter(v =>
      activeLocalCreators.has(v.creator.toLowerCase())
    );
    const mergedModels = [...modelsList, ...externalModelsList].sort(compareModelsPinayOnlineFirst);
    const seenCreators = new Set<string>(
      activeInitialVideos.map(v => v.creator.toLowerCase())
    );
    const dynamicStreams: VideoItem[] = [];
    for (const m of mergedModels) {
      const lowerName = m.stageName.toLowerCase();
      if (seenCreators.has(lowerName) || seenCreators.has(m.realName.toLowerCase())) continue;
      seenCreators.add(lowerName);
      dynamicStreams.push({
        id: m.isExternalApi ? m.id : `model_stream_${m.id}`,
        title: m.isPrivate
          ? `🔒 [PRIVATE LIVE] 1-on-1 VIP Video Call (15M / ₱150 or Private Solo 1H / ₱500) with ${m.stageName} 🔴`
          : `🔴 [LIVE STREAM] Watch ${m.stageName} • Send Tokens 🪙`,
        creator: m.stageName,
        views: typeof m.viewersCount === 'number' && m.viewersCount > 0 ? m.viewersCount.toLocaleString() : '1.2K',
        timeAgo: m.isOnline ? 'Live Now' : 'Offline',
        duration: m.isOnline ? 'LIVE' : 'OFFLINE',
        category: m.isPrivate ? 'Private Model' : 'Live Model',
        thumbnail: m.profilePic || MODEL_ONLINE_PROMO_PIC,
        avatar: m.profilePic || MODEL_ONLINE_PROMO_PIC,
        likes: '1.8K',
        isVerified: true,
        isHot: true,
        isLiveModel: true,
        isPrivateModel: Boolean(m.isPrivate),
        streamUrl: m.streamUrl,
        countryCode: m.countryCode || (isPinayModel(m) ? 'PH' : ''),
        viewersCount: m.viewersCount,
        isExternalApi: m.isExternalApi,
        tags: m.tags,
        languages: m.languages,
        description: m.isPrivate
          ? `${m.stageName} is a Private Model. Avail 15 mins (₱150) or Private Solo 1 Hour (₱500) to unlock clear HD live stream.`
          : `${m.stageName} is live for FREE! Watch free and gift tokens (1 Token = ₱5 model cashout value).`
      });
    }
    const pinayInitial = activeInitialVideos.map(v => ({
      ...v,
      countryCode: v.countryCode || 'PH',
      tags: Array.from(new Set([...(v.tags || []), 'pinay', 'live'])),
    }));
    return [...pinayInitial, ...dynamicStreams];
  }, [modelsList, externalModelsList]);

  const videoByCreatorMap = useMemo(() => {
    const map = new Map<string, VideoItem>();
    for (const v of allStreamVideos) {
      map.set(v.creator.toLowerCase(), v);
    }
    return map;
  }, [allStreamVideos]);

  // Filter videos: Free Live Models under '🔴 Live Model', Paid models under '🔒 Private Model', Teen under '🍒 Teen (18+)'
  const filteredVideos = useMemo(() => {
    const qLower = deferredSearchQuery.trim().toLowerCase();
    return allStreamVideos.filter(video => {
      const matchesSearch =
        !qLower ||
        Boolean(activeSmartSearchLabel && video.isExternalApi) ||
        video.title.toLowerCase().includes(qLower) ||
        video.creator.toLowerCase().includes(qLower) ||
        video.category.toLowerCase().includes(qLower) ||
        (video.countryCode || '').toLowerCase().includes(qLower) ||
        (video.tags || []).some(t => t.toLowerCase().includes(qLower));
      
      if (selectedCategory === 'All') return matchesSearch;
      if (selectedCategory === '🔴 Live Model') return matchesSearch && video.isLiveModel && !video.isPrivateModel;
      if (selectedCategory === '🔒 Private Model') return matchesSearch && Boolean(video.isPrivateModel);
      if (selectedCategory === '🍒 Teen (18+)') {
        return matchesSearch && (
          (video.tags || []).some(t => /teen/i.test(t)) ||
          /teen/i.test(`${video.title} ${video.creator} ${video.category}`)
        );
      }
      if (selectedCategory === '💑 Couple') {
        return matchesSearch && (
          (video.tags || []).some(t => /couple/i.test(t)) ||
          /\bcouples?\b/i.test(`${video.title} ${video.creator} ${video.category}`)
        );
      }
      return matchesSearch && video.category.toLowerCase().includes(selectedCategory.replace(/[^a-zA-Z]/g, '').toLowerCase());
    });
  }, [allStreamVideos, deferredSearchQuery, activeSmartSearchLabel, selectedCategory]);

  // O(1) lookup map and memoized catalog partitioning so scrolling never re-dedupes or re-sorts 1000s of models
  const catalogModelLookupMap = useMemo(() => {
    const map = new Map<string, ModelAccount>();
    for (const m of modelsList) map.set(m.id, m);
    for (const m of externalModelsList) {
      if (!map.has(m.id)) map.set(m.id, m);
    }
    return map;
  }, [modelsList, externalModelsList]);

  const catalogModelBuckets = useMemo(() => {
    const qLower = deferredSearchQuery.trim().toLowerCase();
    const seenIds = new Set<string>();
    const seenStageNames = new Set<string>();
    const seenCompactNames = new Set<string>();
    const seenStreamUrls = new Set<string>();
    const seenExternalPics = new Set<string>();
    const freeLiveModels: ModelAccount[] = [];
    const privateVipModels: ModelAccount[] = [];

    const addBucket = (list: ModelAccount[]) => {
      for (const m of list) {
        const idKey = m.id.trim().toLowerCase();
        const nameKey = m.stageName.trim().toLowerCase().replace(/\s+/g, ' ');
        const compactNameKey = nameKey.replace(/[^a-z0-9]/g, '');
        const streamKey = (m.streamUrl || '').trim().toLowerCase();
        const externalPicKey =
          m.isExternalApi && m.profilePic && !m.profilePic.startsWith('/')
            ? m.profilePic.trim().toLowerCase()
            : '';

        if (seenIds.has(idKey)) continue;
        if (seenStageNames.has(nameKey)) continue;
        if (compactNameKey.length >= 3 && seenCompactNames.has(compactNameKey)) continue;
        if (streamKey && seenStreamUrls.has(streamKey)) continue;
        if (externalPicKey && seenExternalPics.has(externalPicKey)) continue;

        seenIds.add(idKey);
        seenStageNames.add(nameKey);
        if (compactNameKey.length >= 3) seenCompactNames.add(compactNameKey);
        if (streamKey) seenStreamUrls.add(streamKey);
        if (externalPicKey) seenExternalPics.add(externalPicKey);

        if (qLower && !(activeSmartSearchLabel && m.isExternalApi)) {
          const matches =
            nameKey.includes(qLower) ||
            m.realName.toLowerCase().includes(qLower) ||
            (m.country || '').toLowerCase().includes(qLower) ||
            (m.countryCode || '').toLowerCase().includes(qLower) ||
            (m.tags || []).some((t) => t.toLowerCase().includes(qLower));
          if (!matches) continue;
        }

        if (selectedCategory === '🍒 Teen (18+)' && !isTeenModel(m)) {
          continue;
        }
        if (selectedCategory === '💑 Couple' && !isCoupleModel(m)) {
          continue;
        }

        if (m.isPrivate) {
          privateVipModels.push(m);
        } else {
          freeLiveModels.push(m);
        }
      }
    };

    addBucket(modelsList);
    addBucket(externalModelsList);

    freeLiveModels.sort(compareModelsPinayOnlineFirst);
    privateVipModels.sort(compareModelsPinayOnlineFirst);

    return { freeLiveModels, privateVipModels, qLower };
  }, [modelsList, externalModelsList, deferredSearchQuery, activeSmartSearchLabel, selectedCategory]);

  const catalogStageData = useMemo(() => {
    const { freeLiveModels, privateVipModels, qLower } = catalogModelBuckets;
    const showFreeLiveSection = selectedCategory !== '🔒 Private Model';
    const showPrivateSection =
      selectedCategory === '🔒 Private Model' ||
      selectedCategory === 'All' ||
      selectedCategory === '🍒 Teen (18+)' ||
      selectedCategory === '💑 Couple';

    const usedFreeIds = new Set<string>();
    const claimUniqueFree = (pool: ModelAccount[], count: number): ModelAccount[] => {
      const picked: ModelAccount[] = [];
      for (const m of pool) {
        if (usedFreeIds.has(m.id)) continue;
        usedFreeIds.add(m.id);
        picked.push(m);
        if (picked.length >= count) break;
      }
      return picked;
    };

    const isTightCatalogView = Boolean(qLower) || freeLiveModels.length <= 24;
    const heroSwitcherModels =
      !isTightCatalogView &&
      showFreeLiveSection &&
      (effectiveSiteLayout === 'netflix-rows' || effectiveSiteLayout === 'netflix-rail')
        ? claimUniqueFree(freeLiveModels, 4)
        : [];
    const bentoPickedModels =
      !isTightCatalogView && showFreeLiveSection && effectiveSiteLayout === 'netflix-bento'
        ? claimUniqueFree(freeLiveModels, 3)
        : [];
    const top10Models =
      !isTightCatalogView &&
      showFreeLiveSection &&
      (effectiveSiteLayout === 'netflix-top10' ||
        effectiveSiteLayout === 'netflix-grid' ||
        effectiveSiteLayout === 'netflix-rows')
        ? claimUniqueFree(freeLiveModels, 10)
        : [];
    const editorialSpotlights =
      !isTightCatalogView &&
      showFreeLiveSection &&
      (effectiveSiteLayout === 'netflix-top10' || effectiveSiteLayout === 'netflix-editorial')
        ? claimUniqueFree(freeLiveModels, 2)
        : [];

    const spotlightLead =
      heroSwitcherModels[0] ||
      bentoPickedModels[0] ||
      editorialSpotlights[0] ||
      null;
    const secondarySpotlight = editorialSpotlights[1] || null;

    const liveChannelsRowModels =
      !isTightCatalogView && showFreeLiveSection && effectiveSiteLayout === 'netflix-rows'
        ? claimUniqueFree(freeLiveModels, 16)
        : [];
    const pinaySpotlightModels =
      !isTightCatalogView && showFreeLiveSection && effectiveSiteLayout === 'netflix-rows'
        ? claimUniqueFree(freeLiveModels.filter((m) => isPinayModel(m)), 18)
        : [];
    const railSpotlightModels =
      !isTightCatalogView &&
      showFreeLiveSection &&
      (effectiveSiteLayout === 'netflix-rail' || effectiveSiteLayout === 'netflix-editorial')
        ? (() => {
            const pinayPicked = claimUniqueFree(freeLiveModels.filter((m) => isPinayModel(m)), 18);
            return pinayPicked.length > 0 ? pinayPicked : claimUniqueFree(freeLiveModels, 18);
          })()
        : [];
    const asianSpotlightModels =
      !isTightCatalogView && showFreeLiveSection && effectiveSiteLayout === 'netflix-rows'
        ? claimUniqueFree(
            freeLiveModels.filter(
              (m) =>
                ['jp', 'kr', 'th', 'vn', 'id'].includes((m.countryCode || '').toLowerCase()) ||
                (m.tags || []).some((t) =>
                  ['asian', 'japanese', 'korean', 'thai', 'vietnamese'].includes(t.toLowerCase())
                )
            ),
            18
          )
        : [];

    const remainingFreeLiveModels = freeLiveModels.filter((m) => !usedFreeIds.has(m.id));
    const showPrivateGridSection =
      showPrivateSection &&
      (effectiveSiteLayout === 'netflix-bento' ||
        effectiveSiteLayout === 'netflix-grid' ||
        selectedCategory === '🔒 Private Model');
    const privateShelfModels =
      !isTightCatalogView && showPrivateSection && !showPrivateGridSection
        ? privateVipModels.slice(0, 20)
        : [];
    const usedPrivateShelfIds = new Set(privateShelfModels.map((m) => m.id));
    const remainingPrivateForMainGrid =
      showPrivateSection && !showPrivateGridSection
        ? privateVipModels.filter((m) => !usedPrivateShelfIds.has(m.id))
        : [];
    const scrollableAllModels =
      remainingPrivateForMainGrid.length > 0
        ? [...remainingFreeLiveModels, ...remainingPrivateForMainGrid].sort(compareModelsPinayOnlineFirst)
        : remainingFreeLiveModels;

    const freeOnlineCount = freeLiveModels.filter((m) => m.isOnline).length;
    const privateOnlineCount = privateVipModels.filter((m) => m.isOnline).length;
    const allSyncedOnlineCount = freeOnlineCount + privateOnlineCount;
    const localOnlineCount = modelsList.filter((m) => m.isOnline).length;
    const shelfAndRowOnlineCount =
      freeLiveModels.filter((m) => usedFreeIds.has(m.id) && m.isOnline).length +
      privateShelfModels.filter((m) => m.isOnline).length;

    return {
      freeLiveModels,
      privateVipModels,
      showFreeLiveSection,
      showPrivateSection,
      showPrivateGridSection,
      heroSwitcherModels,
      bentoPickedModels,
      top10Models,
      editorialSpotlights,
      spotlightLead,
      secondarySpotlight,
      liveChannelsRowModels,
      pinaySpotlightModels,
      railSpotlightModels,
      asianSpotlightModels,
      remainingFreeLiveModels,
      privateShelfModels,
      remainingPrivateForMainGrid,
      scrollableAllModels,
      freeOnlineCount,
      privateOnlineCount,
      allSyncedOnlineCount,
      localOnlineCount,
      shelfAndRowOnlineCount,
    };
  }, [catalogModelBuckets, effectiveSiteLayout, selectedCategory, modelsList]);

  const latestCatalogSelectRef = useRef<(target: LiveGridModel) => void>(() => {});
  latestCatalogSelectRef.current = (target: LiveGridModel) => {
    if (loggedInModelId === target.id) {
      handleOpenModelDashboard();
      return;
    }
    if (isObmPendingApproval) {
      showToast(
        '⏳ Pending Admin Approval: Hintayin munang i-approve ng Admin ang iyong OBM account bago makapanood ng live.',
        'error'
      );
      return;
    }
    if (isObmOfflineMode) {
      showToast(
        isAccountDisabled
          ? 'Naka-OFF ang iyong account sa Admin Dashboard — naka-offline ang live ng mga models.'
          : 'Naka-offline muna ang live ng model na ito (Admin Switch OFF).',
        'error'
      );
      return;
    }
    const fullTarget: ModelAccount =
      catalogModelLookupMap.get(target.id) || {
        id: target.id,
        stageName: target.stageName,
        realName: target.realName,
        profilePic: target.profilePic || '',
        streamUrl: target.streamUrl,
        isOnline: target.isOnline,
        isPrivate: target.isPrivate,
        isExternalApi: target.isExternalApi,
        viewersCount: target.viewersCount,
        password: '',
        gcashNumber: '',
        age: 21,
        balance: 0,
        isUpgraded: false,
        status: 'Active',
        album: [],
        withdrawalRequests: [],
      };

    const matched =
      videoByCreatorMap.get(fullTarget.stageName.toLowerCase()) ||
      videoByCreatorMap.get(fullTarget.realName.toLowerCase());
    if (isAdminLoggedIn || loggedInModelId || isObmFreeUser) {
      if (matched) {
        openModelStream(matched, fullTarget);
      } else {
        setActiveVideo({
          id: fullTarget.isExternalApi ? fullTarget.id : `model_stream_${fullTarget.id}`,
          title: fullTarget.isPrivate
            ? `🔓 [PRIVATE LIVE] ${fullTarget.stageName} 🔴`
            : `🔴 [LIVE STREAM] Watch ${fullTarget.stageName} • Send Tokens 🪙`,
          creator: fullTarget.stageName,
          views:
            typeof fullTarget.viewersCount === 'number' && fullTarget.viewersCount > 0
              ? fullTarget.viewersCount.toLocaleString()
              : '1.2K',
          timeAgo: fullTarget.isOnline ? 'Live Now' : 'Offline',
          duration: fullTarget.isOnline ? 'LIVE' : 'OFFLINE',
          category: fullTarget.isPrivate ? 'Private Model' : 'Live Model',
          thumbnail: fullTarget.profilePic || MODEL_ONLINE_PROMO_PIC,
          avatar: fullTarget.profilePic || MODEL_ONLINE_PROMO_PIC,
          likes: '1.8K',
          isVerified: true,
          isHot: true,
          isLiveModel: true,
          isPrivateModel: Boolean(fullTarget.isPrivate),
          streamUrl: fullTarget.streamUrl,
          description: isAdminLoggedIn
            ? `${fullTarget.stageName} — Admin Free Watch Access (No Timer, No Paywall).`
            : isObmFreeUser
              ? `${fullTarget.stageName} — OBM Free Watch Access (Naka-Unlock, Walang Oras at Walang Bayad).`
              : `${fullTarget.stageName} is live and open for fellow Models.`,
        });
      }
      return;
    }
    if (!maleUser.isRegistered || !hasAvailVideoCall) {
      setLockedTargetModel(fullTarget);
      setIsPreviewLockedModalOpen(true);
      showToast(
        !maleUser.isRegistered
          ? 'Mag-register at mag-avail muna bago makapanood ng live!'
          : 'Mag-avail muna sa model (₱150 / ₱500) bago makapanood ng live!',
        'error'
      );
    } else if (matched) {
      openModelStream(matched, fullTarget);
    } else {
      handleAvailVideoCall(fullTarget);
    }
  };

  const openCatalogModel = useCallback((target: LiveGridModel) => {
    latestCatalogSelectRef.current(target);
  }, []);

  const latestProfileSelectRef = useRef<(target: LiveGridModel) => void>(() => {});
  latestProfileSelectRef.current = (target: LiveGridModel) => {
    const fullTarget: ModelAccount =
      catalogModelLookupMap.get(target.id) ||
      modelsList.find(m => m.stageName.toLowerCase() === target.stageName.toLowerCase()) ||
      externalModelsList.find(m => m.stageName.toLowerCase() === target.stageName.toLowerCase()) || {
        id: target.id,
        stageName: target.stageName,
        realName: target.realName || target.stageName,
        profilePic: target.profilePic || '',
        streamUrl: target.streamUrl,
        country: target.country || 'Philippines',
        countryCode: target.countryCode || 'PH',
        isOnline: target.isOnline,
        isPrivate: target.isPrivate,
        isExternalApi: target.isExternalApi,
        viewersCount: target.viewersCount,
        tags: target.tags,
        password: '',
        gcashNumber: '',
        age: 22,
        balance: 0,
        tokensReceived: 0,
        isUpgraded: true,
        status: 'Active',
        album: [],
        withdrawalRequests: [],
      };
    setProfilePhotoPreview(null);
    setProfileModalModel(fullTarget);
  };

  const openCatalogModelProfile = useCallback((target: LiveGridModel) => {
    latestProfileSelectRef.current(target);
  }, []);

  const openStreamCreatorProfile = useCallback(
    (video: VideoItem, matched?: ModelAccount | null) => {
      const resolved =
        matched ||
        modelsList.find(
          m =>
            m.stageName.toLowerCase() === video.creator.toLowerCase() ||
            m.realName.toLowerCase() === video.creator.toLowerCase()
        ) ||
        externalModelsList.find(
          m =>
            m.stageName.toLowerCase() === video.creator.toLowerCase() ||
            m.realName.toLowerCase() === video.creator.toLowerCase()
        ) || {
          id: video.id,
          stageName: video.creator,
          realName: video.creator,
          profilePic: video.avatar || video.thumbnail || MODEL_ONLINE_PROMO_PIC,
          streamUrl: video.streamUrl,
          country: video.countryCode === 'PH' ? 'Philippines' : (video.countryCode || 'Philippines'),
          countryCode: video.countryCode || 'PH',
          isOnline: video.duration === 'LIVE',
          isPrivate: Boolean(video.isPrivateModel),
          isExternalApi: video.isExternalApi,
          viewersCount: video.viewersCount,
          tags: video.tags,
          languages: video.languages,
          password: '',
          gcashNumber: '',
          age: 22,
          balance: 0,
          tokensReceived: 0,
          isUpgraded: Boolean(video.isVerified),
          status: 'Active',
          album: video.thumbnail ? [video.thumbnail] : [],
          withdrawalRequests: [],
        };
      setProfilePhotoPreview(null);
      setProfileModalModel(resolved);
    },
    [externalModelsList, modelsList]
  );

  const handleAvailSpotlightModel = useCallback(
    (m?: LiveGridModel) => {
      if (!m) {
        handleAvailVideoCall(undefined);
        return;
      }
      const full = catalogModelLookupMap.get(m.id);
      handleAvailVideoCall(full);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [catalogModelLookupMap, maleUser, loggedInModelId]
  );

  // Token System Handlers (1 Token = ₱10 GCash for Male User, ₱5 Peso payout value for Model)
  const handleBuyTokensWithCredit = (tokensToBuy: number) => {
    if (!maleUser.isRegistered) {
      showToast('Please sign in or register your user account first!', 'error');
      setIsLoginModalOpen(true);
      return;
    }
    const cost = tokensToBuy * 10;
    if (maleUser.balanceCredit < cost) {
      showToast(`Insufficient Credit Balance (₱${maleUser.balanceCredit}.00). Top up ₱${cost}.00 via GCash first!`, 'error');
      handleOpenGcashTopUp(cost);
      setIsBuyTokensModalOpen(false);
      return;
    }

    const updatedUser: MaleUser = {
      ...maleUser,
      balanceCredit: maleUser.balanceCredit - cost,
      tokens: (maleUser.tokens ?? 0) + tokensToBuy
    };
    setMaleUser(updatedUser);
    try {
      localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
    } catch {}

    const norm = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
    setRegisteredUsers(prev => {
      const next = prev.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === norm ? updatedUser : u);
      try {
        localStorage.setItem('chikas_registered_users', JSON.stringify(next));
      } catch {}
      return next;
    });

    setIsBuyTokensModalOpen(false);
    showToast(`🪙 Successfully bought ${tokensToBuy} Tokens for ₱${cost}.00! Your new Token balance is ${updatedUser.tokens} 🪙`, 'success');
  };

  const handleSendTokens = (tokensToSend: number, modelName: string): boolean => {
    if (!maleUser.isRegistered) {
      showToast('Please sign in or register to gift tokens to models!', 'error');
      setIsLoginModalOpen(true);
      return false;
    }

    const userTokens = maleUser.tokens ?? 0;
    if (userTokens < tokensToSend) {
      showToast(`Not enough tokens! You have ${userTokens} token(s). Buy tokens at ₱10 GCash each.`, 'error');
      setSelectedTokenPackage(tokensToSend);
      setIsBuyTokensModalOpen(true);
      return false;
    }

    // Deduct tokens from user
    const updatedUser: MaleUser = {
      ...maleUser,
      tokens: userTokens - tokensToSend
    };
    setMaleUser(updatedUser);
    try {
      localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
    } catch {}

    const norm = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
    setRegisteredUsers(prev => {
      const next = prev.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === norm ? updatedUser : u);
      try {
        localStorage.setItem('chikas_registered_users', JSON.stringify(next));
      } catch {}
      return next;
    });

    // 1 Token = ₱5 Peso payout value for the model
    const earnings = tokensToSend * 5;

    // Credit earnings and tokensReceived to the registered model (if present)
    setModelsList(prev => {
      const next = prev.map(m => {
        if (m.stageName.toLowerCase() === modelName.toLowerCase() || m.realName.toLowerCase() === modelName.toLowerCase()) {
          return {
            ...m,
            balance: m.balance + earnings,
            tokensReceived: (m.tokensReceived ?? 0) + tokensToSend
          };
        }
        return m;
      });
      try {
        localStorage.setItem('chikas_models_list', JSON.stringify(next));
      } catch {}
      return next;
    });

    // Also reflect token earnings on synced external API models
    setExternalModelsList(prev =>
      prev.map(m =>
        m.stageName.toLowerCase() === modelName.toLowerCase() || m.realName.toLowerCase() === modelName.toLowerCase()
          ? { ...m, balance: m.balance + earnings, tokensReceived: (m.tokensReceived ?? 0) + tokensToSend }
          : m
      )
    );

    // Push notification to Admin
    pushAdminNotification(
      'promoter',
      'Tokens Gifted to Model 🪙',
      `@${maleUser.username} sent ${tokensToSend} Tokens (₱${earnings}.00 earnings) to model ${modelName}.`,
      earnings
    );

    // Broadcast live gift alert in the WebSocket chat stream
    setLatestGiftEvent({
      id: `gift_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      senderName: `@${maleUser.username}`,
      text: `🎁 nag-gift ng ${tokensToSend} Token${tokensToSend > 1 ? 's' : ''} kay ${modelName}! (+₱${earnings}.00)`
    });

    showToast(`🎁 Gift Sent! You gifted ${tokensToSend} Token${tokensToSend > 1 ? 's' : ''} to ${modelName}! Model earned ₱${earnings}.00 💖`, 'success');
    return true;
  };

  const handleLike = () => {
    if (!hasLiked) {
      setLikesCount(c => c + 1);
      setHasLiked(true);
    } else {
      setLikesCount(c => c - 1);
      setHasLiked(false);
    }
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setComments([{ id: Date.now(), user: maleUser.username ? `@${maleUser.username}` : 'CHIKAS Member', text: newComment, time: 'Just now' }, ...comments]);
    setNewComment('');
  };

  if (isPromoterStandalone) {
    return (
      <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#101216] text-[#F3F4F6] flex flex-col items-center justify-start py-5 px-3 sm:px-6 lg:px-8 font-sans selection:bg-[#D4AF37] selection:text-[#111317]">
        {toastNotice && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-md">
            <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold ${
              toastNotice.type === 'success'
                ? 'bg-[#1D2027] border-[#D4AF37] text-[#F3D77E]'
                : 'bg-red-950/95 border-red-500 text-red-200'
            }`}>
              <span>{toastNotice.text}</span>
              <button onClick={() => setToastNotice(null)} className="p-1 hover:opacity-80 shrink-0 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <ErrorBoundary variant="section">
          <Suspense fallback={<LazyFallback fullScreen />}>
            <PromoterPortalWorkspace
              mode="standalone"
              promoterForm={promoterForm}
              setPromoterForm={setPromoterForm}
              handlePromoterSubmit={handlePromoterSubmit}
              promoterShareLink={promoterShareLink}
              promoterSubmissions={promoterSubmissions}
              getPromoterRewardAmount={getPromoterRewardAmount}
              getPromoterDurationLabel={getPromoterDurationLabel}
              onBack={() => {
                if (typeof window !== 'undefined') {
                  window.location.href = window.location.pathname;
                }
              }}
              onCopyShareLink={() => {
                navigator.clipboard?.writeText(promoterShareLink);
                showToast('Promoter Upload Link copied to clipboard!', 'success');
              }}
            />
          </Suspense>
        </ErrorBoundary>
      </div>
    );
  }

  return (
    <div
      data-chikas-shell="true"
      data-site-theme={activeSiteTheme.id}
      data-theme-mode={activeSiteTheme.mode}
      data-layout={effectiveSiteLayout}
      data-card-shape={activeSiteTheme.cardShape}
      data-font-style={activeSiteTheme.fontStyle}
      className="min-h-[100dvh] w-full overflow-x-clip flex flex-col font-sans selection:bg-yellow-400 selection:text-black"
    >
      
      {/* IN-APP TOAST NOTIFICATION */}
      {toastNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] w-[92%] max-w-md">
          <div className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold ${
            toastNotice.type === 'success'
              ? 'bg-emerald-950/95 border-emerald-500 text-emerald-200'
              : 'bg-red-950/95 border-red-500 text-red-200'
          }`}>
            <span>{toastNotice.text}</span>
            <button onClick={() => setToastNotice(null)} className="p-1 hover:opacity-80 shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {(isChikasDatingStandalone || isChikasDatingOpen) ? (
        <ErrorBoundary variant="section">
          <Suspense fallback={<LazyFallback fullScreen />}>
            <ChikasDatingPortal
              models={(() => {
                const merged = [...chikasPinayModels, ...modelsList, ...externalModelsList];
                const seen = new Set<string>();
                return merged
                  .filter(m => {
                    if (seen.has(m.id)) return false;
                    seen.add(m.id);
                    return true;
                  })
                  .map(m => (isObmOfflineMode ? { ...m, isOnline: false } : m));
              })()}
              maleUser={maleUser}
              loggedInModel={modelsList.find(m => m.id === loggedInModelId) || null}
              hasAvailVideoCall={hasFullFreeWatchAccess || isAdminLoggedIn}
              isPreviewModeFromAdmin={isChikasDatingOpen && !isChikasDatingStandalone}
              isAdminLoggedIn={isAdminLoggedIn}
              isModelsOffline={isObmOfflineMode}
              onBackToAdminOrMain={() => {
                if (isChikasDatingOpen && !isChikasDatingStandalone) {
                  setIsChikasDatingOpen(false);
                  setIsAdminDashboardOpen(true);
                  setAdminActiveTab('chikas_dating');
                } else if (typeof window !== 'undefined') {
                  window.location.href = window.location.pathname;
                }
              }}
              onOpenCashIn={(preset) => handleOpenGcashTopUp(preset)}
              onOpenBuyTokens={() => setIsBuyTokensModalOpen(true)}
              onOpenAvailCall={(chosen) => {
                const matched = chosen
                  ? [...chikasPinayModels, ...modelsList, ...externalModelsList].find(m => m.id === chosen.id || m.stageName === chosen.stageName)
                  : undefined;
                handleAvailVideoCall(matched);
              }}
          onSendTokens={handleSendTokens}
          onOpenRegisterUser={() => {
            setAuthError('');
            setIsUserRegisterModalOpen(true);
          }}
          onOpenLoginUser={() => {
            setAuthError('');
            setLoginRole('user');
            setLoginIdentifier('');
            setLoginPassword('');
            setIsLoginModalOpen(true);
          }}
              onLogout={handleLogoutAccount}
              onToast={showToast}
            />
          </Suspense>
        </ErrorBoundary>
      ) : (
      <>
      {/* 18+ AGE VERIFICATION GATE MODAL */}
      {!isAgeVerified && !isAdminLoggedIn && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#121622] border-2 border-pink-500/50 rounded-3xl w-full max-w-md max-h-[92dvh] overflow-y-auto p-6 sm:p-8 space-y-5 sm:space-y-6 shadow-2xl text-center relative">
            <div className="w-16 h-16 bg-gradient-to-tr from-pink-600 to-rose-600 rounded-2xl mx-auto flex items-center justify-center shadow-lg shadow-pink-600/40">
              <ShieldAlert className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-2">
              <span className="text-xs bg-pink-500/20 text-pink-400 font-bold px-3 py-1 rounded-full border border-pink-500/30">RESTRICTED ACCESS</span>
              <h1 className="text-2xl font-black text-white">Age Verification Required</h1>
              <p className="text-xs text-slate-300 leading-relaxed">
                CHIKAS.PH contains adult entertainment, live video streams, and 18+ content. You must be at least 18 years old to enter this portal.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button 
                onClick={() => {
                  setIsAgeVerified(true);
                  try {
                    localStorage.setItem('chikas_age_verified', 'true');
                  } catch {}
                }}
                className="w-full bg-gradient-to-r from-pink-600 via-rose-600 to-[#00a2ff] hover:opacity-95 text-white font-extrabold py-3.5 rounded-xl text-sm shadow-xl shadow-pink-600/40 transition-transform hover:scale-105"
              >
                I am 18 Years Old or Older — Enter Portal
              </button>

              <button 
                onClick={() => showToast('You must be 18+ to access CHIKAS.PH.', 'error')}
                className="w-full bg-[#1b2230] hover:bg-[#252f44] text-slate-400 font-bold py-3 rounded-xl text-xs transition-colors"
              >
                Exit Website
              </button>
            </div>

            <p className="text-[10px] text-slate-500">By entering, you agree to our Terms of Service & Privacy Policy.</p>
          </div>
        </div>
      )}

      {/* TOP NAVIGATION BAR */}
      <header className="theme-header sticky top-0 z-40 border-b px-2 sm:px-4 lg:px-8 py-2 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-4 w-full max-w-full">
        {/* Brand Zone with CHIKAS.PH Icon Admin Menu (Log Out) or 5-Click Easter Egg */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 flex-1 md:flex-initial relative">
          <div
            onClick={handleLogoClick}
            className="flex items-center gap-1.5 sm:gap-2.5 group cursor-pointer select-none min-w-0"
            title={isAdminBlockedUser ? 'CHIKAS.PH' : isAdminLoggedIn ? 'Admin Logged In — Pindutin ang CHIKAS.PH icon para sa Admin Dashboard o Log Out' : 'Click 5 times for Admin Dashboard'}
          >
            <div className={`relative w-14 h-14 xs:w-[60px] xs:h-[60px] sm:w-[70px] sm:h-[70px] lg:w-[76px] lg:h-[76px] rounded-2xl overflow-visible shadow-xl shadow-orange-500/25 border-2 bg-white p-0.5 group-hover:scale-105 transition-transform shrink-0 flex items-center justify-center ${
              isAdminLoggedIn && !isAdminBlockedUser ? 'border-emerald-400 ring-2 ring-emerald-400/40' : 'border-yellow-400'
            }`}>
              <div className="w-full h-full rounded-[13px] overflow-hidden bg-white">
                <img 
                  src={CHIKAS_SYSTEM_LOGO_URL} 
                  alt="CHIKAS.PH Logo Icon" 
                  onError={(e) => { e.currentTarget.src = '/chikas-logo.jpg'; }}
                  className="w-full h-full object-cover object-center scale-105"
                  referrerPolicy="no-referrer"
                />
              </div>
              {isAdminLoggedIn && !isAdminBlockedUser && (
                <span className="absolute -bottom-1.5 -right-1.5 bg-emerald-500 text-black text-[7px] sm:text-[8px] font-black px-1 py-0.2 rounded-md border border-[#0f1219] shadow uppercase leading-tight">
                  ADMIN
                </span>
              )}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[14px] xs:text-base sm:text-2xl lg:text-3xl font-black tracking-tight flex items-center whitespace-nowrap">
                <span className="chikas-fire-badge px-2 sm:px-3 py-0.5 rounded-l-xl border-y border-l border-orange-500/70">
                  <span className="chikas-fire-text">CHIKAS</span>
                </span>
                <span className="bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 text-zinc-950 px-1.5 sm:px-3 py-0.5 rounded-r-xl shadow-lg font-black border-y border-r border-yellow-300">.PH</span>
              </span>
              {isAdminLoggedIn && !isAdminBlockedUser ? (
                <span className="text-[9px] sm:text-[10px] text-emerald-400 font-bold tracking-wider uppercase truncate flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block shrink-0" />
                  <span className="sm:hidden">Admin Free</span>
                  <span className="hidden sm:inline">Admin Free • Tap Icon to Log Out</span>
                </span>
              ) : (
                <span className="text-[9px] sm:text-[10px] text-pink-400 font-semibold tracking-wider uppercase truncate tabular-nums">
                  Live Video 18+ · {(
                    (externalGlobalLiveTotal > 0 ? externalGlobalLiveTotal : externalModelsTotal > 0 ? externalModelsTotal : externalModelsList.filter(m => m.isOnline).length || simulatedLiveCount) +
                    modelsList.filter(m => m.isOnline).length
                  ).toLocaleString()} Live
                </span>
              )}
            </div>
          </div>

          {/* CHIKAS.PH ICON ADMIN DROPDOWN WITH DIRECT LOG OUT BUTTON */}
          {isAdminLoggedIn && !isAdminBlockedUser && isChikasLogoMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setIsChikasLogoMenuOpen(false)}
              />
              <div className="absolute left-0 top-full mt-2 w-72 max-w-[calc(100vw-1.5rem)] bg-[#141925] border-2 border-emerald-500/50 rounded-2xl shadow-2xl p-3 z-50 space-y-2.5">
                <div className="flex items-center justify-between gap-2 border-b border-[#232c42] pb-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      <p className="text-xs font-black text-white truncate">Admin Logged In (Edwin)</p>
                    </div>
                    <p className="text-[10px] text-emerald-300 font-semibold">
                      Libre lahat ng models — walang bayad &amp; walang auto-logout
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsChikasLogoMenuOpen(false)}
                    className="p-1 rounded-lg bg-[#1d2436] text-slate-300 hover:text-white cursor-pointer shrink-0"
                    aria-label="Close Admin Icon Menu"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsChikasLogoMenuOpen(false);
                    setAdminActiveTab('admin_live_panel');
                    setIsAdminDashboardOpen(true);
                  }}
                  className="w-full px-3 py-2.5 rounded-xl bg-gradient-to-r from-pink-600/25 to-rose-600/25 hover:from-pink-600/40 hover:to-rose-600/40 border border-pink-500/50 text-white text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-pink-400 shrink-0" />
                  <span>Open Admin Dashboard (Free Live)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsChikasLogoMenuOpen(false)}
                  className="w-full px-3 py-2 rounded-xl bg-[#1b2232] hover:bg-[#232c42] border border-[#2d3852] text-slate-200 text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span>Stay on Home (Keep Admin Logged In)</span>
                </button>

                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="w-full px-3 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-red-600/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Log Out Admin</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Center Search Zone with Live Dictionary Autocomplete (Pinay, Japanese, Countries, Tags, Models) */}
        <div className="flex-1 max-w-2xl hidden md:flex items-center relative min-w-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              applySmartSearchOrFilter(searchQuery);
            }}
            className="flex items-center w-full relative"
          >
            <input 
              type="text"
              value={searchQuery}
              onFocus={() => setIsSearchSuggestionsOpen(true)}
              onBlur={() => setTimeout(() => setIsSearchSuggestionsOpen(false), 180)}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                setIsSearchSuggestionsOpen(true);
                if (!val.trim()) {
                  applySmartSearchOrFilter('');
                }
              }}
              placeholder="Search Pinay, Japanese, Korean, Country, Tag, or Model..."
              className="theme-input w-full bg-[#161b26] border border-[#2d3548] rounded-l-full py-2.5 pl-5 pr-9 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#ff007f] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => applySmartSearchOrFilter('')}
                className="absolute right-[72px] p-1 text-slate-400 hover:text-white cursor-pointer"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="theme-cta px-6 py-2.5 rounded-r-full font-black flex items-center justify-center transition-all shadow-md shrink-0 cursor-pointer hover:opacity-95"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Search Suggestions Dropdown powered by /api/external-dicts */}
          {isSearchSuggestionsOpen && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-[#131824] border border-[#2c354c] rounded-2xl shadow-2xl p-3 z-50 space-y-2.5 max-h-[360px] overflow-y-auto">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '🇵🇭 Pinay', query: 'pinay' },
                  { label: '🇯🇵 Japanese', query: 'japanese' },
                  { label: '🇰🇷 Korean', query: 'korean' },
                  { label: '🇹🇭 Thai', query: 'thai' },
                  { label: '🇻🇳 Vietnam', query: 'vietnam' },
                  { label: '🌸 Asian', query: 'asian' },
                  { label: '💃 Latina', query: 'latina' },
                  { label: '📺 HD Live', query: 'hd' }
                ].map(preset => (
                  <button
                    key={preset.query}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      applySmartSearchOrFilter(preset.query);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#1d2436] hover:bg-pink-600/30 border border-[#2d3854] hover:border-pink-500/60 text-xs font-bold text-slate-200 cursor-pointer transition-colors"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {searchQuery.trim() && (
                <div className="border-t border-[#222b40] pt-2 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block px-1">
                    Matching Live Tags & Countries
                  </span>
                  {externalDicts.tag
                    .filter(t => t.toLowerCase().includes(searchQuery.trim().toLowerCase()))
                    .slice(0, 6)
                    .map(matchedTag => (
                      <button
                        key={matchedTag}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchQuery(matchedTag);
                          setActiveSmartSearchLabel(`🏷️ ${matchedTag}`);
                          const nextCfg = { ...externalApiConfig, modelsCountry: '', tag: matchedTag, profileEthnicity: '' };
                          setExternalApiConfig(nextCfg);
                          setIsSearchSuggestionsOpen(false);
                          void fetchExternalLiveModels(nextCfg, { offsetOverride: 0 });
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#1e2638] text-xs text-cyan-300 flex items-center justify-between cursor-pointer"
                      >
                        <span>🏷️ {matchedTag}</span>
                        <span className="text-[10px] text-slate-400">Live API Tag</span>
                      </button>
                    ))}
                  {externalDicts.country
                    .filter(code => formatCountryLabel(code).toLowerCase().includes(searchQuery.trim().toLowerCase()))
                    .slice(0, 4)
                    .map(code => (
                      <button
                        key={code}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          const lbl = formatCountryLabel(code);
                          setSearchQuery(lbl);
                          setActiveSmartSearchLabel(lbl);
                          const nextCfg = { ...externalApiConfig, modelsCountry: code, tag: '', profileEthnicity: '' };
                          setExternalApiConfig(nextCfg);
                          setIsSearchSuggestionsOpen(false);
                          void fetchExternalLiveModels(nextCfg, { offsetOverride: 0 });
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[#1e2638] text-xs text-emerald-300 flex items-center justify-between cursor-pointer"
                      >
                        <span>{formatCountryLabel(code)}</span>
                        <span className="text-[10px] text-slate-400">Country Live</span>
                      </button>
                    ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Actions Zone */}
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-2.5 shrink-0 relative">
          
          {/* RANDOM VIDEO CALL */}
          <button
            onClick={handleOpenRandomCall}
            aria-label="Random Video Call"
            className="flex items-center justify-center gap-1.5 bg-[#182032] hover:bg-[#222c44] border border-cyan-500/50 text-cyan-300 px-2 sm:px-3 py-1.5 sm:py-2 min-h-[34px] sm:min-h-[40px] rounded-lg sm:rounded-xl font-bold text-xs lg:text-sm shadow transition-all whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400 shrink-0" />
            <span className="hidden sm:inline">Random Call</span>
          </button>

          {/* AVAIL VIDEO CALL */}
          <button 
            onClick={() => handleAvailVideoCall()}
            className="theme-cta flex items-center justify-center gap-1 sm:gap-2 hover:opacity-95 px-2 sm:px-4 py-1.5 sm:py-2 min-h-[34px] sm:min-h-[40px] rounded-lg sm:rounded-xl font-black text-[10px] sm:text-xs lg:text-sm shadow-lg transition-transform hover:scale-105 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Video className="w-3 h-3 sm:w-4 sm:h-4 fill-current shrink-0" />
            <span className="sm:hidden">{isAdminLoggedIn || isObmFreeUser ? 'FREE ✅' : hasAvailVideoCall ? 'VIP ✅' : 'CALL'}</span>
            <span className="hidden sm:inline">{isAdminLoggedIn ? 'Admin Free Watch ✅' : isObmFreeUser ? 'Free Watch (OBM) ✅' : hasAvailVideoCall ? 'VIP Active ✅' : 'AVAIL VIDEO CALL'}</span>
          </button>

          {/* GO LIVE / MODEL STUDIO (LOGGED-IN MODELS ONLY; SIGN UP LINK IS IN ADMIN DASHBOARD) */}
          {loggedInModelId && !maleUser.isRegistered ? (
            <button 
              onClick={handleOpenModelDashboard}
              className="hidden lg:flex items-center gap-2 bg-[#1f2636] hover:bg-[#2a3348] text-amber-400 px-3.5 py-2 min-h-[40px] rounded-xl font-bold text-xs lg:text-sm border border-amber-500/40 transition-all whitespace-nowrap shrink-0"
            >
              <Radio className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
              <span>{isModelLiveBroadcast ? '🔴 LIVE NOW (Model)' : 'Go Live / Model Studio'}</span>
            </button>
          ) : null}

          {/* ADMIN QUICK PANEL, THEMES & LOG OUT (When Admin is Logged In) */}
          {isAdminLoggedIn && !isAdminBlockedUser && (
            <div className="hidden md:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAdminActiveTab('themes');
                  setIsAdminDashboardOpen(true);
                }}
                className="flex items-center gap-1.5 bg-[#1b1910] hover:bg-[#2a2515] border border-yellow-400/50 text-yellow-200 px-2.5 py-2 min-h-[38px] sm:min-h-[40px] rounded-xl font-bold text-xs shadow transition-all whitespace-nowrap cursor-pointer"
                title="Change Website Theme & Netflix Layout Design (20 Yellow Presets)"
              >
                <Palette className="w-3.5 h-3.5 text-yellow-400" />
                <span className="hidden xl:inline">Themes ({activeSiteTheme.number})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminActiveTab('admin_live_panel');
                  setIsAdminDashboardOpen(true);
                }}
                className="flex items-center gap-1.5 bg-gradient-to-r from-pink-600/30 to-rose-600/30 hover:from-pink-600/45 hover:to-rose-600/45 border border-pink-400/50 text-pink-200 px-3 py-2 min-h-[38px] sm:min-h-[40px] rounded-xl font-bold text-xs shadow transition-all whitespace-nowrap cursor-pointer"
                title="Open Admin Synced Models Live Panel (Free Watch)"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-pink-300" />
                <span>Admin Panel</span>
              </button>
              <button
                type="button"
                onClick={handleAdminLogout}
                className="flex items-center gap-1 bg-[#1e1520] hover:bg-red-600/30 border border-red-500/40 text-red-300 px-2.5 py-2 min-h-[38px] sm:min-h-[40px] rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer"
                title="Admin Log Out"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Admin Out</span>
              </button>
            </div>
          )}

          {/* Profile / Settings Dropdown Trigger */}
          <div className="relative">
            {(() => {
              const loggedInModel = modelsList.find(m => m.id === loggedInModelId) || null;
              const isAnyLoggedIn = maleUser.isRegistered || loggedInModel !== null;
              const activeProfilePic = maleUser.isRegistered
                ? maleUser.profilePic
                : (loggedInModel ? loggedInModel.profilePic : '');

              return (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {/* Direct Homepage Log In / Log Out Button (always accessible even when user account is switched OFF) */}
                  {isAnyLoggedIn ? (
                    <button
                      type="button"
                      onClick={handleLogoutAccount}
                      className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[34px] sm:min-h-[40px] rounded-lg sm:rounded-xl bg-[#1a1522] hover:bg-rose-600/25 border border-rose-500/45 text-rose-300 font-bold text-[10px] sm:text-xs shadow transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      title="Log Out Account"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                      <span>Log Out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError('');
                        setLoginRole('user');
                        setLoginIdentifier('');
                        setLoginPassword('');
                        setIsLoginModalOpen(true);
                      }}
                      className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 min-h-[34px] sm:min-h-[40px] rounded-lg sm:rounded-xl bg-[#142235] hover:bg-[#1c304a] border border-emerald-500/45 text-emerald-300 font-bold text-[10px] sm:text-xs shadow transition-all whitespace-nowrap shrink-0 cursor-pointer"
                      title="Log In User Account"
                    >
                      <KeyRound className="w-3.5 h-3.5 shrink-0" />
                      <span>Log In</span>
                    </button>
                  )}

                  <button 
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-pink-500 to-cyan-400 p-0.5 flex items-center justify-center shadow-md cursor-pointer hover:scale-105 transition-transform focus:outline-none shrink-0"
                    aria-label="Account Menu"
                  >
                    {activeProfilePic ? (
                      <img 
                        src={activeProfilePic} 
                        alt="User Profile" 
                        className="w-full h-full rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#121622] flex items-center justify-center text-white">
                        <User className="w-4 h-4 sm:w-5 sm:h-5 text-slate-300" />
                      </div>
                    )}
                  </button>

                  {/* Profile Dropdown Menu */}
                  {isProfileMenuOpen && (
                    <>
                      <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsProfileMenuOpen(false)}
                      />
                      <div className="absolute top-full right-0 mt-2 w-72 max-w-[calc(100vw-1rem)] max-h-[82dvh] overflow-y-auto bg-[#141925] border border-[#2d3a54] rounded-2xl shadow-2xl py-2 z-50 text-slate-200 divide-y divide-[#212a3d]">
                        <div className="px-4 py-3 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-full border border-pink-500 overflow-hidden bg-[#121622] flex items-center justify-center shrink-0">
                              {activeProfilePic ? (
                                <img src={activeProfilePic} alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <User className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                            <div className="overflow-hidden">
                              <h4 className="font-bold text-white text-xs truncate">
                                {maleUser.isRegistered
                                  ? `@${maleUser.username}`
                                  : (loggedInModel ? loggedInModel.stageName : 'Guest Account')}
                              </h4>
                              {isAnyLoggedIn ? (
                                <span 
                                  onClick={() => {
                                    const newPic = prompt('Enter Image URL for your Profile Picture:', activeProfilePic);
                                    if (newPic !== null) {
                                      if (maleUser.isRegistered) {
                                        const updatedUser = { ...maleUser, profilePic: newPic };
                                        setMaleUser(updatedUser);
                                        const norm = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
                                        const nextUsers = registeredUsers.map(u =>
                                          u.username.trim().replace(/^@/, '').toLowerCase() === norm ? updatedUser : u
                                        );
                                        setRegisteredUsers(nextUsers);
                                        try {
                                          localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
                                          localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
                                        } catch {}
                                      } else if (loggedInModel) {
                                        setModelsList(prev => prev.map(m => m.id === loggedInModel.id ? { ...m, profilePic: newPic } : m));
                                      }
                                    }
                                  }}
                                  className="text-[10px] text-pink-400 font-medium cursor-pointer hover:underline block"
                                >
                                  {activeProfilePic ? 'Change Profile Pic' : '+ Upload Profile Pic'}
                                </span>
                              ) : (
                                <span className="text-[10px] text-cyan-300 font-semibold block">User &amp; OBM User Account</span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsProfileMenuOpen(false)}
                            className="p-1.5 rounded-lg bg-[#1d2436] text-slate-300 hover:text-white cursor-pointer shrink-0"
                            aria-label="Close Profile Menu"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {!isAnyLoggedIn && (
                          <div className="p-2.5 space-y-2 bg-[#101520]">
                            <button
                              type="button"
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                setAuthError('');
                                setIsUserRegisterModalOpen(true);
                              }}
                              className="w-full px-3 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 text-white text-xs font-black flex items-center justify-between gap-2 shadow-lg shadow-cyan-500/25 cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <UserPlus className="w-4 h-4 shrink-0" />
                                <span>Sign Up (User / OBM)</span>
                              </span>
                              <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-md font-extrabold">Register</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                setAuthError('');
                                setLoginRole('user');
                                setLoginIdentifier('');
                                setLoginPassword('');
                                setIsLoginModalOpen(true);
                              }}
                              className="w-full px-3 py-2.5 rounded-xl bg-[#182235] hover:bg-[#202d46] border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <KeyRound className="w-4 h-4 shrink-0" />
                              <span>Log In (User / OBM)</span>
                            </button>
                          </div>
                        )}

                        {/* DIRECT DOWNLOAD CHIKAS APP & INSTALL BUTTON */}
                        <div className="p-2.5 bg-gradient-to-r from-pink-950/60 via-purple-950/40 to-cyan-950/60">
                          <a
                            href="https://raw.githubusercontent.com/binago/Chikass.ph/bc7f05f240ea0ad328a842e5ac67603e3609bc49/chikasph-v1.0.0-1%20(1).apk"
                            download="chikasph.apk"
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              setIsProfileMenuOpen(false);
                              showToast('Nagsisimula na ang direct download ng chikasph.apk...', 'success');
                            }}
                            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-pink-600 via-rose-500 to-cyan-500 hover:opacity-95 text-white font-black text-xs shadow-lg flex items-center justify-between gap-2 group transition-all border border-pink-400/40 cursor-pointer"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="p-1.5 bg-white/20 rounded-lg group-hover:scale-110 transition-transform">
                                <DownloadCloud className="w-4 h-4 text-white" />
                              </div>
                              <div className="min-w-0 text-left">
                                <span className="block font-black truncate text-[11px] sm:text-xs text-white">Download Chikas App</span>
                                <span className="block text-[9px] text-cyan-200 font-medium truncate">Direct APK Download &amp; Install</span>
                              </div>
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-white text-pink-600 text-[10px] font-black uppercase shrink-0 shadow">
                              APK
                            </span>
                          </a>
                        </div>

                        <div className="py-1">
                          {isAnyLoggedIn && (
                          <>
                            {maleUser.isRegistered && (
                              <div className="px-4 py-2.5 space-y-2 border-b border-[#212a3d]">
                                <div className="text-xs text-emerald-400 font-semibold flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-1.5 truncate">
                                    <Check className="w-4 h-4 text-emerald-400 shrink-0" /> @{maleUser.username}
                                  </span>
                                  {isObmPendingApproval ? (
                                    <span className="text-[10px] bg-amber-500/20 text-amber-300 border border-amber-500/40 px-1.5 py-0.5 rounded font-black shrink-0">
                                      PENDING ADMIN
                                    </span>
                                  ) : isObmFreeUser ? (
                                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded font-black shrink-0">
                                      OBM FREE
                                    </span>
                                  ) : null}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsProfileMenuOpen(false);
                                    handleOpenGcashTopUp(150);
                                  }}
                                  title="Tap to Cash In Credit Balance via GCash"
                                  className="w-full flex items-center justify-between text-[11px] bg-[#181d2a] hover:bg-[#222a3d] px-2.5 py-2 rounded-lg border border-amber-500/40 transition-colors cursor-pointer tabular-nums"
                                >
                                  <span className="text-slate-200 flex items-center gap-1.5 font-semibold">
                                    <Wallet className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Credit Balance:
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <strong className="text-amber-400 font-black">₱{maleUser.balanceCredit}.00</strong>
                                    <span className="text-[10px] text-cyan-300 font-bold">+ Cash In</span>
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setIsProfileMenuOpen(false);
                                    setIsBuyTokensModalOpen(true);
                                  }}
                                  title="Tap to Buy Tokens to Gift Models"
                                  className="w-full flex items-center justify-between text-[11px] bg-[#1a2130] hover:bg-[#232c42] px-2.5 py-2 rounded-lg border border-amber-500/30 transition-colors cursor-pointer tabular-nums"
                                >
                                  <span className="text-slate-200 flex items-center gap-1.5 font-semibold">
                                    <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" /> Token Balance:
                                  </span>
                                  <span className="flex items-center gap-1.5">
                                    <strong className="text-amber-300 font-extrabold">{maleUser.tokens ?? 0} Tokens</strong>
                                    <span className="text-[10px] text-amber-400 font-bold">+ Buy</span>
                                  </span>
                                </button>
                                <span className="text-[10px] text-slate-400 block">
                                  {isObmPendingApproval
                                    ? '⏳ Pending Admin Approval — Hintayin munang i-approve ng Admin ang iyong OBM account.'
                                    : isObmFreeUser
                                      ? 'Free Watch (OBM) Active • Naka-unlock lahat ng models nang libre.'
                                      : maleUser.balanceCredit === 0
                                        ? 'Credit balance is ₱0. Top up via GCash & avail bago manood.'
                                        : 'Viewer / Caller Account (Mag-avail sa model para manood ng live)'}
                                </span>
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                  <button
                                    onClick={() => {
                                      setIsProfileMenuOpen(false);
                                      handleOpenGcashTopUp(150);
                                    }}
                                    className="w-full py-2 px-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white text-[10px] font-bold flex items-center justify-center gap-1 shadow"
                                  >
                                    <Wallet className="w-3 h-3" />
                                    <span>Cash In</span>
                                  </button>
                                  <button
                                    onClick={() => {
                                      setIsProfileMenuOpen(false);
                                      setIsBuyTokensModalOpen(true);
                                    }}
                                    className="w-full py-2 px-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:opacity-95 text-black text-[10px] font-black flex items-center justify-center gap-1 shadow"
                                  >
                                    <Coins className="w-3 h-3" />
                                    <span>Buy Tokens</span>
                                  </button>
                                </div>
                              </div>
                            )}

                            {loggedInModel && !maleUser.isRegistered && (
                              <button 
                                onClick={() => { setIsProfileMenuOpen(false); handleOpenModelDashboard(); }}
                                className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-amber-400 transition-colors"
                              >
                                <Radio className="w-4 h-4 text-red-500 animate-pulse" />
                                <span>Go Live Studio & Model Dashboard</span>
                              </button>
                            )}
                          </>
                        )}

                        {isAdminLoggedIn && !isAdminBlockedUser && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                setAdminActiveTab('admin_live_panel');
                                setIsAdminDashboardOpen(true);
                              }}
                              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-pink-300 transition-colors"
                            >
                              <ShieldCheck className="w-4 h-4 text-pink-400" />
                              <span>Admin Synced Models Panel</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                handleAdminLogout();
                              }}
                              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-red-400 transition-colors"
                            >
                              <LogOut className="w-4 h-4 text-red-400" />
                              <span>Admin Log Out</span>
                            </button>
                          </>
                        )}

                        <button 
                          onClick={() => { setIsProfileMenuOpen(false); setIsAppModalOpen(true); }}
                          className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-cyan-400 transition-colors"
                        >
                          <Smartphone className="w-4 h-4 text-cyan-400" />
                          <span>Download Mobile App & APK</span>
                        </button>
                      </div>

                      {/* Lalabas lang ang Log Out button kapag rehistrado o naka-log in na */}
                      {isAnyLoggedIn && (
                        <div className="py-1">
                          <button 
                            onClick={handleLogoutAccount}
                            className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-red-400 transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Log Out</span>
                          </button>
                        </div>
                      )}
                    </div>
                    </>
                  )}
                  </div>
              );
            })()}
          </div>
        </div>
      </header>

      {/* MOBILE SEARCH BAR */}
      <div className="md:hidden px-4 py-2 bg-[#121620] border-b border-[#212635] space-y-2">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            applySmartSearchOrFilter(searchQuery);
          }}
          className="flex items-center relative"
        >
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => {
              const val = e.target.value;
              setSearchQuery(val);
              if (!val.trim()) applySmartSearchOrFilter('');
            }}
            placeholder="Search Pinay, Japanese, Country, Model..."
            className="w-full bg-[#1b2230] border border-[#2d3548] rounded-full py-2 pl-4 pr-16 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#ff007f]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => applySmartSearchOrFilter('')}
              className="absolute right-9 p-1 text-slate-400 hover:text-white"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button type="submit" className="absolute right-2.5 p-1 text-pink-400">
            <Search className="w-4 h-4" />
          </button>
        </form>
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5">
          {[
            { label: '🇵🇭 Pinay', query: 'pinay' },
            { label: '🍒 Teen (18+)', query: 'teen' },
            { label: '💑 Couple', query: 'couple' },
            { label: '🇯🇵 Japanese', query: 'japanese' },
            { label: '🇰🇷 Korean', query: 'korean' },
            { label: '🇹🇭 Thai', query: 'thai' },
            { label: '🌸 Asian', query: 'asian' }
          ].map(preset => (
            <button
              key={preset.query}
              type="button"
              onClick={() => applySmartSearchOrFilter(preset.query)}
              className="px-2.5 py-1 rounded-lg bg-[#1a2234] border border-[#2b3550] text-[10px] font-bold text-slate-200 shrink-0"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* CATEGORIES / FILTER PILLS BAR + QUICK LAYOUT DESIGN TOGGLE */}
      <div className="theme-surface-alt border-b px-3 sm:px-4 lg:px-8 py-2.5 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div className="overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-2 min-w-0 flex-1">
            {(selectedCategory !== 'All' || searchQuery.trim() !== '' || activeSmartSearchLabel) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  applySmartSearchOrFilter('');
                }}
                className="px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-extrabold bg-[#1c2334] hover:bg-[#27314a] border border-cyan-500/40 text-cyan-300 flex items-center gap-1.5 shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to All</span>
              </button>
            )}
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => handleSelectCategory(category)}
                className={`px-3.5 sm:px-4 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-all shrink-0 cursor-pointer ${
                  selectedCategory === category
                    ? 'theme-cta shadow-md'
                    : 'theme-surface border hover:opacity-90'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsLayoutBarOpen(prev => !prev)}
            className={`px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer border transition-all ${
              isLayoutBarOpen ? 'theme-cta shadow-md border-transparent' : 'theme-surface hover:opacity-90'
            }`}
            title="Switch Layout Design"
            aria-expanded={isLayoutBarOpen}
          >
            <Layout className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Layout:</span>
            <span className="font-black">
              {({
                'netflix-rows': 'Rows',
                'netflix-top10': 'Top 10',
                'netflix-rail': 'Sidebar',
                'netflix-bento': 'Bento',
                'netflix-editorial': 'Split',
                'netflix-grid': 'Grid',
              } as Record<ThemeLayoutVariant, string>)[effectiveSiteLayout]}
            </span>
          </button>
        </div>

        {isLayoutBarOpen && (
          <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap scrollbar-none pt-1 border-t" style={{ borderColor: 'var(--theme-border)' }}>
            <span className="text-[11px] font-bold theme-muted shrink-0 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 theme-accent-text" />
              <span>Design Layout:</span>
            </span>
            {(
              [
                { id: 'netflix-rows', label: 'Hero + Rows' },
                { id: 'netflix-top10', label: 'Top 10 Ranked' },
                { id: 'netflix-rail', label: 'Sidebar + Rows' },
                { id: 'netflix-bento', label: 'Bento Stage' },
                { id: 'netflix-editorial', label: 'Magazine Split' },
                { id: 'netflix-grid', label: 'Catalog Wall' },
              ] as Array<{ id: ThemeLayoutVariant; label: string }>
            ).map(opt => {
              const isActive = effectiveSiteLayout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleQuickSwitchLayout(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 cursor-pointer transition-all border ${
                    isActive ? 'theme-cta shadow font-black border-transparent' : 'theme-surface hover:opacity-90'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* MAIN CONTAINER (Supports 6 UI/UX Layout Architectures from Admin Theme Studio) */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 flex flex-col gap-6 sm:gap-8 min-w-0">

        {/* STRICTLY SEPARATED LIVE MODELS & PRIVATE MODELS GRIDS */}
        {(() => {
          const {
            freeLiveModels,
            privateVipModels,
            showFreeLiveSection,
            showPrivateGridSection,
            heroSwitcherModels,
            bentoPickedModels,
            top10Models,
            spotlightLead,
            secondarySpotlight,
            liveChannelsRowModels,
            pinaySpotlightModels,
            railSpotlightModels,
            asianSpotlightModels,
            privateShelfModels,
            remainingPrivateForMainGrid,
            scrollableAllModels,
            freeOnlineCount,
            privateOnlineCount,
            allSyncedOnlineCount,
            localOnlineCount,
            shelfAndRowOnlineCount,
          } = catalogStageData;

          const cardAspectClass =
            activeSiteTheme.cardAspect === 'poster'
              ? 'aspect-[4/5]'
              : activeSiteTheme.cardAspect === 'square'
              ? 'aspect-square'
              : 'aspect-video';

          const hasFullFreeAccess = Boolean(loggedInModelId || isAdminLoggedIn || isObmFreeUser);

          const modelGridClass =
            activeSiteTheme.gridDensity === 'spacious'
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5'
              : activeSiteTheme.gridDensity === 'balanced'
              ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4'
              : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3';

          const visibleFreeLiveModels = scrollableAllModels.slice(0, visibleLiveCount);
          const visibleOnlineCount = shelfAndRowOnlineCount + visibleFreeLiveModels.filter((m) => m.isOnline).length;

          const apiBaseLiveTotal =
            externalGlobalLiveTotal > 0
              ? externalGlobalLiveTotal + localOnlineCount
              : externalModelsTotal > 0
              ? externalModelsTotal + localOnlineCount
              : allSyncedOnlineCount > 0
              ? allSyncedOnlineCount
              : simulatedLiveCount;
          const totalAllLiveModels = isObmOfflineMode ? 0 : Math.max(apiBaseLiveTotal, allSyncedOnlineCount);

          const filterToolbarBlock = (
            <div className="flex flex-col gap-3 border-b pb-3.5" style={{ borderColor: 'var(--theme-border)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="theme-cta text-[11px] sm:text-xs font-black px-2.5 sm:px-3 py-1 rounded-full truncate tabular-nums">
                    {isObmOfflineMode
                      ? `${(freeLiveModels.length + privateVipModels.length).toLocaleString()} Models · Live Offline`
                      : `${totalAllLiveModels.toLocaleString()} All Models Live`}
                  </span>
                  {isAdminLoggedIn ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-yellow-500/15 border border-yellow-400/50 text-yellow-200 px-2.5 py-1 rounded-full">
                      <Unlock className="w-3 h-3 text-yellow-300" />
                      <span>Admin Free Access · Libre Lahat ng Models</span>
                    </span>
                  ) : loggedInModelId ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-yellow-500/15 border border-yellow-400/40 text-yellow-200 px-2.5 py-1 rounded-full">
                      <Unlock className="w-3 h-3 text-yellow-300" />
                      <span>Model Access · Kita Lahat ng Kapwa Models</span>
                    </span>
                  ) : isObmPendingApproval ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-black bg-amber-500/15 border border-amber-500/45 text-amber-300 px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3 shrink-0" />
                      <span>OBM Pending Admin Approval · Hintayin ang Admin</span>
                    </span>
                  ) : isObmOfflineMode ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-rose-500/20 border border-rose-500/50 text-rose-200 px-2.5 py-1 rounded-full">
                      <Lock className="w-3 h-3" />
                      <span>Models Offline · Kita ang mga model pero naka-offline ang live</span>
                    </span>
                  ) : isObmFreeUser ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-2.5 py-1 rounded-full">
                      <Unlock className="w-3 h-3" />
                      <span>Free Watch (OBM) · Libre &amp; Naka-Unlock Lahat ng Models</span>
                    </span>
                  ) : hasFullFreeWatchAccess ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 px-2.5 py-1 rounded-full tabular-nums">
                      <Unlock className="w-3 h-3" />
                      <span>
                        1-Day Free Live Active
                        {vipExpiresAt ? ` (${Math.max(1, Math.ceil((vipExpiresAt - Date.now()) / 3600000))}h left)` : ''}
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsPreviewLockedModalOpen(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-black bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/50 text-rose-200 px-2.5 py-1 rounded-full cursor-pointer transition-colors"
                    >
                      <Lock className="w-3 h-3" />
                      <span>
                        {!maleUser.isRegistered
                          ? 'Register & Avail muna bago manood'
                          : 'Avail muna sa Model para manood ng Live'}
                      </span>
                    </button>
                  )}
                  {isSyncingAllModels && syncAllProgress ? (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-yellow-500/15 border border-yellow-400/40 text-yellow-200 px-2.5 py-1 rounded-full tabular-nums">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Syncing All Live: {syncAllProgress.synced.toLocaleString()} / {Math.max(syncAllProgress.total, totalAllLiveModels).toLocaleString()}...</span>
                    </span>
                  ) : allSyncedOnlineCount > 0 ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold theme-surface border px-2.5 py-1 rounded-full tabular-nums">
                      <CheckCircle className="w-3 h-3 theme-accent-text shrink-0" />
                      <span>
                        {allSyncedOnlineCount.toLocaleString()} Live Synced ({freeOnlineCount.toLocaleString()} Free · {privateOnlineCount.toLocaleString()} Private)
                      </span>
                    </span>
                  ) : null}
                  {activeSmartSearchLabel && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold bg-yellow-500/20 border border-yellow-400/50 text-yellow-200 px-2.5 py-1 rounded-full">
                      <span>Showing: {activeSmartSearchLabel}</span>
                      <button
                        type="button"
                        onClick={() => applySmartSearchOrFilter('')}
                        className="hover:text-white cursor-pointer"
                        title="Reset filter"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
                <button
                  onClick={handleOpenRandomCall}
                  className="theme-cta flex items-center gap-2 hover:opacity-95 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-black shadow-md shrink-0 cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Random Video Call</span>
                </button>
              </div>

              {/* DICTIONARY FILTER BAR POWERED BY /api/external-dicts */}
              <div className="flex flex-wrap items-center gap-2">
                {[
                  { label: '🌍 All Live', query: '' },
                  { label: '🇵🇭 Pinay', query: 'pinay' },
                  { label: '🍒 Teen (18+)', query: 'teen' },
                  { label: '💑 Couple', query: 'couple' },
                  { label: '🇯🇵 Japanese', query: 'japanese' },
                  { label: '🇰🇷 Korean', query: 'korean' },
                  { label: '🇹🇭 Thai', query: 'thai' },
                  { label: '🇻🇳 Vietnam', query: 'vietnam' },
                  { label: '🇺🇸 USA', query: 'usa' },
                  { label: '💃 Latina', query: 'latina' }
                ].map(chip => {
                  const isChipActive =
                    (!chip.query && selectedCategory === 'All' && !externalApiConfig.modelsCountry && !externalApiConfig.tag && !externalApiConfig.profileEthnicity) ||
                    (chip.query === 'teen' && selectedCategory === '🍒 Teen (18+)') ||
                    (chip.query === 'couple' && selectedCategory === '💑 Couple') ||
                    (chip.query && searchQuery.trim().toLowerCase() === chip.query);
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => {
                        if (!chip.query) {
                          startTransition(() => {
                            setSelectedCategory('All');
                            setSearchQuery('');
                            setActiveSmartSearchLabel('');
                          });
                          const resetCfg = { ...externalApiConfig, modelsCountry: '', tag: '', profileEthnicity: '' };
                          setExternalApiConfig(resetCfg);
                          try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(resetCfg)); } catch {}
                          void syncAllExternalModels(resetCfg);
                        } else if (chip.query === 'teen') {
                          handleSelectCategory('🍒 Teen (18+)');
                        } else if (chip.query === 'couple') {
                          handleSelectCategory('💑 Couple');
                        } else {
                          if (selectedCategory === '🍒 Teen (18+)' || selectedCategory === '💑 Couple') {
                            startTransition(() => setSelectedCategory('All'));
                          }
                          applySmartSearchOrFilter(chip.query);
                        }
                      }}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                        isChipActive
                          ? 'theme-cta shadow font-black'
                          : 'theme-surface border hover:opacity-90'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}

                <select
                  value={externalApiConfig.modelsCountry}
                  onChange={(e) => {
                    const nextCountry = e.target.value;
                    setActiveSmartSearchLabel(nextCountry ? formatCountryLabel(nextCountry) : '');
                    const nextCfg = { ...externalApiConfig, modelsCountry: nextCountry, tag: '' };
                    setExternalApiConfig(nextCfg);
                    try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(nextCfg)); } catch {}
                    if (!nextCountry) {
                      void syncAllExternalModels(nextCfg);
                    } else {
                      void fetchExternalLiveModels(nextCfg, { offsetOverride: 0 });
                    }
                  }}
                  className="theme-input bg-[#151a27] border border-[#273044] text-slate-200 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg focus:outline-none max-w-full sm:max-w-[180px] min-w-0"
                  title="Filter Live Feed by Country (from API Dicts)"
                >
                  <option value="">🌍 Country: All ({externalDicts.country.length})</option>
                  {['ph', 'jp', 'kr', 'th', 'vn', 'id', 'us', 'co', 'ro', 'ru', 'ua', 'br', 'es', 'gb', ...externalDicts.country.filter(c => !['ph', 'jp', 'kr', 'th', 'vn', 'id', 'us', 'co', 'ro', 'ru', 'ua', 'br', 'es', 'gb'].includes(c))].map(code => (
                    <option key={code} value={code}>
                      {formatCountryLabel(code)}
                    </option>
                  ))}
                </select>

                <select
                  value={externalApiConfig.profileEthnicity}
                  onChange={(e) => {
                    const nextEth = e.target.value;
                    setActiveSmartSearchLabel(nextEth ? `${formatDictTokenLabel(nextEth, 'ethnicity')}` : '');
                    const nextCfg = { ...externalApiConfig, profileEthnicity: nextEth, tag: '' };
                    setExternalApiConfig(nextCfg);
                    try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(nextCfg)); } catch {}
                    void fetchExternalLiveModels(nextCfg, { offsetOverride: 0 });
                  }}
                  className="theme-input bg-[#151a27] border border-[#273044] text-slate-200 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg focus:outline-none max-w-full min-w-0"
                  title="Filter by Ethnicity"
                >
                  <option value="">Ethnicity: All</option>
                  {externalDicts.profileEthnicity.map(eth => (
                    <option key={eth} value={eth}>
                      {formatDictTokenLabel(eth, 'ethnicity')}
                    </option>
                  ))}
                </select>

                <select
                  value={externalApiConfig.sortBy}
                  onChange={(e) => {
                    const nextSort = e.target.value;
                    const nextCfg = { ...externalApiConfig, sortBy: nextSort };
                    setExternalApiConfig(nextCfg);
                    try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(nextCfg)); } catch {}
                    void syncAllExternalModels(nextCfg);
                  }}
                  className="theme-input bg-[#151a27] border border-[#273044] text-slate-200 text-[11px] font-semibold px-2.5 py-1.5 rounded-lg focus:outline-none max-w-full min-w-0"
                  title="Sort Live Models"
                >
                  <option value="">📊 Sort: Default</option>
                  {externalDicts.sortBy.map(s => (
                    <option key={s} value={s}>
                      {formatDictTokenLabel(s, '')}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => void syncAllExternalModels()}
                  disabled={isSyncingAllModels}
                  className="theme-cta flex items-center gap-1.5 hover:opacity-95 px-3 py-1.5 rounded-lg text-[11px] font-black disabled:opacity-60 cursor-pointer shadow"
                  title="Sync ALL live models so you can scroll & search anyone"
                >
                  <RefreshCw className={`w-3 h-3 ${isSyncingAllModels ? 'animate-spin' : ''}`} />
                  <span>{isSyncingAllModels ? 'Syncing All...' : 'Sync All Models'}</span>
                </button>
              </div>
            </div>
          );

          const catalogSectionContent = (
            <section className="space-y-6 min-w-0">
              {/* 1. NETFLIX-STYLE TOP STAGE BY ACTIVE LAYOUT ARCHITECTURE */}
              {effectiveSiteLayout === 'netflix-rows' && spotlightLead && (
                <NetflixHeroBillboard
                  leadModel={spotlightLead}
                  switcherModels={heroSwitcherModels}
                  theme={activeSiteTheme}
                  isAdminLoggedIn={isAdminLoggedIn}
                  hasAvailVideoCall={hasFullFreeWatchAccess}
                  isModelsOffline={isObmOfflineMode}
                  fallbackImage={MODEL_ONLINE_PROMO_PIC}
                  onWatchModel={openCatalogModel}
                  onViewProfile={openCatalogModelProfile}
                  onAvailVideoCall={handleAvailSpotlightModel}
                  onOpenRandomCall={handleOpenRandomCall}
                />
              )}

              {effectiveSiteLayout === 'netflix-top10' && (
                <>
                  <NetflixHorizontalRow
                    title="Featured Live Models Today"
                    badgeText={isObmOfflineMode ? 'OFFLINE' : 'LIVE NOW'}
                    subtitle="Most watched streams on CHIKAS.PH right now"
                    models={top10Models}
                    cardAspect={activeSiteTheme.cardAspect}
                    rankedTop10
                    isAdminLoggedIn={isAdminLoggedIn}
                    loggedInModelId={loggedInModelId}
                    hasAvailVideoCall={hasFullFreeWatchAccess}
                    isTrialLocked={isTrialLocked}
                    isModelsOffline={isObmOfflineMode}
                    fallbackImage={MODEL_ONLINE_PROMO_PIC}
                    onSelectModel={openCatalogModel}
                    onViewProfile={openCatalogModelProfile}
                  />
                  {spotlightLead && secondarySpotlight && (
                    <NetflixEditorialSplit
                      spotlights={[spotlightLead, secondarySpotlight]}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                </>
              )}

              {effectiveSiteLayout === 'netflix-rail' && spotlightLead && (
                <NetflixHeroBillboard
                  leadModel={spotlightLead}
                  switcherModels={heroSwitcherModels}
                  theme={activeSiteTheme}
                  isAdminLoggedIn={isAdminLoggedIn}
                  hasAvailVideoCall={hasFullFreeWatchAccess}
                  isModelsOffline={isObmOfflineMode}
                  fallbackImage={MODEL_ONLINE_PROMO_PIC}
                  onWatchModel={openCatalogModel}
                  onViewProfile={openCatalogModelProfile}
                  onAvailVideoCall={handleAvailSpotlightModel}
                  onOpenRandomCall={handleOpenRandomCall}
                />
              )}

              {effectiveSiteLayout === 'netflix-bento' && spotlightLead && (
                <NetflixBentoStage
                  spotlightLead={spotlightLead}
                  miniFeatures={bentoPickedModels.slice(1, 3)}
                  isAdminLoggedIn={isAdminLoggedIn}
                  hasAvailVideoCall={hasFullFreeWatchAccess}
                  isModelsOffline={isObmOfflineMode}
                  fallbackImage={MODEL_ONLINE_PROMO_PIC}
                  onSelectModel={openCatalogModel}
                  onViewProfile={openCatalogModelProfile}
                  onAvailVideoCall={handleAvailSpotlightModel}
                />
              )}

              {effectiveSiteLayout === 'netflix-editorial' && spotlightLead && secondarySpotlight && (
                <NetflixEditorialSplit
                  spotlights={[spotlightLead, secondarySpotlight]}
                  isModelsOffline={isObmOfflineMode}
                  fallbackImage={MODEL_ONLINE_PROMO_PIC}
                  onSelectModel={openCatalogModel}
                  onViewProfile={openCatalogModelProfile}
                />
              )}

              {effectiveSiteLayout === 'netflix-grid' && top10Models.length > 0 && (
                <NetflixHorizontalRow
                  title="Live Quick Watch"
                  badgeText={isObmOfflineMode ? 'OFFLINE' : 'LIVE NOW'}
                  models={top10Models}
                  cardAspect={activeSiteTheme.cardAspect}
                  rankedTop10
                  isAdminLoggedIn={isAdminLoggedIn}
                  loggedInModelId={loggedInModelId}
                  hasAvailVideoCall={hasFullFreeWatchAccess}
                  isTrialLocked={isTrialLocked}
                  isModelsOffline={isObmOfflineMode}
                  fallbackImage={MODEL_ONLINE_PROMO_PIC}
                  onSelectModel={openCatalogModel}
                  onViewProfile={openCatalogModelProfile}
                />
              )}

              {/* FILTER BAR & DICTIONARY CONTROLS */}
              {filterToolbarBlock}

              {externalModelsError && (
                <div className="bg-amber-950/30 border border-amber-500/30 text-amber-200 text-[11px] px-3 py-2 rounded-xl flex items-center justify-between gap-2">
                  <span>Live Feed Notice: {externalModelsError}</span>
                  <button type="button" onClick={() => void syncAllExternalModels()} className="underline font-bold cursor-pointer">
                    Retry Sync
                  </button>
                </div>
              )}

              {/* 2. NETFLIX HORIZONTAL SWIMLANE ROWS */}
              {effectiveSiteLayout === 'netflix-rows' && (
                <div className="space-y-6">
                  {showFreeLiveSection && top10Models.length > 0 && (
                    <NetflixHorizontalRow
                      title="Live Showcase on CHIKAS.PH"
                      badgeText={isObmOfflineMode ? 'OFFLINE' : 'LIVE NOW'}
                      subtitle={isObmOfflineMode ? 'Naka-offline muna ang live' : 'Live rooms online now'}
                      models={top10Models}
                      cardAspect={activeSiteTheme.cardAspect}
                      rankedTop10
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                  {showFreeLiveSection && liveChannelsRowModels.length > 0 && (
                    <NetflixHorizontalRow
                      title="Live Channels Now"
                      badgeText={isObmOfflineMode ? 'OFFLINE' : hasFullFreeWatchAccess || isAdminLoggedIn || loggedInModelId ? 'UNLOCKED' : 'AVAIL LIVE'}
                      subtitle="Swipe or scroll right for more channels"
                      models={liveChannelsRowModels}
                      cardAspect={activeSiteTheme.cardAspect}
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                  {showFreeLiveSection && pinaySpotlightModels.length > 0 && (
                    <NetflixHorizontalRow
                      title="Pinay & Manila Spotlight"
                      badgeText="PINAY"
                      models={pinaySpotlightModels}
                      cardAspect={activeSiteTheme.cardAspect}
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                  {privateShelfModels.length > 0 && (
                    <NetflixHorizontalRow
                      title="VIP Private Solo Collection"
                      badgeText={isObmOfflineMode ? 'OFFLINE' : isObmFreeUser || isAdminLoggedIn ? 'FREE UNLOCKED' : 'VIP SOLO'}
                      subtitle={isObmOfflineMode ? 'Naka-offline muna ang live ng mga model' : isObmFreeUser ? 'Naka-unlock lahat ng Private Models para sa iyong OBM account' : '15 Mins ₱150 · 1 Hour ₱500 + 1-Day Free Live'}
                      models={privateShelfModels}
                      cardAspect={activeSiteTheme.cardAspect}
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                  {showFreeLiveSection && asianSpotlightModels.length > 0 && (
                    <NetflixHorizontalRow
                      title="Asian & Global Live Channels"
                      badgeText="GLOBAL"
                      models={asianSpotlightModels}
                      cardAspect={activeSiteTheme.cardAspect}
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                </div>
              )}

              {(effectiveSiteLayout === 'netflix-rail' || effectiveSiteLayout === 'netflix-editorial' || effectiveSiteLayout === 'netflix-top10') && (
                <div className="space-y-6">
                  {effectiveSiteLayout !== 'netflix-top10' && showFreeLiveSection && railSpotlightModels.length > 0 && (
                    <NetflixHorizontalRow
                      title="Pinay Spotlight Row"
                      badgeText="PINAY"
                      models={railSpotlightModels}
                      cardAspect={activeSiteTheme.cardAspect}
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                  {privateShelfModels.length > 0 && (
                    <NetflixHorizontalRow
                      title="VIP Private Models Shelf"
                      badgeText={isObmOfflineMode ? 'OFFLINE' : isObmFreeUser || isAdminLoggedIn ? 'FREE UNLOCKED' : 'PRIVATE VIP'}
                      models={privateShelfModels}
                      cardAspect={activeSiteTheme.cardAspect}
                      isAdminLoggedIn={isAdminLoggedIn}
                      loggedInModelId={loggedInModelId}
                      hasAvailVideoCall={hasFullFreeWatchAccess}
                      isTrialLocked={isTrialLocked}
                      isModelsOffline={isObmOfflineMode}
                      fallbackImage={MODEL_ONLINE_PROMO_PIC}
                      onSelectModel={openCatalogModel}
                      onViewProfile={openCatalogModelProfile}
                    />
                  )}
                </div>
              )}

              {/* 3. FULL SCROLLABLE CATALOG WALL (Bento Dual Split vs Catalog Grids) */}
              <div className={effectiveSiteLayout === 'netflix-bento' && showFreeLiveSection && showPrivateGridSection ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start' : 'space-y-6'}>
                {/* SECTION A: FREE LIVE MODELS CATALOG */}
                {showFreeLiveSection && (freeLiveModels.length === 0 || visibleFreeLiveModels.length > 0) && (
                  <div className={`${effectiveSiteLayout === 'netflix-bento' && showPrivateGridSection ? 'xl:col-span-8' : ''} space-y-3`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="theme-cta px-2.5 py-1 rounded-lg text-xs font-black">
                          {isAdminLoggedIn
                            ? '👑 All Live Models (Admin Free Watch)'
                            : isObmOfflineMode
                              ? '🔌 All Models Offline'
                              : isObmFreeUser
                                ? '🔓 All Live Models (OBM Free Watch)'
                                : loggedInModelId
                                  ? '🔴 Live Models (Model Open View)'
                                  : isTrialLocked
                                    ? '🔒 Live Models (Temporarily Locked)'
                                    : '🔴 Browse All Live Models'}
                        </span>
                        <span className="theme-muted text-[11px]">
                          {isAdminLoggedIn
                            ? 'Naka-log in bilang Admin — Libreng panoorin lahat ng synced models.'
                            : isObmPendingApproval
                              ? 'Pending Admin Approval: Hintayin munang i-approve ng Admin ang iyong OBM account.'
                              : isObmOfflineMode
                                ? 'Naka-offline muna ang mga models ngayon.'
                                : isObmFreeUser
                                  ? 'Naka-log in gamit ang approved OBM username — Libre manood at nananatiling naka-unlock lahat ng models.'
                                  : loggedInModelId
                                    ? 'Naka-log in bilang Model — Walang lock at kita lahat ng kapwa models.'
                                    : hasFullFreeWatchAccess
                                      ? '1-Day Free Live Unlocked — Malayang makapanood ng live.'
                                      : !maleUser.isRegistered
                                        ? 'Kita ang mga picture, pero kailangan mag-register at mag-avail muna bago makanood ng live.'
                                        : 'Kita ang mga picture, pero kailangan mag-avail muna sa model (₱150 / ₱500) bago makanood ng live.'}
                        </span>
                      </div>
                      <span className="theme-accent-text text-[11px] font-black tabular-nums">
                        Pinay First · Showing {visibleOnlineCount.toLocaleString()} / {allSyncedOnlineCount.toLocaleString()} Online Models
                      </span>
                    </div>
                    {freeLiveModels.length === 0 && remainingPrivateForMainGrid.length === 0 ? (
                      isObmOfflineMode ? (
                        <div className="theme-surface py-12 px-4 text-center rounded-xl border border-rose-500/35 space-y-2.5">
                          <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-400 mx-auto flex items-center justify-center">
                            <Radio className="w-6 h-6" />
                          </div>
                          <h3 className="text-base font-black text-white">All Models Offline</h3>
                          <p className="theme-muted text-xs max-w-md mx-auto">
                            Naka-offline muna ang lahat ng models sa system ngayon. Lalabas ulit sila kapag online na.
                          </p>
                        </div>
                      ) : (
                        <div className="theme-surface py-10 text-center rounded-xl border space-y-2">
                          <p className="theme-muted text-xs">No live models matched your search right now.</p>
                          <button
                            type="button"
                            onClick={() => {
                              startTransition(() => {
                                setSelectedCategory('All');
                                setSearchQuery('');
                                setActiveSmartSearchLabel('');
                              });
                              const resetCfg = { ...externalApiConfig, modelsCountry: '', tag: '', profileEthnicity: '' };
                              setExternalApiConfig(resetCfg);
                              void syncAllExternalModels(resetCfg);
                            }}
                            className="theme-cta px-3.5 py-1.5 text-xs font-black rounded-lg cursor-pointer"
                          >
                            Show All Live Models
                          </button>
                        </div>
                      )
                    ) : (
                      <>
                        <div className={`catalog-grid-wall ${effectiveSiteLayout === 'netflix-bento' && showPrivateGridSection ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3' : modelGridClass}`}>
                          {visibleFreeLiveModels.map((model) => {
                            const isPrivateHidden = Boolean(model.isPrivate && !hasAvailVideoCall && !hasFullFreeAccess);
                            const isTrialCardLocked = Boolean(isTrialLocked && !isPrivateHidden && !hasFullFreeAccess);
                            return (
                              <LiveModelCard
                                key={model.id}
                                model={model}
                                cardAspectClass={cardAspectClass}
                                isOwnModelAccount={loggedInModelId === model.id}
                                isObmOfflineMode={isObmOfflineMode}
                                hasFullFreeAccess={hasFullFreeAccess}
                                isAdminLoggedIn={isAdminLoggedIn}
                                isObmFreeUser={isObmFreeUser}
                                isPrivateHidden={isPrivateHidden}
                                isTrialCardLocked={isTrialCardLocked}
                                hasAvailVideoCall={hasAvailVideoCall}
                                loggedInModelId={loggedInModelId}
                                onSelect={openCatalogModel}
                                onViewProfile={openCatalogModelProfile}
                              />
                            );
                          })}
                        </div>
                        {visibleFreeLiveModels.length < scrollableAllModels.length && (
                          <div ref={loadMoreSentinelRef} className="flex flex-wrap items-center justify-center gap-2 pt-3 pb-1">
                            <button
                              type="button"
                              onClick={() => startTransition(() => setVisibleLiveCount((prev) => prev + 36))}
                              className="theme-surface px-5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 shadow cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5 theme-accent-text" />
                              <span>
                                Load More ({visibleFreeLiveModels.length.toLocaleString()} / {scrollableAllModels.length.toLocaleString()})
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => startTransition(() => setVisibleLiveCount((prev) => prev + 120))}
                              className="theme-cta px-5 py-2.5 rounded-xl text-xs font-black shadow cursor-pointer"
                            >
                              Load +120 Models ({scrollableAllModels.length.toLocaleString()} Online)
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* SECTION B: PRIVATE MODELS ONLY */}
                {showPrivateGridSection && (
                  <div className={`${effectiveSiteLayout === 'netflix-bento' && showFreeLiveSection ? 'xl:col-span-4' : ''} theme-surface-alt space-y-3 border rounded-2xl p-3.5 sm:p-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-500/40 text-purple-200 text-xs font-black">
                          🔒 Private Models (VIP Paid Only)
                        </span>
                        <span className="theme-muted text-[11px]">
                          {isAdminLoggedIn
                            ? 'Admin Free Access — Bukas lahat ng Private Models.'
                            : isObmFreeUser
                              ? 'OBM Free Watch — Naka-unlock lahat ng Private Models.'
                              : loggedInModelId
                                ? 'Model Access — Walang lock sa Private Models.'
                                : hasAvailVideoCall
                                  ? '1-Day Free Live Unlocked.'
                                  : '15M ₱150 / 1H ₱500 + 1-Day Free Live.'}
                        </span>
                      </div>
                      <span className="theme-accent-text text-[11px] font-black">{privateVipModels.length} Private</span>
                    </div>
                    <div className={`private-model-grid ${effectiveSiteLayout === 'netflix-bento' && showFreeLiveSection ? 'grid grid-cols-2 gap-2.5' : modelGridClass}`}>
                      {privateVipModels.map((model) => {
                        const isPrivateHidden = Boolean(model.isPrivate && !hasAvailVideoCall && !hasFullFreeAccess);
                        const isTrialCardLocked = Boolean(isTrialLocked && !isPrivateHidden && !hasFullFreeAccess);
                        return (
                          <LiveModelCard
                            key={model.id}
                            model={model}
                            cardAspectClass={cardAspectClass}
                            isOwnModelAccount={loggedInModelId === model.id}
                            isObmOfflineMode={isObmOfflineMode}
                            hasFullFreeAccess={hasFullFreeAccess}
                            isAdminLoggedIn={isAdminLoggedIn}
                            isObmFreeUser={isObmFreeUser}
                            isPrivateHidden={isPrivateHidden}
                            isTrialCardLocked={isTrialCardLocked}
                            hasAvailVideoCall={hasAvailVideoCall}
                            loggedInModelId={loggedInModelId}
                            onSelect={openCatalogModel}
                            onViewProfile={openCatalogModelProfile}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>
          );

          return effectiveSiteLayout === 'netflix-rail' ? (
            <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
              {/* LEFT NETFLIX SIDEBAR NAVIGATION RAIL */}
              <aside className="hidden lg:flex flex-col gap-4 sticky top-20 theme-surface rounded-2xl border p-4">
                <div className="space-y-1 border-b pb-3" style={{ borderColor: 'var(--theme-border)' }}>
                  <span className="theme-accent-text text-[10px] font-black uppercase tracking-wider">
                    Netflix Hub Navigation
                  </span>
                  <h3 className="theme-heading text-sm font-black">
                    {activeSiteTheme.name}
                  </h3>
                </div>
                <div className="space-y-1">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={`rail_${cat}`}
                      type="button"
                      onClick={() => handleSelectCategory(cat)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'theme-cta shadow font-black'
                          : 'hover:bg-white/5 theme-ink'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="border-t pt-3 space-y-2" style={{ borderColor: 'var(--theme-border)' }}>
                  <span className="text-[10px] font-bold uppercase tracking-wider theme-muted">
                    Quick Country &amp; Category Filters
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { label: '🇵🇭 Pinay', query: 'pinay' },
                      { label: '🍒 Teen 18+', query: 'teen' },
                      { label: '💑 Couple', query: 'couple' },
                      { label: '🇯🇵 Japan', query: 'japanese' },
                      { label: '🇰🇷 Korea', query: 'korean' },
                    ].map((q) => (
                      <button
                        key={`rail_q_${q.query}`}
                        type="button"
                        onClick={() => {
                          if (q.query === 'teen') {
                            handleSelectCategory('🍒 Teen (18+)');
                          } else if (q.query === 'couple') {
                            handleSelectCategory('💑 Couple');
                          } else {
                            applySmartSearchOrFilter(q.query);
                          }
                        }}
                        className="px-2 py-1.5 rounded-lg border text-[11px] font-bold text-left hover:opacity-85 cursor-pointer theme-surface-alt"
                      >
                        {q.label}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleAvailVideoCall()}
                  className="theme-cta w-full py-2.5 rounded-xl text-xs font-black shadow cursor-pointer"
                >
                  {isAdminLoggedIn ? 'Admin Free Watch' : isObmFreeUser ? 'OBM Free Watch' : 'VIP Private Call'}
                </button>
              </aside>
              <div className="min-w-0">{catalogSectionContent}</div>
            </div>
          ) : (
            catalogSectionContent
          );
        })()}

        {/* PROMINENT AVAIL VIDEO CALL BANNER */}
        <section className="theme-banner rounded-2xl border p-4 sm:p-6 lg:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6 relative overflow-hidden">
          <div className="space-y-3 z-10 text-center md:text-left min-w-0">
            <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-2xl bg-yellow-400/15 border border-yellow-400/35 theme-accent-text text-[10px] sm:text-xs font-bold uppercase tracking-wider max-w-full">
              <Video className="w-3.5 h-3.5 shrink-0" />
              <span className="break-words text-center md:text-left">PRIVATE SOLO 1 HOUR (₱500) OR 15 MINUTES (₱150) · + 1-DAY FREE LIVE</span>
            </div>
            <h2 className="theme-heading text-xl sm:text-2xl lg:text-4xl font-black text-white leading-tight [text-wrap:balance]">
              Choose an Online &amp; Live Model for a <span className="theme-accent-text">Private Video Call</span>!
            </h2>
            <p className="text-xs lg:text-sm text-slate-300 max-w-xl mx-auto md:mx-0">
              {isAdminLoggedIn
                ? '✅ Admin Mode Active: Libreng panonood sa lahat ng models sa Home Page at Admin Panel — walang bayad at walang auto-logout.'
                : isObmOfflineMode
                  ? '🔌 Naka-offline muna ang live ng mga models ngayon (kita ang mga model pero hindi mabubuksan ang live).'
                  : isObmFreeUser
                    ? '✅ OBM Free Watch Active: Libre kang manood at nananatiling naka-unlock lahat ng Private at Live Models!'
                    : hasAvailVideoCall
                      ? '✅ 1-Day Free Live Pass Active! All Private & Live Models are unlocked.'
                      : '🔒 Select any model and avail 15 mins (₱150) or Private Solo 1 Hour (₱500) to unlock 1-Day Free Live.'}
            </p>
          </div>

          <div className="z-10 shrink-0 w-full md:w-auto flex flex-col gap-2 items-center">
            <button 
              onClick={() => handleAvailVideoCall()}
              className="theme-cta w-full md:w-auto flex items-center justify-center gap-2.5 sm:gap-3 hover:opacity-95 text-white px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-extrabold text-xs sm:text-sm lg:text-base shadow-xl cursor-pointer"
            >
              <Video className="w-5 h-5 fill-white shrink-0" />
              <span>{isAdminLoggedIn || isObmFreeUser ? 'Watch All Models Free 🎥' : hasAvailVideoCall ? 'Start Video Call Now 🎥' : 'AVAIL PRIVATE VIDEO CALL'}</span>
            </button>
            <span className="theme-muted text-[10px] text-slate-400 tabular-nums">Credit Balance: ₱{maleUser.balanceCredit}.00</span>
          </div>
        </section>

        {/* VIDEOS & LIVE MODELS SECTION HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#212635] pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-pink-500/10 p-2 rounded-lg text-pink-500 border border-pink-500/20 shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-white">Featured Videos & Streams</h2>
              <p className="text-xs text-slate-400">
                {isAdminLoggedIn
                  ? '✅ Admin View: Libreng panoorin lahat ng live at private models nang walang oras'
                  : isObmFreeUser
                    ? '✅ OBM Free Watch: Libreng panoorin at naka-unlock lahat ng live at private models'
                    : loggedInModelId
                      ? '✅ Model View: Kita lahat ng kapwa models nang walang lock at walang oras'
                      : hasFullFreeWatchAccess
                        ? '✅ 1-Day Free Live Unlocked'
                        : !maleUser.isRegistered
                          ? '🔒 Mag-register at mag-avail muna bago makanood ng live (All Pictures Visible)'
                          : '🔒 Mag-avail muna sa model bago makanood ng live (All Pictures Visible)'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 shrink-0">
            <span>Filter:</span>
            <span className="text-pink-400 font-semibold">{selectedCategory}</span>
          </div>
        </div>

        {/* VIDEO & LIVE MODEL GRID (ALL MODEL PICTURES VISIBLE; LIVE LOCKED UNTIL AVAILED) */}
        {filteredVideos.length === 0 ? (
          isObmOfflineMode ? (
            <div className="py-14 text-center flex flex-col items-center justify-center gap-2.5 bg-[#121620] rounded-2xl border border-rose-500/35 px-4">
              <Radio className="w-9 h-9 text-rose-400" />
              <h3 className="text-base font-black text-white">Models Offline</h3>
              <p className="text-xs text-slate-400 max-w-md">
                Naka-offline muna ang mga models ngayon at hindi muna makikita.
              </p>
            </div>
          ) : (
            <div className="py-16 sm:py-20 text-center flex flex-col items-center justify-center gap-3 bg-[#121620] rounded-2xl border border-[#212635] px-4">
              <Search className="w-10 h-10 text-slate-500" />
              <h3 className="text-lg font-bold text-white">No items found</h3>
              <button 
                onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                className="mt-2 px-4 py-2 bg-pink-600 text-white text-xs font-bold rounded-lg hover:bg-pink-500"
              >
                Reset Filters
              </button>
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="featured-video-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {filteredVideos.slice(0, visibleFeaturedCount).map(video => {
                const isBlurred = Boolean(video.isPrivateModel && !hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn);
                const isTrialStreamLocked = Boolean(isTrialLocked && !video.isPrivateModel && !loggedInModelId && !isAdminLoggedIn);
                const matchingModel = modelsList.find(m => m.stageName === video.creator);
                const isModelOnline = isObmOfflineMode ? false : (matchingModel ? matchingModel.isOnline : true);

                return (
                  <div 
                    key={video.id}
                    onClick={() => openModelStream(video, matchingModel)}
                    className="theme-card group rounded-2xl overflow-hidden border hover:border-[#ff007f]/60 shadow-lg cursor-pointer flex flex-col relative min-w-0"
                  >
                    {/* Thumbnail Container: Picture always 100% visible with ZERO buttons or badges covering it */}
                    <div className="relative aspect-video overflow-hidden bg-[#0b0e17]">
                      <img 
                        src={video.thumbnail} 
                        alt={video.title} 
                        loading="lazy"
                        decoding="async"
                        className="theme-card-img w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Details Container (All Badges & Action Buttons Placed Cleanly Below Photo) */}
                    <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3 min-w-0">
                      <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1 min-w-0">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 shrink-0 ${isModelOnline ? 'bg-red-600 text-white' : 'bg-slate-700 text-rose-200 border border-rose-500/40'}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isModelOnline ? 'bg-white' : 'bg-rose-400'}`}></span>
                              <span>{isModelOnline ? 'LIVE' : 'OFFLINE'}</span>
                            </span>
                            {video.isPrivateModel ? (
                              <span className="bg-gradient-to-r from-purple-700 to-pink-700 text-white text-[9px] font-black px-1.5 py-0.5 rounded border border-purple-400/40 flex items-center gap-1">
                                <Lock className="w-2.5 h-2.5 shrink-0" /> PRIVATE
                              </span>
                            ) : (
                              <span className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded border border-emerald-400/40 flex items-center gap-1">
                                <Coins className="w-2.5 h-2.5 text-amber-300 shrink-0" /> {isObmOfflineMode ? 'OFFLINE' : isTrialStreamLocked ? 'LOCKED · 1D' : 'FREE LIVE'}
                              </span>
                            )}
                            {(isBlurred || isTrialStreamLocked) && !isObmOfflineMode && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[9px] font-bold">
                                {isBlurred ? 'VIP' : !maleUser.isRegistered ? 'Register & Avail' : 'Avail Needed'}
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 shrink-0">
                            {isObmOfflineMode ? 'OFFLINE' : video.duration}
                          </span>
                        </div>

                        <div className="flex items-start gap-2.5 min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openStreamCreatorProfile(video, matchingModel);
                            }}
                            className="w-9 h-9 rounded-full overflow-hidden border border-pink-500/40 shrink-0 cursor-pointer hover:ring-2 hover:ring-cyan-400 transition-all"
                            title={`View ${video.creator} Profile`}
                          >
                            <img 
                              src={video.avatar} 
                              alt={video.creator} 
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </button>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-bold text-white group-hover:text-pink-400 transition-colors line-clamp-2">
                              {video.title}
                            </h3>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openStreamCreatorProfile(video, matchingModel);
                              }}
                              className="flex items-center gap-1 text-xs text-slate-300 hover:text-cyan-300 mt-1 cursor-pointer max-w-full"
                              title={`View ${video.creator} Profile & Account Info`}
                            >
                              <span className="truncate font-semibold">{video.creator}</span>
                              {video.isVerified && <CheckCircle className="w-3 h-3 text-cyan-400 shrink-0" />}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-2 border-t border-[#212635]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="flex items-center gap-1 shrink-0">
                            <Eye className="w-3.5 h-3.5 text-cyan-400" />
                            {video.views}
                          </span>
                          <span>•</span>
                          <span className="truncate">{isObmOfflineMode ? 'Offline' : video.timeAgo}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openStreamCreatorProfile(video, matchingModel);
                            }}
                            className="text-[11px] font-bold px-2 py-1 rounded bg-[#182032] hover:bg-[#232f49] border border-cyan-500/35 text-cyan-300 flex items-center gap-1 cursor-pointer"
                            title={`View ${video.creator} Profile & Account Info`}
                          >
                            <User className="w-3 h-3 shrink-0" />
                            <span>Profile</span>
                          </button>

                          {isObmOfflineMode ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openModelStream(video, matchingModel);
                              }}
                              className="text-[11px] font-bold px-2.5 py-1 rounded bg-slate-800 border border-rose-500/40 text-rose-300 flex items-center gap-1 cursor-pointer"
                            >
                              <Lock className="w-3 h-3 shrink-0" />
                              <span>Model Offline</span>
                            </button>
                          ) : video.isPrivateModel ? (
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                openModelStream(video, matchingModel);
                              }}
                              className={`text-[11px] font-bold px-2.5 py-1 rounded text-white hover:opacity-95 shadow cursor-pointer ${
                                (hasFullFreeWatchAccess || Boolean(loggedInModelId) || isAdminLoggedIn)
                                  ? 'bg-gradient-to-r from-emerald-600 to-teal-600'
                                  : 'bg-gradient-to-r from-pink-600 to-rose-600'
                              }`}
                            >
                              {(hasFullFreeWatchAccess || Boolean(loggedInModelId) || isAdminLoggedIn) ? 'Watch Clear' : 'Register & Avail'}
                            </button>
                          ) : (
                            <button 
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                openModelStream(video, matchingModel);
                              }}
                              className={`text-[11px] font-bold px-2.5 py-1 rounded hover:opacity-95 shadow cursor-pointer flex items-center gap-1 ${
                                isTrialStreamLocked
                                  ? 'bg-gradient-to-r from-amber-500 to-pink-600 text-white'
                                  : 'bg-gradient-to-r from-amber-500 to-yellow-500 text-black'
                              }`}
                            >
                              {isTrialStreamLocked ? (
                                <>
                                  <Lock className="w-3 h-3 shrink-0" />
                                  <span>{!maleUser.isRegistered ? 'Register & Avail' : 'Avail to Watch'}</span>
                                </>
                              ) : (
                                <>
                                  <Coins className="w-3 h-3 shrink-0" />
                                  <span>Gift Token</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {visibleFeaturedCount < filteredVideos.length && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => startTransition(() => setVisibleFeaturedCount((prev) => prev + 24))}
                  className="px-5 py-2.5 rounded-xl bg-[#182032] hover:bg-[#222d46] border border-pink-500/40 text-pink-200 text-xs font-extrabold shadow cursor-pointer"
                >
                  Show More Streams ({Math.min(visibleFeaturedCount, filteredVideos.length).toLocaleString()} / {filteredVideos.length.toLocaleString()})
                </button>
              </div>
            )}
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="theme-surface-alt theme-footer mt-auto border-t py-7 sm:py-8 px-4 sm:px-6 lg:px-8 text-xs text-slate-400">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl overflow-hidden border-2 border-yellow-400/70 bg-white p-0.5 shrink-0 flex items-center justify-center shadow-md shadow-orange-500/20">
              <img 
                src={CHIKAS_SYSTEM_LOGO_URL} 
                alt="CHIKAS.PH Logo" 
                onError={(e) => { e.currentTarget.src = '/chikas-logo.jpg'; }}
                className="w-full h-full object-cover object-center rounded-xl scale-105"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="font-black text-base tracking-tight inline-flex items-center">
                <span className="chikas-fire-text">CHIKAS</span>
                <span className="text-yellow-400 font-black">.PH</span>
              </span>
              <p className="theme-muted text-[11px] text-slate-500">© 2026 CHIKAS.PH Entertainment Inc. 18+ Adult Portal.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-slate-400 font-medium">
            <a href="#" className="hover:text-pink-400 transition-colors py-1">Privacy Policy</a>
            <a href="#" className="hover:text-pink-400 transition-colors py-1">Terms of Service</a>
            <a 
              href="#" 
              className="hover:text-pink-400 transition-colors py-1" 
              onClick={(e) => {
                e.preventDefault();
                handleOpenModelDashboard();
              }}
            >
              Model Payout Dashboard
            </a>
            <a href="#" className="hover:text-pink-400 transition-colors py-1">Contact Us</a>
          </div>

          <div className="flex items-center gap-2.5 bg-[#131824] px-4 py-2 rounded-xl border border-[#212838] text-white shrink-0">
            <Globe className="w-4 h-4 text-pink-400 shrink-0" />
            <span className="font-semibold text-xs">Philippines (18+ Verified)</span>
          </div>
        </div>
      </footer>
      </>
      )}

      {/* 1. MALE USER REGISTRATION MODAL */}
      {isUserRegisterModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-cyan-500/40 rounded-2xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => setIsUserRegisterModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button"
                onClick={() => setIsUserRegisterModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-full mx-auto flex items-center justify-center shadow-xl shadow-cyan-500/30">
                <UserPlus className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <h2 className="text-xl font-black text-white">User &amp; OBM Sign Up</h2>
              <p className="text-xs text-slate-300">
                Para sa Regular Users at OBM Users. Ang regular user ay kailangan mag-avail ng VIP/Call para makanood ng live; ang OBM account ay dadaan sa Admin Approval.
              </p>
            </div>

            {authError && isUserRegisterModalOpen && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {authError}
              </div>
            )}

            <form onSubmit={handleUserRegisterSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Username *</label>
                <input 
                  type="text" 
                  required
                  value={maleUser.username}
                  onChange={(e) => setMaleUser({...maleUser, username: e.target.value})}
                  placeholder="e.g. jondoe_ph"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Full Name *</label>
                <input 
                  type="text" 
                  required
                  value={maleUser.fullName}
                  onChange={(e) => setMaleUser({...maleUser, fullName: e.target.value})}
                  placeholder="e.g. Juan Dela Cruz"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Password *</label>
                <input 
                  type="password" 
                  required
                  value={maleUser.password}
                  onChange={(e) => setMaleUser({...maleUser, password: e.target.value})}
                  placeholder="Enter your password"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">GCash Number *</label>
                <input 
                  type="text" 
                  required
                  value={maleUser.gcashNumber}
                  onChange={(e) => setMaleUser({...maleUser, gcashNumber: e.target.value})}
                  placeholder="09123456789"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-90 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg shadow-cyan-500/30 transition-all"
              >
                Register & Continue 🚀
              </button>
            </form>
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => { setAuthError(''); setIsUserRegisterModalOpen(false); setLoginRole('user'); setIsLoginModalOpen(true); }}
                className="text-xs text-emerald-400 hover:underline font-semibold"
              >
                Already have an account? Log In here
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MODEL SELECTION & AVAIL MODAL (15M / ₱150 or Private Solo 1H / ₱500) */}
      {isVideoCallModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-pink-500/30 rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between gap-2 border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={() => setIsVideoCallModalOpen(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-bold border border-[#2c3650]"
                >
                  <ArrowLeft className="w-4 h-4 text-cyan-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleBackToHomeFromCashIn}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-600/20 text-pink-300 hover:bg-pink-600/30 text-xs font-bold border border-pink-500/30"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </button>
              </div>
              <button 
                type="button"
                onClick={() => setIsVideoCallModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">

            <div className="text-center space-y-2">
              <div className="w-16 h-16 bg-gradient-to-tr from-pink-600 to-cyan-500 rounded-full mx-auto flex items-center justify-center shadow-xl shadow-pink-500/30 animate-pulse">
                <Video className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-black text-white">Select Model & Call Package</h2>
              <p className="text-xs text-slate-300">
                @<span className="text-cyan-400 font-bold">{maleUser.username || 'user'}</span> | Credit Balance: <strong className="text-amber-400">₱{maleUser.balanceCredit}.00</strong>
              </p>
              <span className="text-[11px] text-emerald-300 block">
                You can avail any model as long as you have sufficient Credit Balance.
              </span>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Choose Model to Avail & Unlock All Streams</label>
                <select 
                  value={selectedModel.stageName}
                  onChange={(e) => {
                    const m = [...modelsList, ...externalModelsList].find(item => item.stageName === e.target.value);
                    if (m) setSelectedModel(m);
                  }}
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
                >
                  {!selectedModel.isPrivate && (
                    <option value={selectedModel.stageName}>
                      🔴 {selectedModel.stageName} (Live Model · Unlock Unlimited)
                    </option>
                  )}
                  {[...modelsList]
                    .filter(m => Boolean(m.isPrivate))
                    .sort(compareModelsPinayOnlineFirst)
                    .map(model => (
                    <option key={model.id} value={model.stageName}>
                      🔒 {model.stageName} ({model.isOnline ? '🟢 Online & Live' : '⚪ Available'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Package Selector: 15 Mins (₱150) vs Private Solo 1 Hour (₱500) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300">Select Video Call Duration</label>
                <div className="grid grid-cols-2 gap-3">
                  <div 
                    onClick={() => setCallPackage('15min')}
                    className={`p-3.5 rounded-xl border cursor-pointer text-center transition-all ${callPackage === '15min' ? 'bg-pink-600/20 border-pink-500 text-white shadow-lg' : 'bg-[#192030] border-[#2d374f] text-slate-400 hover:border-slate-500'}`}
                  >
                    <span className="text-xs font-bold block">15 Minutes Call</span>
                    <span className="text-base font-black text-pink-400">₱150</span>
                  </div>

                  <div 
                    onClick={() => setCallPackage('1hour')}
                    className={`p-3.5 rounded-xl border cursor-pointer text-center transition-all ${callPackage === '1hour' ? 'bg-cyan-600/20 border-cyan-500 text-white shadow-lg' : 'bg-[#192030] border-[#2d374f] text-slate-400 hover:border-slate-500'}`}
                  >
                    <span className="text-xs font-bold block">Private Solo 1 Hour</span>
                    <span className="text-base font-black text-cyan-400">₱500</span>
                  </div>
                </div>
              </div>

              {/* Selected Model Photo Album Preview (Hidden until Paid for Private Models) */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Model Photo Album Preview</label>
                {selectedModel.isPrivate && !hasFullFreeWatchAccess && !isAdminLoggedIn ? (
                  <div className="bg-[#0e111a] border border-purple-500/35 rounded-xl p-3 flex items-center gap-2.5 text-xs text-slate-300">
                    <Lock className="w-4 h-4 text-pink-400 shrink-0" />
                    <span>🔒 Private Model photos are hidden until payment is completed.</span>
                  </div>
                ) : (
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {selectedModel.album.map((photo, idx) => (
                      <img key={idx} src={photo} alt="Album" className="w-16 h-16 object-cover rounded-lg border border-pink-500/30 shrink-0" referrerPolicy="no-referrer" />
                    ))}
                  </div>
                )}
              </div>

              {maleUser.balanceCredit < (callPackage === '1hour' ? 500 : 150) ? (() => {
                const neededAmount = callPackage === '1hour' ? 500 : 150;

                return (
                <div className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-4 space-y-3 text-center">
                  <p className="text-xs text-amber-300 font-semibold">
                    Your Credit Balance is <strong className="text-white">₱{maleUser.balanceCredit}.00</strong>. Top up your credit balance to avail <strong className="text-pink-400">{selectedModel.stageName}</strong>.
                  </p>

                  <button
                    type="button"
                    onClick={() => handleOpenGcashTopUp(neededAmount)}
                    className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-95 text-black font-extrabold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Wallet className="w-4 h-4 shrink-0" />
                    <span>Cash In (₱{neededAmount})</span>
                  </button>
                </div>
                );
              })() : (
                <button 
                  onClick={handlePaymentSuccess}
                  className="w-full bg-gradient-to-r from-pink-600 via-rose-600 to-[#00a2ff] hover:opacity-95 text-white font-extrabold py-3.5 rounded-xl text-sm shadow-lg shadow-pink-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay {callPackage === '1hour' ? '₱500 (1 Hour)' : '₱150 (15 Mins)'} from Credit Balance 💳</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleBackToHomeFromCashIn}
                className="w-full bg-[#1b2230] hover:bg-[#28324a] border border-[#2f3b57] text-slate-200 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400" />
                <span>Back to Home</span>
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* 2A-TOKEN. BUY TOKENS MODAL (1 Token = ₱10 GCash for Male Users) */}
      {isBuyTokensModalOpen && (() => {
        const customVal = parseInt(customTokenAmount, 10);
        const effectiveTokens = (!isNaN(customVal) && customVal > 0) ? customVal : selectedTokenPackage;
        const totalCost = effectiveTokens * 10;
        const canPayWithCredit = maleUser.balanceCredit >= totalCost;

        return (
          <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
            <div className="bg-[#121620] border border-amber-500/50 rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
              <div className="flex items-center justify-between gap-2 border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
                <button 
                  type="button"
                  onClick={() => setIsBuyTokensModalOpen(false)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-bold border border-[#2c3650]"
                >
                  <ArrowLeft className="w-4 h-4 text-amber-400" />
                  <span>Back</span>
                </button>
                <div className="flex items-center gap-1.5 bg-amber-500/15 border border-amber-500/30 px-3 py-1 rounded-lg">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black text-amber-300">1 Token = ₱10.00 GCash</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setIsBuyTokensModalOpen(false)}
                  className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
                {/* Header Info */}
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 to-yellow-400 rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-amber-500/30 text-black">
                    <Coins className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-black text-white">Buy Tokens for Live Models</h2>
                  <p className="text-xs text-slate-300 max-w-sm mx-auto">
                    Gamitin ang mga Tokens para mag-gift sa mga paborito mong Live Models habang nanonood ng libreng live stream!
                  </p>
                </div>

                {/* Current User Balances */}
                <div className="grid grid-cols-2 gap-3 bg-[#171d2b] p-3.5 rounded-xl border border-[#263148]">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Available Credit Balance</span>
                    <strong className="text-base sm:text-lg text-emerald-400 font-extrabold tabular-nums">
                      ₱{maleUser.balanceCredit}.00
                    </strong>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-400 block">Current Token Balance</span>
                    <strong className="text-base sm:text-lg text-amber-300 font-black tabular-nums">
                      {maleUser.tokens ?? 0} Tokens 🪙
                    </strong>
                  </div>
                </div>

                {/* Preset Token Packages */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-300 block">Pumili ng Token Package (₱10 bawat isa):</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { tokens: 5, price: 50, tag: '' },
                      { tokens: 10, price: 100, tag: 'Popular 🔥' },
                      { tokens: 20, price: 200, tag: 'Best Value' },
                      { tokens: 50, price: 500, tag: 'VIP Fan' },
                      { tokens: 100, price: 1000, tag: 'Super Fan' }
                    ].map(pkg => (
                      <button
                        key={pkg.tokens}
                        type="button"
                        onClick={() => {
                          setSelectedTokenPackage(pkg.tokens);
                          setCustomTokenAmount('');
                        }}
                        className={`p-3 rounded-xl border text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                          selectedTokenPackage === pkg.tokens && !customTokenAmount
                            ? 'bg-amber-500/20 border-amber-500 text-white shadow-lg shadow-amber-500/20'
                            : 'bg-[#181f30] border-[#26324a] text-slate-300 hover:border-amber-500/50'
                        }`}
                      >
                        {pkg.tag && (
                          <span className="absolute top-1.5 right-1.5 bg-amber-500 text-black text-[9px] font-black px-1.5 py-0.2 rounded">
                            {pkg.tag}
                          </span>
                        )}
                        <span className="text-sm font-black text-amber-300 flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5" /> {pkg.tokens} Tokens
                        </span>
                        <span className="text-xs font-bold text-slate-300 mt-1">₱{pkg.price}.00</span>
                      </button>
                    ))}

                    {/* Custom Tokens Option */}
                    <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${customTokenAmount ? 'bg-amber-500/20 border-amber-500' : 'bg-[#181f30] border-[#26324a]'}`}>
                      <span className="text-[10px] font-bold text-slate-300">Custom Tokens:</span>
                      <div className="flex items-center gap-1 mt-1">
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          placeholder="Hal. 25"
                          value={customTokenAmount}
                          onChange={(e) => setCustomTokenAmount(e.target.value)}
                          className="w-full bg-[#121622] border border-[#2a354c] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-amber-500 font-bold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Summary Box */}
                <div className="bg-[#151c29] p-4 rounded-xl border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Number of Tokens:</span>
                    <strong className="text-white font-bold">{effectiveTokens} Tokens</strong>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>Unit Price (GCash):</span>
                    <span className="text-slate-300">₱10.00 / Token</span>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-2 border-t border-[#26324a]">
                    <span className="font-bold text-white">Total Amount to Pay:</span>
                    <strong className="text-xl font-black text-amber-400">₱{totalCost}.00</strong>
                  </div>
                </div>

                {/* Payment Options */}
                <div className="space-y-3">
                  {/* Option 1: Pay using Credit Balance */}
                  <button
                    type="button"
                    onClick={() => handleBuyTokensWithCredit(effectiveTokens)}
                    disabled={!canPayWithCredit}
                    className={`w-full py-3.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-2 shadow-lg transition-all ${
                      canPayWithCredit
                        ? 'bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black cursor-pointer shadow-amber-500/30'
                        : 'bg-[#1e2536] text-slate-500 border border-[#2d3850] cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    <span>
                      {canPayWithCredit
                        ? `Pay ₱${totalCost}.00 from Credit Balance ⚡`
                        : `Insufficient Credit Balance (₱${maleUser.balanceCredit}.00)`}
                    </span>
                  </button>

                  {/* Option 2: Cash In Credit Balance */}
                  <button
                    type="button"
                    onClick={() => {
                      setIsBuyTokensModalOpen(false);
                      handleOpenGcashTopUp(totalCost);
                    }}
                    className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-600/30 cursor-pointer"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Cash In ₱{totalCost}.00 to Wallet</span>
                  </button>
                </div>

                {/* Token System Rule Information */}
                <div className="bg-[#141a27] border border-slate-700/60 rounded-xl p-3.5 text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                  <div className="flex items-center gap-1.5 font-bold text-amber-400">
                    <Coins className="w-3.5 h-3.5" />
                    <span>Patakaran at Halaga ng Tokens (Token Economics):</span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-300">
                    <li><strong>Bili ng User:</strong> ₱10.00 GCash sa bawat isang (1) Token.</li>
                    <li><strong>Tanggap ng Model:</strong> ₱5.00 Peso cashout value sa bawat isang (1) Token na nai-gift ng nanonood.</li>
                    <li><strong>Free Live Models:</strong> Libreng mapapanood ng lahat; kumikita sila mula sa mga regalong tokens.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 2B. WALLET CASH-IN MODAL */}
      {isGcashSyncModalOpen && (() => {
        const activeTopUpAmount = parseInt(gcashTopUpAmount, 10) || 150;

        return (
        <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-cyan-500/40 rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between gap-2 border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <div className="flex items-center gap-2">
                <button 
                  type="button"
                  onClick={handleCloseCashInModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-bold border border-[#2c3650]"
                >
                  <ArrowLeft className="w-4 h-4 text-cyan-400" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={handleBackToHomeFromCashIn}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-pink-600/20 text-pink-300 hover:bg-pink-600/30 text-xs font-bold border border-pink-500/30"
                >
                  <Home className="w-3.5 h-3.5" />
                  <span>Home</span>
                </button>
              </div>
              <span className="hidden sm:inline text-[11px] font-extrabold text-cyan-300 bg-cyan-500/15 border border-cyan-500/30 px-2.5 py-1 rounded-lg">
                Wallet Cash-In
              </span>
              <button 
                type="button"
                onClick={handleCloseCashInModal}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">

            <div className="text-center space-y-1.5">
              <h2 className="text-xl font-black text-white">Wallet Cash-In</h2>
              <div className="text-xs font-bold text-amber-400">
                Current Credit Balance: ₱{maleUser.balanceCredit}.00
              </div>
            </div>

            {/* AMOUNT SELECTION */}
            <div className="bg-[#161c2a] border border-[#26314a] rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-cyan-300">Select Cash-In Amount (₱) *</label>
                <span className="text-[11px] font-black text-white">₱{activeTopUpAmount}.00</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[150, 500, 1000].map(amt => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setGcashTopUpAmount(String(amt))}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                      gcashTopUpAmount === String(amt)
                        ? 'bg-cyan-600/30 border-cyan-400 text-cyan-200 shadow'
                        : 'bg-[#121620] border-[#2d374f] text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    ₱{amt}
                  </button>
                ))}
              </div>
              <input
                type="number"
                min="50"
                value={gcashTopUpAmount}
                onChange={(e) => setGcashTopUpAmount(e.target.value)}
                placeholder="Custom amount (min ₱50)"
                className="w-full bg-[#121620] border border-[#2d374f] rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            {/* PAYMENT GATEWAY SLOT (CLEAN — READY FOR NEW GATEWAY) */}
            <div className="bg-[#151b29] border border-[#293550] rounded-2xl p-4 text-center space-y-2">
              <CreditCard className="w-6 h-6 text-cyan-400 mx-auto" />
              <h3 className="text-xs font-black text-white">Payment Gateway Slot</h3>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Walang naka-integrate na payment gateway sa ngayon. Handa na ito para sa bagong payment API na ikakabit mo.
              </p>
            </div>

            {gcashPayError && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {gcashPayError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#212635]">
              <button
                type="button"
                onClick={handleCloseCashInModal}
                className="w-full bg-[#1b2230] hover:bg-[#28324a] border border-[#2f3b57] text-white font-bold py-3 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={handleBackToHomeFromCashIn}
                className="w-full bg-pink-600/20 hover:bg-pink-600/30 border border-pink-500/35 text-pink-200 font-bold py-3 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5"
              >
                <Home className="w-4 h-4" />
                <span>Back to Home</span>
              </button>
            </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* 2D. RANDOM VIDEO CALL MODAL */}
      {isRandomCallOpen && (
        <div className="fixed inset-0 z-50 w-full h-[100dvh] bg-[#07090e] flex flex-col overflow-hidden text-white select-none">
          {/* OmeTV Top Header Bar */}
          <div className="h-14 sm:h-16 px-2.5 sm:px-5 bg-[#0a0d14]/90 backdrop-blur-md border-b border-[#1b2234] flex items-center justify-between gap-1.5 sm:gap-2 shrink-0 z-20">
            {/* Brand / Logo */}
            <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
              <button
                onClick={handleCloseRandomCall}
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl bg-[#141b2b] hover:bg-[#1f2940] border border-[#273550] text-slate-200 text-xs font-bold transition-all shrink-0 cursor-pointer"
                title="Back to portal"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400" />
                <span>Back</span>
              </button>
              <div className="hidden xs:flex w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-pink-500 items-center justify-center shadow-md shadow-cyan-500/20 shrink-0">
                <Shuffle className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-base font-black tracking-wide bg-gradient-to-r from-cyan-400 via-blue-400 to-pink-400 bg-clip-text text-transparent whitespace-nowrap">
                    CHIKAS.PH
                  </span>
                  <span className="hidden md:inline text-[10px] uppercase font-black px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 whitespace-nowrap">
                    OmeTV Mode
                  </span>
                </div>
                <p className="hidden sm:block text-[10px] text-slate-400 font-medium">Random Video Call Worldwide</p>
              </div>
            </div>

            {/* Center: Country Selector */}
            <div className="flex items-center gap-1 sm:gap-1.5 bg-[#121724] border border-[#26334d] hover:border-cyan-500/60 transition-all rounded-xl px-2 sm:px-3 py-1.5 shadow-sm min-w-0">
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan-400 shrink-0" />
              <span className="hidden lg:inline text-xs font-semibold text-slate-300">Country:</span>
              <select
                value={randomSelectedCountry}
                onChange={(e) => {
                  const nextC = e.target.value;
                  setRandomSelectedCountry(nextC);
                  if (randomCallPhase === 'connected' || randomCallPhase === 'searching') {
                    startRandomMatchSearch(undefined, nextC);
                  }
                }}
                aria-label="Select Country"
                className="bg-transparent text-white text-[11px] sm:text-sm font-bold outline-none cursor-pointer max-w-[105px] sm:max-w-[200px] truncate"
              >
                {RANDOM_CALL_COUNTRIES.map(c => (
                  <option key={c.code} value={c.code} className="bg-[#121724] text-white">
                    {c.flag} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Right: Partner Status + Close button */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {randomCallPhase === 'connected' && randomMatch && (
                <div className="hidden sm:flex items-center gap-2 bg-[#121724] border border-[#222c42] rounded-xl px-3 py-1">
                  <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${randomMatch.gender === 'female' ? 'bg-pink-500' : 'bg-emerald-500'}`}></span>
                  <span className="text-xs font-black text-white truncate max-w-[100px] md:max-w-[140px]">{randomMatch.name}</span>
                  <span className="text-sm">{randomMatch.countryFlag}</span>
                  {isRandomExtended15Min && randomSecondsLeft !== null ? (
                    <span className="text-[11px] font-black text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/40">
                      💎 VIP {String(Math.floor(randomSecondsLeft / 60)).padStart(2, '0')}:{String(randomSecondsLeft % 60).padStart(2, '0')}
                    </span>
                  ) : (
                    <span className="text-[11px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                      🔴 {String(Math.floor(randomElapsedSeconds / 60)).padStart(2, '0')}:{String(randomElapsedSeconds % 60).padStart(2, '0')}
                    </span>
                  )}
                </div>
              )}

              <button
                onClick={handleCloseRandomCall}
                className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 hover:text-white font-bold text-xs sm:text-sm transition-all shrink-0"
                title="Stop / Exit"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">STOP</span>
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 w-full p-3 sm:p-4 flex flex-col overflow-y-auto max-w-4xl mx-auto justify-start sm:justify-center">
            {/* IDLE SCREEN */}
            {randomCallPhase === 'idle' && (
              <div className="bg-[#181d2a] border border-[#262f44] rounded-2xl p-4 sm:p-6 text-center space-y-4 sm:space-y-5">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-pink-500 mx-auto flex items-center justify-center shadow-lg">
                  <Shuffle className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
                </div>

                <div className="space-y-1">
                  <h4 className="text-base font-black text-white">Ready to start a Random Video Call?</h4>
                  <p className="text-xs text-slate-400">
                    {loggedInModelId
                      ? 'Logged in as Model (Female).'
                      : maleUser.isRegistered
                      ? `Logged in as @${maleUser.username} (Male User).`
                      : 'Select whether you are Male or Female before matching:'}
                  </p>
                </div>

                {/* Country Selection Box */}
                <div className="bg-[#121620] border border-[#262f44] rounded-2xl p-3 sm:p-4 text-left space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#20273a] pb-2">
                    <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>Choose Preferred Match Country:</span>
                    </label>
                    <span className="text-xs font-extrabold text-cyan-300">
                      {RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.flag} {RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.name}
                    </span>
                  </div>

                  {/* Popular Country Quick Pills */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {RANDOM_CALL_COUNTRIES.slice(0, 8).map(c => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setRandomSelectedCountry(c.code)}
                        className={`px-2.5 sm:px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold border transition-all text-left flex items-center gap-1.5 sm:gap-2 min-w-0 ${
                          randomSelectedCountry === c.code
                            ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200 shadow-md shadow-cyan-500/20'
                            : 'bg-[#181d2a] border-[#2b354c] text-slate-300 hover:border-slate-500'
                        }`}
                      >
                        <span className="text-base shrink-0">{c.flag}</span>
                        <span className="truncate">{c.code === 'ALL' ? 'Anywhere' : c.name}</span>
                      </button>
                    ))}
                  </div>

                  {/* Complete Country Dropdown */}
                  <div className="pt-1">
                    <select
                      value={randomSelectedCountry}
                      onChange={(e) => setRandomSelectedCountry(e.target.value)}
                      className="w-full bg-[#181d2a] border border-[#2d374e] rounded-xl px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-cyan-400"
                    >
                      {RANDOM_CALL_COUNTRIES.map(c => (
                        <option key={c.code} value={c.code} className="bg-[#181d2a] text-white">
                          {c.flag} {c.name} {c.code === 'ALL' ? '(Worldwide - Any Country)' : `(${c.code})`}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {!loggedInModelId && !maleUser.isRegistered && (
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      onClick={() => setRandomCallerGender('male')}
                      className={`px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-bold border transition-all ${
                        randomCallerGender === 'male'
                          ? 'bg-cyan-600/25 border-cyan-400 text-cyan-300'
                          : 'bg-[#121620] border-[#2d374f] text-slate-400'
                      }`}
                    >
                      👨 Male (User)
                    </button>
                    <button
                      type="button"
                      onClick={() => setRandomCallerGender('female')}
                      className={`px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-bold border transition-all ${
                        randomCallerGender === 'female'
                          ? 'bg-pink-600/25 border-pink-400 text-pink-300'
                          : 'bg-[#121620] border-[#2d374f] text-slate-400'
                      }`}
                    >
                      👩 Female
                    </button>
                  </div>
                )}

                <button
                  onClick={() => startRandomMatchSearch()}
                  className="w-full sm:w-auto px-5 sm:px-8 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-pink-600 hover:opacity-95 text-white font-extrabold text-xs sm:text-sm shadow-lg inline-flex items-center justify-center gap-2"
                >
                  <Shuffle className="w-4 h-4 shrink-0" />
                  <span className="truncate">Start Random Video Call ({RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.flag} {RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.code === 'ALL' ? 'Worldwide' : RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.name})</span>
                </button>
              </div>
            )}

            {/* SEARCHING SCREEN */}
            {randomCallPhase === 'searching' && (
              <div className="bg-[#181d2a] border border-cyan-500/30 rounded-2xl p-6 sm:p-10 text-center space-y-4">
                <div className="w-16 h-16 rounded-full border-4 border-cyan-400 border-t-transparent animate-spin mx-auto"></div>
                <div className="space-y-1">
                  <h4 className="text-base font-black text-white flex flex-wrap items-center justify-center gap-2">
                    <span>Searching for Random Match</span>
                    <span>{RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.flag}</span>
                    <span className="text-cyan-300">{RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.name}...</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    {randomSelectedCountry === 'ALL'
                      ? 'Matching you with active users from any country worldwide.'
                      : `Matching you with active users from ${RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.name}.`}
                  </p>
                </div>

                {randomSelectedCountry !== 'ALL' && (
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setRandomSelectedCountry('ALL');
                        stopRandomCallStream();
                        startRandomMatchSearch(undefined, 'ALL');
                      }}
                      className="text-xs text-cyan-400 hover:underline inline-flex items-center gap-1 font-semibold"
                    >
                      <Globe className="w-3.5 h-3.5" />
                      <span>Want to match anywhere? Switch to Worldwide Match 🌍</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* CONNECTED VIDEO CALL SCREEN */}
            {randomCallPhase === 'connected' && randomMatch && (
              <div className="space-y-4">
                {/* Status & Timer Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#181d2a] border border-[#273147] rounded-xl px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full animate-pulse ${randomMatch.gender === 'female' ? 'bg-pink-500' : 'bg-emerald-500'}`}></span>
                    <span className="text-xs font-black text-white flex items-center gap-1.5 flex-wrap">
                      <span>Matched with {randomMatch.name}</span>
                      <span className="text-base">{randomMatch.countryFlag}</span>
                      <span className="text-[11px] font-semibold text-slate-300">({randomMatch.countryName})</span>
                    </span>
                  </div>

                  {isRandomExtended15Min && randomSecondsLeft !== null ? (
                    <span className="text-xs font-black text-amber-300 bg-amber-500/20 border border-amber-500/40 px-3 py-1 rounded-lg">
                      💎 VIP 15 MINS — {String(Math.floor(randomSecondsLeft / 60)).padStart(2, '0')}:{String(randomSecondsLeft % 60).padStart(2, '0')}
                    </span>
                  ) : (
                    <span className="text-xs font-black text-emerald-400 bg-emerald-500/15 border border-emerald-500/40 px-3 py-1 rounded-lg">
                      🔴 LIVE — {String(Math.floor(randomElapsedSeconds / 60)).padStart(2, '0')}:{String(randomElapsedSeconds % 60).padStart(2, '0')}
                    </span>
                  )}
                </div>

                {/* Split Video Call Screens (Remote Match + Your Camera) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Remote Match Feed */}
                  <div className="relative aspect-video bg-[#0c1018] rounded-2xl overflow-hidden border border-pink-500/40 flex items-center justify-center">
                    {randomMatch.modelRef?.streamUrl ? (
                      <ErrorBoundary variant="section">
                        <Suspense fallback={<LazyFallback />}>
                          <HlsLivePlayer
                            streamUrl={randomMatch.modelRef.streamUrl}
                            fallbackImage={randomMatch.avatar || MODEL_ONLINE_PROMO_PIC}
                            alt={randomMatch.name}
                            muted={false}
                            fitMode="cover"
                            className="w-full h-full"
                            audioButtonClassName="absolute top-2 right-2 z-30 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black/90 border border-white/20 text-white text-[10px] font-bold shadow cursor-pointer"
                          />
                        </Suspense>
                      </ErrorBoundary>
                    ) : randomMatch.avatar ? (
                      <img
                        src={randomMatch.avatar}
                        alt={randomMatch.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-2 text-cyan-300">
                        <div className="w-16 h-16 rounded-full bg-cyan-600/20 border border-cyan-400/50 flex items-center justify-center">
                          <User className="w-8 h-8" />
                        </div>
                        <span className="text-xs font-bold text-white">{randomMatch.name}</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded flex items-center gap-1">
                      <span>🔴 LIVE:</span>
                      <span>{randomMatch.name}</span>
                    </span>
                    <span className="absolute bottom-2 left-2 bg-black/80 text-slate-200 text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                      <span>{randomMatch.countryFlag}</span>
                      <span>{randomMatch.location}</span>
                    </span>
                  </div>

                  {/* Your Local Camera Preview */}
                  <div className="relative aspect-video bg-[#0c1018] rounded-2xl overflow-hidden border border-cyan-500/40 flex items-center justify-center">
                    <video
                      ref={randomLocalVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className={`w-full h-full object-cover ${randomCameraFacing === 'user' ? 'scale-x-[-1]' : ''}`}
                    />
                    <span className="absolute top-2 left-2 bg-cyan-600 text-white text-[10px] font-black px-2 py-0.5 rounded">
                      📹 YOU ({randomCameraFacing === 'user' ? 'Front Cam' : 'Back Cam'})
                    </span>
                    <button
                      type="button"
                      onClick={handleSwitchRandomCamera}
                      className="absolute bottom-2 right-2 bg-black/80 hover:bg-black text-white border border-cyan-400/50 text-[10px] font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 shadow"
                    >
                      <SwitchCamera className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{randomCameraFacing === 'user' ? 'Switch to Back' : 'Switch to Front'}</span>
                    </button>
                    {randomCameraError && (
                      <div className="absolute inset-0 bg-black/75 flex items-center justify-center p-3 text-center text-[11px] text-slate-300 pointer-events-none">
                        {randomCameraError}
                      </div>
                    )}
                  </div>
                </div>

                {/* Call Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => {
                        stopRandomCallStream();
                        startRandomMatchSearch();
                      }}
                      className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <Shuffle className="w-4 h-4" />
                      <span>Next Match ({RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.flag || '🌍'})</span>
                    </button>

                    {/* Quick country switcher in call */}
                    <div className="flex items-center gap-1 bg-[#1b2234] border border-[#2d3a54] rounded-xl px-2.5 py-1.5">
                      <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <select
                        value={randomSelectedCountry}
                        onChange={(e) => {
                          const nextC = e.target.value;
                          setRandomSelectedCountry(nextC);
                          stopRandomCallStream();
                          startRandomMatchSearch(undefined, nextC);
                        }}
                        className="bg-transparent text-white text-xs font-semibold outline-none cursor-pointer max-w-[150px] truncate"
                      >
                        {RANDOM_CALL_COUNTRIES.map(c => (
                          <option key={c.code} value={c.code} className="bg-[#181d2a] text-white">
                            {c.flag} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleSwitchRandomCamera}
                      className="px-3.5 py-2.5 rounded-xl bg-[#1b2234] hover:bg-[#253049] border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5"
                    >
                      <SwitchCamera className="w-4 h-4" />
                      <span>{randomCameraFacing === 'user' ? 'Front Cam' : 'Back Cam'}</span>
                    </button>

                    {randomMatch.gender === 'female' && !isRandomExtended15Min && !loggedInModelId && !isAdminLoggedIn && !isObmFreeUser && (
                      <button
                        onClick={handleExtendRandomFemaleCall}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-amber-500 hover:opacity-95 text-white text-xs font-extrabold shadow-lg flex items-center gap-1.5"
                      >
                        <Video className="w-4 h-4" />
                        <span>Extend Call: Avail ₱150 (15 Minutes)</span>
                      </button>
                    )}
                    {isAdminLoggedIn ? (
                      <span className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold">
                        👑 Admin Free Watch (Unlimited)
                      </span>
                    ) : isObmFreeUser ? (
                      <span className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-extrabold">
                        🔓 Free Watch (OBM Unlimited)
                      </span>
                    ) : null}
                  </div>

                  <button
                    onClick={handleCloseRandomCall}
                    className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold"
                  >
                    End Call
                  </button>
                </div>
              </div>
            )}

            {/* EXPIRED SCREEN (After 15 seconds on Female random call, or end of 15 min VIP) */}
            {randomCallPhase === 'expired' && randomMatch && (
              <div className="bg-[#181d2a] border border-pink-500/40 rounded-2xl p-4 sm:p-6 text-center space-y-4 sm:space-y-5">
                <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/50 mx-auto flex items-center justify-center text-red-400">
                  <PhoneCall className="w-8 h-8" />
                </div>

                <div className="space-y-1.5">
                  <h4 className="text-lg font-black text-white flex items-center justify-center gap-2 flex-wrap">
                    <span>
                      {isRandomExtended15Min
                        ? `15-Minute VIP Video Call Ended with ${randomMatch.name}`
                        : `Video Call Ended with ${randomMatch.name}`}
                    </span>
                    <span>{randomMatch.countryFlag}</span>
                  </h4>
                  <p className="text-xs text-slate-300 max-w-md mx-auto">
                    {isRandomExtended15Min
                      ? 'Thank you for availing! You can avail another 15 minutes (₱150) or search for a new random match worldwide.'
                      : `Want to continue your video call with ${randomMatch.name} (${randomMatch.countryName})? Avail ₱150 for a full 15-Minute video call!`}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  {randomMatch.gender === 'female' && !loggedInModelId && !isAdminLoggedIn && !isObmFreeUser && (
                    <button
                      onClick={handleExtendRandomFemaleCall}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-pink-600 via-rose-600 to-amber-500 hover:opacity-95 text-white text-xs font-extrabold shadow-lg flex items-center justify-center gap-2"
                    >
                      <Video className="w-4 h-4" />
                      <span>Avail ₱150 — 15 Minutes with {randomMatch.name}</span>
                    </button>
                  )}

                  <button
                    onClick={() => startRandomMatchSearch()}
                    className="w-full sm:w-auto px-5 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Shuffle className="w-4 h-4" />
                    <span>Next Match ({RANDOM_CALL_COUNTRIES.find(c => c.code === randomSelectedCountry)?.flag || '🌍'})</span>
                  </button>

                  <div className="flex items-center gap-1.5 bg-[#121620] border border-[#2b354c] rounded-xl px-3 py-2 text-xs">
                    <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                    <select
                      value={randomSelectedCountry}
                      onChange={(e) => {
                        const c = e.target.value;
                        setRandomSelectedCountry(c);
                        startRandomMatchSearch(undefined, c);
                      }}
                      className="bg-transparent text-white text-xs font-bold outline-none cursor-pointer max-w-[160px] truncate"
                    >
                      {RANDOM_CALL_COUNTRIES.map(c => (
                        <option key={c.code} value={c.code} className="bg-[#181d2a] text-white">
                          Switch: {c.flag} {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. MODEL REGISTRATION MODAL */}
      {isModelRegisterModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-pink-500/40 rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => { stopLiveScanCamera(); setIsModelRegisterModalOpen(false); }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button"
                onClick={() => { stopLiveScanCamera(); setIsModelRegisterModalOpen(false); }}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-tr from-pink-600 to-rose-600 rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-pink-500/30">
                <UserPlus className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <h2 className="text-xl font-black text-white">Model Registration</h2>
              <p className="text-xs text-slate-300">
                Register as a verified model to go live and receive paid private video calls from male users.
              </p>
              <div className="bg-gradient-to-r from-pink-600/20 via-rose-600/20 to-cyan-600/20 border border-pink-500/40 rounded-xl px-4 py-2.5 inline-flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 text-xs font-extrabold">
                <span className="text-pink-300">💎 Video Call Rate: ₱150 = 15 Minutes</span>
                <span className="hidden sm:inline text-slate-500">•</span>
                <span className="text-cyan-300">₱500 = 1 Hour Private Solo</span>
              </div>
            </div>

            {authError && isModelRegisterModalOpen && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {authError}
              </div>
            )}

            <form onSubmit={handleModelRegisterSubmit} className="space-y-4">
              {/* Category / Model Type Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Pumili ng Uri ng Model (Category Type) *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setModelForm({ ...modelForm, modelType: 'private' })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      modelForm.modelType === 'private'
                        ? 'bg-purple-900/40 border-purple-500 text-white shadow-md'
                        : 'bg-[#181f30] border-[#26324a] text-slate-400 hover:border-purple-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs text-purple-300">
                      <Lock className="w-3.5 h-3.5" />
                      <span>🔒 Private Model (May Bayad)</span>
                    </div>
                    <p className="text-[10px] text-slate-300 mt-1 leading-snug">
                      Naka-live na may bayad (15M ₱150 / 1H ₱500). Naka-blur sa mga viewer hanggang hindi pa nag-aavail.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModelForm({ ...modelForm, modelType: 'live' })}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      modelForm.modelType === 'live'
                        ? 'bg-emerald-900/40 border-emerald-500 text-white shadow-md'
                        : 'bg-[#181f30] border-[#26324a] text-slate-400 hover:border-emerald-500/50'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-black text-xs text-emerald-300">
                      <Coins className="w-3.5 h-3.5 text-amber-300" />
                      <span>🔴 Live Model (Libre + Tokens)</span>
                    </div>
                    <p className="text-[10px] text-slate-300 mt-1 leading-snug">
                      Libreng mapapanood ng lahat. Kumikita ka sa Tokens mula sa viewers (₱5 kada 1 Token cashout).
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Model Username / Stage Name *</label>
                <input 
                  type="text" 
                  required
                  value={modelForm.stageName}
                  onChange={(e) => setModelForm({...modelForm, stageName: e.target.value})}
                  placeholder="e.g. Alexia Official"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Full Name (GCash Registered) *</label>
                <input 
                  type="text" 
                  required
                  value={modelForm.realName}
                  onChange={(e) => setModelForm({...modelForm, realName: e.target.value})}
                  placeholder="e.g. Maria Santos"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Password *</label>
                <input 
                  type="password" 
                  required
                  value={modelForm.password}
                  onChange={(e) => setModelForm({...modelForm, password: e.target.value})}
                  placeholder="Enter your Model password"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">GCash Number (For Payouts) *</label>
                <input 
                  type="text" 
                  required
                  value={modelForm.gcashNumber}
                  onChange={(e) => setModelForm({...modelForm, gcashNumber: e.target.value})}
                  placeholder="09123456789"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Age (18+ Only) *</label>
                  <input 
                    type="number" 
                    required
                    min="18"
                    value={modelForm.age}
                    onChange={(e) => setModelForm({...modelForm, age: e.target.value})}
                    placeholder="21"
                    className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Valid ID Number / Type *</label>
                  <input 
                    type="text" 
                    required
                    value={modelForm.idNumber}
                    onChange={(e) => setModelForm({...modelForm, idNumber: e.target.value})}
                    placeholder="ID No. or Passport / Driver's License"
                    className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              {/* PROFILE PICTURE UPLOAD + OPTIONAL URL */}
              <div className="bg-[#161c2b] border border-pink-500/30 rounded-xl p-3.5 space-y-2.5">
                <label className="text-xs font-bold text-pink-300 block">Profile Picture (Required) *</label>
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-full border-2 border-pink-500 overflow-hidden bg-[#121620] flex items-center justify-center shrink-0">
                    {modelForm.profilePic ? (
                      <img src={modelForm.profilePic} alt="Model Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-7 h-7 text-slate-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-2">
                    <label className="w-full px-3 py-2 bg-pink-600 hover:bg-pink-500 text-white rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{modelForm.profilePic ? 'Change Profile Picture' : 'Upload Profile Picture'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const dataUrl = await compressImageToDataUrl(file, 500);
                              setModelForm(prev => ({ ...prev, profilePic: dataUrl }));
                              showToast('Profile picture uploaded!', 'success');
                            } catch {
                              showToast('Could not load image file.', 'error');
                            }
                          }
                        }}
                      />
                    </label>
                    <input
                      type="text"
                      value={modelForm.profilePic}
                      onChange={(e) => setModelForm({...modelForm, profilePic: e.target.value})}
                      placeholder="Or paste Profile Picture URL (https://...)"
                      className="w-full bg-[#121620] border border-[#2d374f] rounded-lg px-2.5 py-1.5 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>
              </div>

              {/* LIVE SCAN VERIFICATION PICTURE (CAMERA + FALLBACK SELFIE UPLOAD) */}
              <div className="bg-[#161c2b] border border-cyan-500/35 rounded-xl p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-bold text-cyan-300">Live Scan Verification Picture (Required) *</label>
                  {modelForm.liveScanPic && (
                    <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded">
                      ✓ Verified Scan Ready
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400">
                  Your Live Scan photo is sent directly to the Admin dashboard and saved with your profile for verification.
                </p>

                {isLiveScanCameraActive && (
                  <div className="relative aspect-video bg-black rounded-xl overflow-hidden border border-cyan-400">
                    <video
                      ref={liveScanVideoRef}
                      autoPlay
                      muted
                      playsInline
                      className="w-full h-full object-cover scale-x-[-1]"
                    />
                    <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-2 px-3">
                      <button
                        type="button"
                        onClick={handleCaptureLiveScan}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-lg flex items-center gap-1.5"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Capture Live Scan</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopLiveScanCamera}
                        className="px-3 py-2 rounded-xl bg-black/75 hover:bg-black text-slate-200 text-xs font-bold border border-slate-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {!isLiveScanCameraActive && modelForm.liveScanPic && (
                  <div className="flex items-center gap-3 bg-[#121620] p-2.5 rounded-xl border border-emerald-500/40">
                    <img src={modelForm.liveScanPic} alt="Live Scan Preview" className="w-20 h-20 rounded-xl object-cover border border-emerald-400 shrink-0" />
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <span className="text-xs font-bold text-emerald-300 block">Live Scan Picture Captured</span>
                      <button
                        type="button"
                        onClick={handleStartLiveScanCamera}
                        className="px-3 py-1.5 rounded-lg bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-500/40 text-cyan-200 text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Retake Scan</span>
                      </button>
                    </div>
                  </div>
                )}

                {liveScanCameraError && (
                  <div className="bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[11px] font-semibold px-3 py-2 rounded-xl">
                    {liveScanCameraError}
                  </div>
                )}

                {!isLiveScanCameraActive && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleStartLiveScanCamera}
                      className="px-3 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Open Camera & Scan Live</span>
                    </button>

                    <label className="px-3 py-2.5 rounded-xl bg-[#192030] hover:bg-[#222b40] border border-cyan-500/40 text-cyan-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>Upload Live Selfie Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        capture="user"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const dataUrl = await compressImageToDataUrl(file, 600);
                              setModelForm(prev => ({ ...prev, liveScanPic: dataUrl }));
                              showToast('Live Scan Verification Picture uploaded!', 'success');
                            } catch {
                              showToast('Could not read selfie image.', 'error');
                            }
                          }
                        }}
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Country *</label>
                  <input 
                    type="text" 
                    required
                    value={modelForm.country}
                    onChange={(e) => setModelForm({...modelForm, country: e.target.value})}
                    placeholder="Philippines"
                    className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Email Address</label>
                  <input 
                    type="email" 
                    value={modelForm.email}
                    onChange={(e) => setModelForm({...modelForm, email: e.target.value})}
                    placeholder="model@chikas.ph"
                    className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg shadow-pink-600/30 transition-all"
              >
                Register as Model 🚀
              </button>
            </form>
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => { stopLiveScanCamera(); setIsModelRegisterModalOpen(false); setLoginRole('model'); setIsLoginModalOpen(true); }}
                className="text-xs text-emerald-400 hover:underline font-semibold"
              >
                Already have a Model account? Log In here
              </button>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODEL CREDIT & LIVE STATUS TOGGLE DASHBOARD (Strictly Owner Only) */}
      {isModelDashboardOpen && loggedInModelId && !maleUser.isRegistered && (() => {
        const currentModel = modelsList.find(m => m.id === loggedInModelId);
        if (!currentModel) return null;
        return (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-amber-500/40 rounded-2xl w-full max-w-5xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => setIsModelDashboardOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              
              {/* MODEL LOG OUT BUTTON */}
              <button 
                type="button"
                onClick={handleLogoutAccount}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30 hover:bg-red-600/30 text-xs font-bold"
              >
                <LogOut className="w-4 h-4" /> Model Log Out
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-2.5 sm:p-3 bg-amber-500/20 rounded-xl text-amber-400 shrink-0">
                <DollarSign className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <h2 className="text-lg sm:text-xl font-black text-white">Model Live Status & Credit Dashboard</h2>
                <p className="text-xs text-slate-400">Owner Verified: <strong className="text-pink-400">{currentModel.stageName}</strong> — Only you as the account owner have access to this dashboard.</p>
              </div>
            </div>

            <div className="space-y-6">
                  {/* Status & Live Toggle Card */}
                  <div className="bg-[#181d2a] p-4 sm:p-5 rounded-2xl border border-[#262f44] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-4 text-center sm:text-left min-w-0">
                      <div className="relative group w-20 h-20 rounded-full border-2 border-pink-500 shadow-lg overflow-hidden bg-[#121622] flex items-center justify-center shrink-0">
                        {currentModel.profilePic ? (
                          <img 
                            src={currentModel.profilePic} 
                            alt="Profile" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-slate-400 text-center p-1">
                            <User className="w-8 h-8 text-pink-400" />
                            <span className="text-[8px] leading-tight text-slate-400">No Photo</span>
                          </div>
                        )}
                        <button 
                          onClick={() => {
                            const newPic = prompt('Enter Image URL for Profile Picture:', currentModel.profilePic);
                            if (newPic !== null) {
                              setModelsList(prev => prev.map(m => m.id === currentModel.id ? { ...m, profilePic: newPic } : m));
                            }
                          }}
                          className="absolute inset-0 bg-black/70 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center text-[10px] text-white font-bold transition-opacity text-center p-1"
                        >
                          {currentModel.profilePic ? 'Change Pic' : 'Upload Pic'}
                        </button>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-white">{currentModel.stageName}</h3>
                        <p className="text-xs text-slate-400">GCash: <strong className="text-cyan-400">{currentModel.gcashNumber}</strong></p>
                        
                        {/* ONLINE / LIVE TOGGLE (MODELS ONLY) */}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <button 
                            onClick={() => {
                              const nextOnline = !currentModel.isOnline;
                              if (!nextOnline) {
                                stopModelLiveStream();
                              }
                              setModelsList(prev => prev.map(m => m.id === currentModel.id ? { ...m, isOnline: nextOnline } : m));
                            }}
                            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${currentModel.isOnline ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30' : 'bg-slate-700 text-slate-300'}`}
                          >
                            <span className={`w-2 h-2 rounded-full ${currentModel.isOnline ? 'bg-white animate-pulse' : 'bg-slate-400'}`}></span>
                            <span>{currentModel.isOnline ? '🟢 ONLINE & LIVE' : '🔴 OFFLINE'}</span>
                          </button>

                          <button
                            onClick={handleToggleModelLiveBroadcast}
                            className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                              isModelLiveBroadcast
                                ? 'bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/30'
                                : 'bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white shadow-md'
                            }`}
                          >
                            <Radio className="w-3.5 h-3.5" />
                            <span>{isModelLiveBroadcast ? '⏹️ Stop Live Camera' : '🎥 Go Live Broadcast'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleSwitchModelCamera}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-[#1b2234] hover:bg-[#253049] border border-cyan-500/40 text-cyan-300 flex items-center gap-1.5"
                          >
                            <SwitchCamera className="w-3.5 h-3.5" />
                            <span>{modelCameraFacing === 'user' ? 'Front Cam (Switch Back)' : 'Back Cam (Switch Front)'}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {isModelLiveBroadcast && (
                      <div className="w-full md:w-56 bg-black rounded-xl border border-red-500/50 overflow-hidden relative aspect-video flex items-center justify-center shrink-0">
                        <video
                          ref={modelLiveVideoRef}
                          autoPlay
                          muted
                          playsInline
                          className={`w-full h-full object-cover ${modelCameraFacing === 'user' ? 'scale-x-[-1]' : ''}`}
                        />
                        <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded animate-pulse">
                          🔴 LIVE ({modelCameraFacing === 'user' ? 'FRONT' : 'BACK'})
                        </span>
                        <button
                          type="button"
                          onClick={handleSwitchModelCamera}
                          className="absolute bottom-2 right-2 bg-black/80 hover:bg-black text-white border border-cyan-400/50 text-[10px] font-bold px-2 py-1 rounded-lg flex items-center gap-1"
                        >
                          <SwitchCamera className="w-3 h-3 text-cyan-400" />
                          <span>Flip Cam</span>
                        </button>
                        {liveCameraError && (
                          <div className="absolute inset-0 bg-black/80 flex items-center justify-center p-2 text-center text-[10px] text-emerald-300 font-semibold pointer-events-none">
                            {liveCameraError}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="w-full md:w-auto md:min-w-[260px] text-center md:text-right bg-[#131722] p-4 rounded-xl border border-amber-500/40 space-y-2">
                      <div className="flex items-center justify-between border-b border-[#222a3d] pb-2 text-xs">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-400" /> Tokens Received:
                        </span>
                        <strong className="text-amber-300 font-extrabold">{currentModel.tokensReceived ?? 0} 🪙</strong>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">Token Earnings (₱5/Token):</span>
                        <strong className="text-emerald-400 font-bold">₱{((currentModel.tokensReceived ?? 0) * 5).toLocaleString()}.00</strong>
                      </div>
                      <div className="pt-1">
                        <span className="text-[11px] text-slate-400 block">Total GCash Balance</span>
                        <span className="text-2xl font-black text-amber-400 tabular-nums">₱{currentModel.balance}.00</span>
                      </div>
                      <p className="text-[10px] text-slate-400 text-left md:text-right leading-tight">
                        Tokens given by viewers earn ₱5.00 cashout value per token, automatically credited to your balance.
                      </p>
                      <button 
                        onClick={() => {
                          if (currentModel.balance < 300) {
                            showToast('Minimum withdrawal for Models is ₱300.', 'error');
                          } else {
                            setModelsList(prev => prev.map(m => {
                              if (m.id === currentModel.id) {
                                return {
                                  ...m,
                                  balance: m.balance - 300,
                                  withdrawalRequests: [
                                    { id: 'w_' + Date.now(), amount: 300, status: 'Pending', date: new Date().toISOString().split('T')[0] },
                                    ...m.withdrawalRequests
                                  ]
                                };
                              }
                              return m;
                            }));
                            pushAdminNotification(
                              'model_withdrawal',
                              'New Model Withdrawal Request',
                              `Model ${currentModel.stageName} (${currentModel.realName}) requested a ₱300.00 withdrawal to GCash ${currentModel.gcashNumber}.`,
                              300
                            );
                            showToast(`₱300 withdrawal request sent to Admin! GCash: ${currentModel.gcashNumber}`, 'success');
                          }
                        }}
                        className="mt-2 w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-white py-2 rounded-lg text-xs font-bold shadow cursor-pointer"
                      >
                        Withdraw ₱300 via GCash
                      </button>
                    </div>
                  </div>

                  {/* UNLIMITED PHOTO ALBUM UPLOAD MANAGER */}
                  <div className="bg-[#181d2a] p-4 sm:p-5 rounded-2xl border border-[#262f44] space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-white text-sm flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-pink-400" />
                        <span>Photo Album ({currentModel.album.length} Photos)</span>
                      </h4>
                      <span className="text-xs text-slate-400 shrink-0">Unlimited upload</span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input 
                        type="text"
                        value={newAlbumPhotoUrl}
                        onChange={(e) => setNewAlbumPhotoUrl(e.target.value)}
                        placeholder="Paste photo image URL or asset path..."
                        className="flex-1 min-w-0 bg-[#131722] border border-[#2d374f] rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                      />
                      <button 
                        onClick={() => {
                          if (!newAlbumPhotoUrl.trim()) return;
                          setModelsList(prev => prev.map(m => {
                            if (m.id === currentModel.id) {
                              return { ...m, album: [...m.album, newAlbumPhotoUrl.trim()] };
                            }
                            return m;
                          }));
                          setNewAlbumPhotoUrl('');
                          showToast('Photo added to album successfully!', 'success');
                        }}
                        className="bg-pink-600 hover:bg-pink-500 text-white px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Upload Photo</span>
                      </button>
                    </div>

                    {/* Album Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                      {currentModel.album.map((photo, index) => (
                        <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-[#273046] bg-black">
                          <img src={photo} alt={`Album ${index}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button 
                            onClick={() => {
                              setModelsList(prev => prev.map(m => {
                                if (m.id === currentModel.id) {
                                  const updatedAlbum = m.album.filter((_, i) => i !== index);
                                  return { ...m, album: updatedAlbum };
                                }
                                return m;
                              }));
                            }}
                            className="absolute top-2 right-2 p-1.5 bg-red-600/85 text-white rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                            aria-label="Delete photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* 5. ADMIN LOGIN MODAL (5 clicks on TV logo) */}
      {isAdminLoginModalOpen && !isAdminBlockedUser && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-[#121620] border-2 border-pink-500/50 rounded-2xl w-full max-w-sm max-h-[92dvh] overflow-y-auto p-5 sm:p-6 space-y-6 text-center shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] pb-3">
              <button 
                onClick={() => setIsAdminLoginModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                onClick={() => setIsAdminLoginModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-16 h-16 bg-gradient-to-tr from-pink-600 to-cyan-500 rounded-2xl mx-auto flex items-center justify-center shadow-xl">
              <KeyRound className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-black text-white">Admin Manage System</h2>
              <p className="text-xs text-slate-400">Enter Admin Password to access dashboard</p>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-4">
              {authError && (
                <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2 rounded-xl">
                  {authError}
                </div>
              )}
              <input 
                type="password"
                required
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="Enter Admin Password..."
                className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white text-center placeholder-slate-500 focus:outline-none focus:border-pink-500"
              />
              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-pink-600 to-rose-600 text-white font-extrabold py-3 rounded-xl text-xs shadow-lg"
              >
                Login as Admin 🔐
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. ADMIN MANAGE SYSTEM DASHBOARD (Organized Category Buttons & Separate Boxes) */}
      {isAdminDashboardOpen && isAdminLoggedIn && !isAdminBlockedUser && (() => {
        const unreadNotifCount = adminNotifications.filter(n => !n.isRead).length;
        const allModelWithdrawals = modelsList.flatMap(m =>
          m.withdrawalRequests.map(w => ({
            ...w,
            modelId: m.id,
            stageName: m.stageName,
            realName: m.realName,
            gcashNumber: m.gcashNumber,
            profilePic: m.profilePic
          }))
        );
        const pendingModelWithdrawals = allModelWithdrawals.filter(w => w.status === 'Pending');
        const waitingCashInCount = pendingGcashPayments.filter(p => p.status === 'Waiting Payment').length;
        const pendingPromoterCount = promoterSubmissions.filter(s => s.status !== 'Paid').length;

        const allAdminSyncedModels: ModelAccount[] = (() => {
          const merged = [...modelsList, ...externalModelsList, ...chikasPinayModels];
          const seen = new Set<string>();
          return merged.filter(m => {
            const key = m.id || m.stageName.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
        })();

        const categoryButtons: {
          id: AdminTab;
          label: string;
          badge: number;
          activeClass: string;
          badgeClass: string;
          icon: React.ReactNode;
        }[] = [
          {
            id: 'admin_live_panel',
            label: 'All Synced Models (Free Live)',
            badge: allAdminSyncedModels.length,
            activeClass: 'bg-rose-600/25 border-rose-400 text-white',
            badgeClass: 'bg-rose-600 text-white',
            icon: <Video className="w-4 h-4 text-rose-400" />
          },
          {
            id: 'notifications',
            label: 'Notifications',
            badge: unreadNotifCount,
            activeClass: 'bg-pink-600/25 border-pink-400 text-white',
            badgeClass: 'bg-red-600 text-white',
            icon: <Bell className="w-4 h-4 text-pink-400" />
          },
          {
            id: 'model_withdrawals',
            label: 'Model Withdrawals',
            badge: pendingModelWithdrawals.length,
            activeClass: 'bg-orange-600/25 border-orange-400 text-white',
            badgeClass: 'bg-orange-500 text-white',
            icon: <DollarSign className="w-4 h-4 text-orange-400" />
          },
          {
            id: 'user_cashin',
            label: 'User Cash-In',
            badge: waitingCashInCount,
            activeClass: 'bg-cyan-600/25 border-cyan-400 text-white',
            badgeClass: 'bg-cyan-500 text-black',
            icon: <CreditCard className="w-4 h-4 text-cyan-400" />
          },
          {
            id: 'users',
            label: (() => {
              const seen = new Map<string, MaleUser>();
              for (const su of adminServerUsers) {
                const n = su.username.trim().replace(/^@/, '').toLowerCase();
                if (n) seen.set(n, su);
              }
              for (const lu of registeredUsers) {
                const n = lu.username.trim().replace(/^@/, '').toLowerCase();
                if (n && !seen.has(n)) seen.set(n, lu);
              }
              const pendingObm = Array.from(seen.values()).filter(
                (u) =>
                  Boolean(u.isObm || /obm/i.test(u.username || '')) &&
                  !(u.isObmApproved === true && u.hasVipPass === true && !u.isAccountDisabled)
              ).length;
              return pendingObm > 0
                ? `Users (${pendingObm} Pending OBM • ${adminOnlineSummary.totalOnlineAll} Online)`
                : `Users (${adminOnlineSummary.totalOnlineAll} Online)`;
            })(),
            badge: Math.max(adminServerUsers.length, registeredUsers.length),
            activeClass: 'bg-sky-600/25 border-sky-400 text-white',
            badgeClass: 'bg-sky-500 text-black',
            icon: <User className="w-4 h-4 text-sky-400" />
          },
          {
            id: 'models',
            label: 'Registered Models',
            badge: modelsList.length,
            activeClass: 'bg-emerald-600/25 border-emerald-400 text-white',
            badgeClass: 'bg-emerald-600 text-white',
            icon: <Users className="w-4 h-4 text-emerald-400" />
          },
          {
            id: 'video_ads',
            label: 'Video Ads',
            badge: videoAds.length,
            activeClass: 'bg-purple-600/25 border-purple-400 text-white',
            badgeClass: 'bg-purple-600 text-white',
            icon: <Radio className="w-4 h-4 text-purple-400" />
          },
          {
            id: 'promoters',
            label: 'Promoters',
            badge: pendingPromoterCount,
            activeClass: 'bg-blue-600/25 border-blue-400 text-white',
            badgeClass: 'bg-blue-500 text-white',
            icon: <Globe className="w-4 h-4 text-blue-400" />
          },
          {
            id: 'themes',
            label: 'Website Themes & Layouts',
            badge: SITE_DESIGN_THEMES.length,
            activeClass: 'bg-gradient-to-r from-pink-600/25 via-amber-500/20 to-cyan-600/25 border-cyan-400 text-white',
            badgeClass: 'bg-cyan-400 text-black',
            icon: <Palette className="w-4 h-4 text-cyan-400" />
          },
          {
            id: 'app_file',
            label: 'App File Uploader',
            badge: uploadedAppFile ? 1 : 0,
            activeClass: 'bg-teal-600/25 border-teal-400 text-white',
            badgeClass: 'bg-teal-500 text-black',
            icon: <DownloadCloud className="w-4 h-4 text-teal-400" />
          },
          {
            id: 'chikas_dating',
            label: 'chikas.ph.com (Yellow)',
            badge: [...chikasPinayModels, ...modelsList, ...externalModelsList].filter(m => !m.isPrivate && Boolean(m.profilePic)).length,
            activeClass: 'bg-yellow-500/25 border-yellow-400 text-yellow-200',
            badgeClass: 'bg-yellow-400 text-black',
            icon: <Heart className="w-4 h-4 text-yellow-400" />
          }
        ];

        return (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-5">
          <div className="bg-[#121620] border border-pink-500/40 rounded-2xl w-full max-w-6xl max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl relative">
            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 border-b border-[#212635] px-4 sm:px-6 py-3.5 bg-[#121620] shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <button 
                  type="button"
                  onClick={() => setIsAdminDashboardOpen(false)}
                  className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold shadow shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> <span className="hidden xs:inline">Back to Website</span><span className="xs:hidden">Back</span>
                </button>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2.5 bg-pink-500/20 rounded-xl text-pink-400 hidden sm:flex shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-lg lg:text-xl font-black text-white truncate">Admin Manage System Dashboard</h2>
                    <p className="hidden sm:block text-[11px] text-slate-400 truncate">Separate categories for Synced Live Models (Free Watch), Notifications, Withdrawals, Cash-In, Models, Ads &amp; Promoters</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSelectAdminTab('notifications')}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#181d2a] border border-pink-500/40 text-xs font-bold text-white flex items-center gap-1.5 hover:bg-[#202739] cursor-pointer"
                >
                  <Bell className={`w-4 h-4 ${unreadNotifCount > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
                  <span>{unreadNotifCount} <span className="hidden sm:inline">New Notif</span></span>
                </button>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-xl font-bold hidden md:inline">
                  Admin: Edwin (Free Watch)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    showToast('Nire-refresh ang app...', 'success');
                    setTimeout(() => window.location.reload(), 300);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-500/40 text-cyan-200 text-xs font-bold cursor-pointer"
                  title="I-reload at i-refresh ang pinakabagong update"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Refresh App</span>
                </button>
                <button
                  type="button"
                  onClick={handleAdminLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/25 hover:bg-red-600/40 border border-red-500/50 text-red-200 hover:text-white text-xs font-extrabold cursor-pointer"
                  title="Log Out Admin Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Log Out</span>
                </button>
                <button 
                  type="button"
                  onClick={() => setIsAdminDashboardOpen(false)}
                  className="p-2 rounded-xl bg-[#1b2230] text-white hover:bg-[#28324a] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

            {/* 4 KPI Summary Cards (Includes Live Online Users & Devices) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div
                onClick={() => handleSelectAdminTab('users')}
                className="bg-[#181d2a] hover:bg-[#1e2536] p-4 rounded-xl border border-emerald-500/45 space-y-1 cursor-pointer transition-colors"
              >
                <span className="text-[11px] text-emerald-300 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                  <span>Mga User na Naka-Online</span>
                </span>
                <span className="text-xl font-black text-emerald-400 block tabular-nums">
                  {adminOnlineSummary.totalOnlineAll} Online Ngayon
                </span>
                <span className="text-[11px] text-slate-300 block">
                  {adminOnlineSummary.onlineRegisteredUsers} Users ({adminOnlineSummary.onlineObmUsers} OBM) • {adminOnlineSummary.onlineGuestViewers} Guests
                </span>
              </div>

              <div className="bg-[#181d2a] p-4 rounded-xl border border-orange-500/30 space-y-1">
                <span className="text-[11px] text-slate-400 block">Pending Model Withdrawals</span>
                <span className="text-xl font-black text-orange-400 block">
                  {pendingModelWithdrawals.length} Request{pendingModelWithdrawals.length === 1 ? '' : 's'}
                </span>
                <span className="text-[11px] text-slate-300">
                  Total: ₱{pendingModelWithdrawals.reduce((acc, w) => acc + w.amount, 0)}.00
                </span>
              </div>

              <div className="bg-[#181d2a] p-4 rounded-xl border border-cyan-500/30 space-y-1">
                <span className="text-[11px] text-slate-400 block">User GCash Cash-In</span>
                <span className="text-xl font-black text-cyan-400 block">
                  {waitingCashInCount} Waiting
                </span>
                <span className="text-[11px] text-slate-300">
                  {pendingGcashPayments.length} Total Records
                </span>
              </div>

              <div className="bg-[#181d2a] p-4 rounded-xl border border-sky-500/30 space-y-1">
                <span className="text-[11px] text-slate-400 block">Saved Accounts &amp; Balance</span>
                <span className="text-xl font-black text-sky-400 block">
                  {Math.max(adminServerUsers.length, registeredUsers.length)} Users • {modelsList.length} Models
                </span>
                <span className="text-[11px] text-slate-300">
                  ₱{modelsList.reduce((acc, m) => acc + m.balance, 0)}.00 Model Balance
                </span>
              </div>
            </div>

            {/* ADMIN ON/OFF SWITCH FOR OBM USERS (MODELS ONLINE / OFFLINE) */}
            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
              obmModelsOnline
                ? 'bg-emerald-950/30 border-emerald-500/50'
                : 'bg-rose-950/35 border-rose-500/50'
            }`}>
              <div className="flex items-center gap-3 min-w-0">
                <div className={`p-2.5 rounded-xl shrink-0 ${
                  obmModelsOnline ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  <Radio className={`w-5 h-5 ${obmModelsOnline ? 'animate-pulse' : ''}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs sm:text-sm font-black text-white">
                      Live Models Switch (All Users, OBM &amp; Phones)
                    </h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      obmModelsOnline
                        ? 'bg-emerald-500 text-black'
                        : 'bg-rose-600 text-white'
                    }`}>
                      {obmModelsOnline ? 'ON • MODELS ONLINE' : 'OFF • MODELS OFFLINE'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {obmModelsOnline
                      ? 'Naka-ON: Bukas at napapanood ng lahat ng mga user, OBM user, at mobile phone ang mga live model.'
                      : 'Naka-OFF: Naka-offline ang lahat ng models sa system. Walang makakapanood sa kahit anong phone, Wi-Fi hotspot, o computer.'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  role="switch"
                  aria-checked={obmModelsOnline}
                  disabled={isTogglingObmSwitch}
                  onClick={() => void handleToggleObmModelsSwitch()}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-black text-xs shadow-lg transition-all cursor-pointer border ${
                    obmModelsOnline
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-black border-emerald-300'
                      : 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400'
                  }`}
                >
                  <span className={`w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                    obmModelsOnline ? 'bg-black/25 justify-end' : 'bg-black/35 justify-start'
                  }`}>
                    <span className="w-4 h-4 rounded-full bg-white shadow" />
                  </span>
                  <span>{obmModelsOnline ? 'ON (Click to Turn OFF)' : 'OFF (Click to Turn ON)'}</span>
                </button>
              </div>
            </div>

            {/* QUICK SHAREABLE LINK: chikas.ph.com (YELLOW DATING SITE) */}
            <div className="bg-[#181d2a] p-3.5 rounded-2xl border border-yellow-400/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-yellow-400 text-black shrink-0">
                  <Heart className="w-4 h-4 fill-black" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-black text-yellow-300 block truncate">
                    chikas.ph.com — Yellow Live Dating &amp; Chat URL
                  </span>
                  <span className="text-[11px] text-slate-300 block truncate">
                    Clean hosts &amp; Pinay models only • Token gifts + Shared ₱150 checkout &amp; GCash cash-in
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={chikasDatingShareLink}
                  className="bg-[#10141f] border border-yellow-400/40 rounded-xl px-3 py-2 text-[11px] text-yellow-200 min-w-0 w-full sm:w-auto flex-1 outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(chikasDatingShareLink);
                    showToast('chikas.ph.com link copied to clipboard!', 'success');
                  }}
                  className="px-3 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Copy URL
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsAdminDashboardOpen(false);
                    setIsChikasDatingOpen(true);
                  }}
                  className="px-3 py-2 rounded-xl bg-[#252e44] hover:bg-[#313d5a] border border-yellow-400/40 text-yellow-300 text-xs font-black whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Website
                </button>
              </div>
            </div>

            {/* SEPARATE CATEGORY BUTTONS BAR */}
            <div className="bg-[#0e121b] p-2.5 rounded-2xl border border-[#222a3f]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 pb-2 block">
                Select Category Box (Users & Models are managed separately):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {categoryButtons.map(btn => {
                  const isActive = adminActiveTab === btn.id;
                  return (
                    <button
                      key={btn.id}
                      onClick={() => handleSelectAdminTab(btn.id)}
                      className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                        isActive
                          ? `${btn.activeClass} shadow-lg`
                          : 'bg-[#161c2b] border-[#263047] text-slate-300 hover:bg-[#1e263a]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {btn.icon}
                        <span className="text-xs font-bold truncate">{btn.label}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-black shrink-0 ${
                        btn.badge > 0 ? btn.badgeClass : 'bg-[#232c42] text-slate-400'
                      }`}>
                        {btn.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* DEDICATED CATEGORY BOXES (1 Box per Category) */}

            {/* BOX 1: NOTIFICATIONS CENTER */}
            {adminActiveTab === 'notifications' && (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-pink-500/35 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <Bell className="w-5 h-5 text-pink-400" />
                    <div>
                      <h3 className="text-sm font-black text-white">Admin Notification Center</h3>
                      <p className="text-xs text-slate-400">Real-time alerts for Model Registrations (Live Scan), User Cash-In Receipts, Model Withdrawals, and Promoter Uploads</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setAdminNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                        showToast('All notifications marked as read.', 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#222b40] hover:bg-[#2c3852] text-xs font-bold text-cyan-300"
                    >
                      Mark All Read
                    </button>
                    <button
                      onClick={() => {
                        setAdminNotifications([]);
                        showToast('Cleared admin notifications.', 'success');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/35 text-xs font-bold text-red-300"
                    >
                      Clear All
                    </button>
                  </div>
                </div>

                {adminNotifications.length === 0 ? (
                  <div className="bg-[#121620] p-8 rounded-xl border border-[#252e44] text-center text-xs text-slate-400">
                    No notifications yet. New Model Live Scans, User Cash-In Receipts, Model Withdrawals, and Promoter uploads will appear here.
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                    {adminNotifications.map(notif => {
                      const targetTab: AdminTab =
                        notif.category === 'model_withdrawal'
                          ? 'model_withdrawals'
                          : notif.category === 'user_cashin'
                          ? 'user_cashin'
                          : notif.category === 'model_register'
                          ? 'models'
                          : notif.category === 'obm_approval'
                          ? 'users'
                          : 'promoters';

                      const badgeColors: Record<AdminNotificationItem['category'], string> = {
                        model_withdrawal: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
                        user_cashin: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
                        model_register: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
                        promoter: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
                        obm_approval: 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                      };

                      const categoryLabels: Record<AdminNotificationItem['category'], string> = {
                        model_withdrawal: 'MODEL WITHDRAWAL',
                        user_cashin: 'USER CASH-IN',
                        model_register: 'NEW MODEL',
                        promoter: 'PROMOTER',
                        obm_approval: 'OBM APPROVAL'
                      };

                      return (
                        <div
                          key={notif.id}
                          className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            notif.isRead
                              ? 'bg-[#121620] border-[#242c40] opacity-85'
                              : 'bg-[#161c2c] border-pink-500/50 shadow'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            {(notif.imageUrl || notif.profilePicUrl) && (
                              <div className="flex items-center gap-1.5 shrink-0">
                                {notif.profilePicUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setAdminPreviewImage({ src: notif.profilePicUrl!, title: `${notif.title} — Profile Photo` })}
                                    className="w-12 h-12 rounded-lg border border-pink-500/50 overflow-hidden bg-black hover:scale-105 transition-transform"
                                    title="View Profile Photo"
                                  >
                                    <img src={notif.profilePicUrl} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                  </button>
                                )}
                                {notif.imageUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setAdminPreviewImage({ src: notif.imageUrl!, title: `${notif.title} — Verification / Receipt` })}
                                    className="w-12 h-12 rounded-lg border border-cyan-500/60 overflow-hidden bg-black hover:scale-105 transition-transform"
                                    title="Click to inspect full image"
                                  >
                                    <img src={notif.imageUrl} alt="Attachment" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                  </button>
                                )}
                              </div>
                            )}
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${badgeColors[notif.category]}`}>
                                  {categoryLabels[notif.category]}
                                </span>
                                <span className="text-xs font-bold text-white">{notif.title}</span>
                                {!notif.isRead && (
                                  <span className="text-[10px] font-black text-red-400">● NEW</span>
                                )}
                                <span className="text-[10px] text-slate-500">{notif.createdAt}</span>
                              </div>
                              <p className="text-xs text-slate-300">{notif.message}</p>
                            </div>
                          </div>

                          <button
                            onClick={() => handleSelectAdminTab(targetTab)}
                            className="px-3.5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold shrink-0"
                          >
                            Open Box →
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* BOX 3: MODEL WITHDRAWAL REQUESTS */}
            {adminActiveTab === 'model_withdrawals' && (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-orange-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <DollarSign className="w-5 h-5 text-orange-400" />
                    <div>
                      <h3 className="text-sm font-black text-white">Model Withdrawal Requests Box</h3>
                      <p className="text-xs text-slate-400">Dedicated box for verified Model withdrawal requests (₱300 GCash payout)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-orange-400">
                    {pendingModelWithdrawals.length} Pending / {allModelWithdrawals.length} Total
                  </span>
                </div>

                {allModelWithdrawals.length === 0 ? (
                  <div className="bg-[#121620] p-8 rounded-xl border border-[#252e44] text-center text-xs text-slate-400">
                    No withdrawal requests from Models yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {[...allModelWithdrawals]
                      .sort((a, b) => Number(a.status === 'Paid') - Number(b.status === 'Paid'))
                      .map(w => (
                        <div key={w.id} className="bg-[#121620] p-4 rounded-xl border border-[#262f44] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 rounded-full border border-orange-400/60 overflow-hidden bg-[#181d2a] flex items-center justify-center shrink-0">
                              {w.profilePic ? (
                                <img src={w.profilePic} alt={w.stageName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <User className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-black text-white">{w.stageName}</span>
                                <span className="text-xs text-slate-400">({w.realName})</span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                  w.status === 'Paid' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-orange-500/20 text-orange-300'
                                }`}>
                                  {w.status === 'Paid' ? '✅ Paid via GCash' : '⏳ Pending Withdrawal'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400">
                                Request Amount: <strong className="text-orange-400">₱{w.amount}.00</strong> | GCash: <strong className="text-cyan-400">{w.gcashNumber}</strong> | Date: {w.date}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {w.status === 'Pending' ? (
                              <button
                                onClick={() => {
                                  setModelsList(prev => prev.map(item => {
                                    if (item.id === w.modelId) {
                                      return {
                                        ...item,
                                        withdrawalRequests: item.withdrawalRequests.map(req =>
                                          req.id === w.id ? { ...req, status: 'Paid' as const } : req
                                        )
                                      };
                                    }
                                    return item;
                                  }));
                                  showToast(`Sent ₱${w.amount}.00 GCash payout to Model ${w.stageName} (${w.gcashNumber})!`, 'success');
                                }}
                                className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                              >
                                Approve & Send GCash (₱{w.amount})
                              </button>
                            ) : (
                              <span className="text-xs font-bold text-emerald-400 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                                Completed ✅
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {/* BOX 4: USER CASH-IN TRANSACTIONS */}
            {adminActiveTab === 'user_cashin' && (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-cyan-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <CreditCard className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h3 className="text-sm font-black text-white">User Cash-In Transactions</h3>
                      <p className="text-xs text-slate-400">Cash-in requests and payment credit records (No payment gateway integrated)</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-cyan-400">{pendingGcashPayments.length} Records</span>
                </div>

                {pendingGcashPayments.length === 0 ? (
                  <div className="bg-[#121620] p-8 rounded-xl border border-[#252e44] text-center text-xs text-slate-400">
                    No pending GCash cash-in requests from users.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingGcashPayments.map(pay => (
                      <div key={pay.id} className="bg-[#121620] p-4 rounded-xl border border-[#252e44] flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                          {pay.receiptUrl ? (
                            <button
                              type="button"
                              onClick={() => setAdminPreviewImage({ src: pay.receiptUrl || '', title: `Cash-In Receipt — @${pay.username} (₱${pay.amount}.00 | Ref: ${pay.refNo})` })}
                              className="w-16 h-16 rounded-lg border border-cyan-500/50 overflow-hidden shrink-0 block bg-black cursor-pointer hover:ring-2 hover:ring-cyan-400 transition-all"
                              title="Click to inspect full receipt"
                            >
                              <img src={pay.receiptUrl} alt="Receipt" className="w-full h-full object-cover hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                            </button>
                          ) : (
                            <div className="w-16 h-16 rounded-lg border border-slate-700 bg-[#192030] flex items-center justify-center text-[10px] text-slate-400 shrink-0">
                              No Receipt
                            </div>
                          )}
                          <div className="text-xs space-y-1 min-w-0">
                            <p className="font-bold text-white">@{pay.username} — <span className="text-cyan-400">₱{pay.amount}.00</span> (Model: {pay.modelName})</p>
                            <p className="text-[11px] text-slate-400 truncate">GCash: {pay.gcashNumber} | Ref: {pay.refNo} | {pay.createdAt}</p>
                            <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${pay.status === 'Paid & Credited' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/20 text-cyan-300'}`}>
                              {pay.status === 'Paid & Credited' ? '✅ Paid & Credited' : '⏳ Waiting Admin Confirmation'}
                            </span>
                          </div>
                        </div>

                        {pay.status === 'Paid & Credited' ? (
                          <span className="text-xs font-bold text-emerald-400 px-3.5 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 shrink-0">
                            ✅ Paid & Credited
                          </span>
                        ) : (
                          <button
                            onClick={() => applyPaymentNotificationCredit(pay.username, pay.amount, pay.modelName, pay.id, pay.refNo, pay.receiptUrl)}
                            className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-500 hover:opacity-95 text-white text-xs font-bold flex items-center gap-2 shadow shrink-0"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Approve & Credit Balance (₱{pay.amount})</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* BOX 4B: REGISTERED USERS ACCOUNTS + LIVE ONLINE & PHONE MODEL MONITOR */}
            {adminActiveTab === 'users' && (() => {
              const mergedUsersMap = new Map<string, MaleUser>();
              for (const lu of registeredUsers) {
                const norm = lu.username.trim().replace(/^@/, '').toLowerCase();
                if (norm) mergedUsersMap.set(norm, lu);
              }
              for (const su of adminServerUsers) {
                const norm = su.username.trim().replace(/^@/, '').toLowerCase();
                if (norm) {
                  const existing = mergedUsersMap.get(norm);
                  mergedUsersMap.set(norm, {
                    ...(existing || su),
                    ...su,
                    balanceCredit: su.balanceCredit || existing?.balanceCredit || 0,
                    tokens: su.tokens ?? existing?.tokens ?? 0,
                    isObm: Boolean(su.isObm || existing?.isObm || /obm/i.test(su.username || '') || /obm/i.test(existing?.username || '')),
                    isObmApproved: su.isObmApproved ?? existing?.isObmApproved,
                    hasVipPass: su.hasVipPass ?? existing?.hasVipPass,
                    isAccountDisabled: su.isAccountDisabled ?? existing?.isAccountDisabled,
                  });
                }
              }
              const isPendingObmUser = (u: MaleUser) =>
                Boolean(u.isObm || /obm/i.test(u.username || '')) &&
                !(u.isObmApproved === true && u.hasVipPass === true && !u.isAccountDisabled);

              const combinedUsers = Array.from(mergedUsersMap.values()).sort(
                (a, b) =>
                  Number(isPendingObmUser(b)) - Number(isPendingObmUser(a)) ||
                  Number(Boolean(b.isOnlineNow)) - Number(Boolean(a.isOnlineNow)) ||
                  (b.lastSeenAt || 0) - (a.lastSeenAt || 0)
              );
              const pendingObmCount = combinedUsers.filter(isPendingObmUser).length;

              const userQuery = adminUserSearch.trim().toLowerCase();
              const filteredUsers = combinedUsers.filter(u => {
                const isObm = Boolean(u.isObm || /obm/i.test(u.username || ''));
                if (adminUserFilterTab === 'obm' && !isObm) return false;
                if (adminUserFilterTab === 'normal' && isObm) return false;
                if (!userQuery) return true;
                return (
                  u.username.toLowerCase().includes(userQuery) ||
                  u.fullName.toLowerCase().includes(userQuery) ||
                  u.gcashNumber.toLowerCase().includes(userQuery) ||
                  (u.lastDeviceName || '').toLowerCase().includes(userQuery)
                );
              });

              const formatLastSeen = (ts?: number) => {
                if (!ts) return 'Saved';
                const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
                if (diffSec < 45) return 'Active now';
                if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
                if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
                return new Date(ts).toLocaleDateString();
              };

              return (
                <div className="bg-[#181d2a] p-5 rounded-2xl border border-sky-500/40 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                    <div className="flex items-center gap-2.5">
                      <User className="w-5 h-5 text-sky-400" />
                      <div>
                        <h3 className="text-sm font-black text-white">Registered Users &amp; OBM Admin Approval</h3>
                        <p className="text-xs text-slate-400">Permanent server-saved accounts — i-filter ang OBM at Normal Users, tingnan ang password, at i-manage ang status</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {pendingObmCount > 0 && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-black animate-pulse">
                          ⏳ {pendingObmCount} Pending OBM Approval
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => void fetchAdminUsersAndPresence()}
                        disabled={isLoadingAdminUsers}
                        className="px-3 py-1.5 rounded-lg bg-[#222b40] hover:bg-[#2c3852] text-xs font-bold text-cyan-300 flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isLoadingAdminUsers ? 'animate-spin' : ''}`} />
                        <span>Refresh Live</span>
                      </button>
                      <span className="text-xs font-bold text-sky-400">{combinedUsers.length} Total User{combinedUsers.length === 1 ? '' : 's'}</span>
                    </div>
                  </div>

                  {/* OBM vs Non-OBM Filter Buttons */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setAdminUserFilterTab('all')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        adminUserFilterTab === 'all'
                          ? 'bg-sky-600 text-white border-sky-400 shadow-lg'
                          : 'bg-[#121620] text-slate-300 border-[#262f44] hover:bg-[#1a2130]'
                      }`}
                    >
                      All Users ({combinedUsers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminUserFilterTab('obm')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        adminUserFilterTab === 'obm'
                          ? 'bg-amber-600 text-black border-amber-300 shadow-lg'
                          : 'bg-[#121620] text-amber-300 border-amber-500/40 hover:bg-[#1a2130]'
                      }`}
                    >
                      OBM Users Only ({combinedUsers.filter(u => Boolean(u.isObm || /obm/i.test(u.username || ''))).length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminUserFilterTab('normal')}
                      className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border ${
                        adminUserFilterTab === 'normal'
                          ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg'
                          : 'bg-[#121620] text-emerald-300 border-emerald-500/40 hover:bg-[#1a2130]'
                      }`}
                    >
                      Normal Users (Non-OBM) ({combinedUsers.filter(u => !Boolean(u.isObm || /obm/i.test(u.username || ''))).length})
                    </button>
                  </div>

                  {/* LIVE ONLINE USERS & PHONES SUMMARY BOX */}
                  <div className="bg-[#121620] p-4 rounded-xl border border-emerald-500/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block" />
                        <h4 className="text-xs sm:text-sm font-black text-emerald-300">
                          Live Online Users: {adminOnlineSummary.totalOnlineAll} Active ({adminOnlineSummary.onlineRegisteredUsers} Registered • {adminOnlineSummary.onlineObmUsers} OBM • {adminOnlineSummary.onlineGuestViewers} Guests)
                        </h4>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400">Auto-updates every 8s</span>
                    </div>

                    {adminOnlineSummary.activeSessions.length === 0 ? (
                      <p className="text-[11px] text-slate-400">No active viewer sessions detected right now.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                        {adminOnlineSummary.activeSessions.map((sess) => (
                          <div
                            key={sess.sessionId}
                            className="bg-[#181d2a] border border-emerald-500/25 rounded-lg px-3 py-2 flex items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                                <strong className="text-white truncate">
                                  {sess.isRegistered ? `@${sess.username}` : 'Guest Viewer'}
                                </strong>
                                {sess.isObm && (
                                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-black shrink-0">
                                    OBM
                                  </span>
                                )}
                              </div>
                              <div className="text-cyan-300 font-semibold truncate flex items-center gap-1 mt-0.5">
                                <Smartphone className="w-3 h-3 shrink-0" />
                                <span className="truncate">{sess.deviceName}</span>
                              </div>
                            </div>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#232c42] text-slate-200 font-bold shrink-0">
                              {sess.appMode}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quick Search Bar for Users */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={adminUserSearch}
                      onChange={(e) => setAdminUserSearch(e.target.value)}
                      placeholder="Search User (Username, Full Name, GCash, or Phone Model)..."
                      className="w-full bg-[#121620] border border-[#28334d] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="bg-[#121620] p-8 rounded-xl border border-[#252e44] text-center text-xs text-slate-400">
                      {combinedUsers.length === 0
                        ? 'No registered User accounts yet. Every new user signup (app or browser) will be saved permanently here.'
                        : 'No matching users found for your search query.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredUsers.map((u, idx) => {
                        const normU = u.username.trim().replace(/^@/, '').toLowerCase();
                        const isCurrentSession =
                          maleUser.isRegistered &&
                          maleUser.username.trim().replace(/^@/, '').toLowerCase() === normU;
                        const isObmAcct = Boolean(u.isObm || /obm/i.test(u.username || ''));
                        const isObmPending = isObmAcct && !(u.isObmApproved === true && u.hasVipPass === true && !u.isAccountDisabled);
                        const isOnline = Boolean(u.isOnlineNow || isCurrentSession);

                        const applyAdminObmAndStatus = async (nextDisabled: boolean, nextObmApproved?: boolean) => {
                          adminStatusLockRef.current.set(normU, {
                            isAccountDisabled: nextDisabled,
                            isObmApproved: nextObmApproved,
                            expiresAt: Date.now() + 15000,
                          });
                          setAdminServerUsers(prev =>
                            prev.map(item =>
                              item.username.trim().replace(/^@/, '').toLowerCase() === normU
                                ? {
                                    ...item,
                                    isAccountDisabled: nextDisabled,
                                    ...(typeof nextObmApproved === 'boolean'
                                      ? { isObmApproved: nextObmApproved, hasVipPass: nextObmApproved }
                                      : {}),
                                  }
                                : item
                            )
                          );
                          setRegisteredUsers(prev => {
                            const updatedLocal = prev.map(item =>
                              item.username.trim().replace(/^@/, '').toLowerCase() === normU
                                ? {
                                    ...item,
                                    isAccountDisabled: nextDisabled,
                                    ...(typeof nextObmApproved === 'boolean'
                                      ? { isObmApproved: nextObmApproved, hasVipPass: nextObmApproved }
                                      : {}),
                                  }
                                : item
                            );
                            try {
                              localStorage.setItem('chikas_registered_users', JSON.stringify(updatedLocal));
                            } catch {}
                            return updatedLocal;
                          });
                          if (isCurrentSession) {
                            setMaleUser(prev => {
                              const nextUser: MaleUser = {
                                ...prev,
                                isAccountDisabled: nextDisabled,
                                ...(typeof nextObmApproved === 'boolean'
                                  ? { isObmApproved: nextObmApproved, hasVipPass: nextObmApproved }
                                  : {}),
                              };
                              try {
                                localStorage.setItem('chikas_active_male_user', JSON.stringify(nextUser));
                              } catch {}
                              return nextUser;
                            });
                            if (nextDisabled || nextObmApproved === false) {
                              setHasAvailVideoCall(false);
                              setActiveVideo(null);
                            } else if (nextObmApproved === true && !nextDisabled) {
                              setHasAvailVideoCall(true);
                            }
                          }
                          try {
                            const statusPayload = JSON.stringify({
                              isAccountDisabled: nextDisabled,
                              ...(typeof nextObmApproved === 'boolean' ? { isObmApproved: nextObmApproved } : {}),
                            });
                            let statusResp = await fetchWithTimeout(
                              `/api/admin/users/${encodeURIComponent(normU)}/status`,
                              {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: statusPayload,
                              },
                              4500
                            );
                            // If user was only queued locally before syncing to server, migrate first then apply Admin decision
                            if (statusResp.status === 404) {
                              const dev = getDeviceInfoSync();
                              await fetchWithTimeout(
                                '/api/users/migrate-local',
                                {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    users: [{ ...u, password: u.password || `obm_${Date.now()}` }],
                                    deviceName: u.lastDeviceName || dev.deviceName,
                                    appMode: u.lastAppMode || dev.appMode,
                                  }),
                                },
                                4500
                              );
                              statusResp = await fetchWithTimeout(
                                `/api/admin/users/${encodeURIComponent(normU)}/status`,
                                {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: statusPayload,
                                },
                                4500
                              );
                            }
                            if (statusResp.ok) {
                              const statusData = (await statusResp.json().catch(() => null)) as { user?: MaleUser } | null;
                              if (statusData?.user) {
                                const savedUser = statusData.user;
                                adminStatusLockRef.current.set(normU, {
                                  isAccountDisabled: Boolean(savedUser.isAccountDisabled),
                                  isObmApproved: savedUser.isObmApproved,
                                  expiresAt: Date.now() + 8000,
                                });
                                setAdminServerUsers(prev =>
                                  prev.map(item =>
                                    item.username.trim().replace(/^@/, '').toLowerCase() === normU
                                      ? { ...item, ...savedUser, password: savedUser.password || item.password }
                                      : item
                                  )
                                );
                              }
                            }
                          } catch {}
                        };

                        return (
                          <div key={`${u.username}-${idx}`} className={`bg-[#121620] p-4 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${isObmPending ? 'border-amber-500/60' : 'border-[#262f44]'}`}>
                            <div className="flex items-start sm:items-center gap-3 min-w-0">
                              <div className="w-12 h-12 rounded-full border border-sky-400 overflow-hidden bg-[#181d2a] flex items-center justify-center shrink-0">
                                {u.profilePic ? (
                                  <img src={u.profilePic} alt={u.username} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <User className="w-6 h-6 text-sky-400" />
                                )}
                              </div>
                              <div className="space-y-1.5 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <h4 className="font-bold text-white text-sm">{u.fullName || 'Unnamed User'}</h4>
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30">
                                    USER ACCOUNT
                                  </span>
                                  {isObmAcct && (
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${
                                      isObmPending
                                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 animate-pulse'
                                        : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                    }`}>
                                      {isObmPending ? '⏳ OBM PENDING APPROVAL' : '✅ APPROVED OBM FREE'}
                                    </span>
                                  )}
                                  {u.isAccountDisabled ? (
                                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-rose-600/35 text-rose-300 border border-rose-500/60 animate-pulse">
                                      🔴 NAKA-OFF (DISABLED)
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-black px-2 py-0.5 rounded bg-emerald-600/20 text-emerald-300 border border-emerald-500/40">
                                      🟢 NAKA-ON (ACTIVE)
                                    </span>
                                  )}
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                                    isOnline
                                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                                  }`}>
                                    {isOnline ? '🟢 ONLINE NOW' : `⚫ Offline (${formatLastSeen(u.lastSeenAt)})`}
                                  </span>
                                </div>

                                {/* Phone / Device Used + App/Browser Mode */}
                                <div className="flex flex-wrap items-center gap-2">
                                  <div className="bg-[#181d2a] border border-cyan-500/35 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-xs">
                                    <Smartphone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                                    <span className="text-slate-400">Phone/Device:</span>
                                    <strong className="text-cyan-300">{u.lastDeviceName || 'Unknown Device'}</strong>
                                    {u.lastAppMode && (
                                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-cyan-500/15 text-cyan-200 font-bold">
                                        {u.lastAppMode}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Username, Password & Account Status */}
                                <div className="flex flex-wrap items-center gap-2 pt-0.5 max-w-full">
                                  <div className="bg-[#181d2a] border border-sky-500/30 rounded-lg px-2.5 py-1 flex flex-wrap items-center gap-1.5 text-xs max-w-full">
                                    <span className="text-slate-400">Username:</span>
                                    <strong className="text-sky-300 font-mono break-all">@{u.username}</strong>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard.writeText(u.username);
                                        showToast(`Copied username: ${u.username}`, 'success');
                                      }}
                                      className="text-slate-400 hover:text-white ml-1 shrink-0 cursor-pointer"
                                      title="Copy Username"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </button>
                                  </div>

                                  {/* Password Card with Copy */}
                                  <div className="bg-[#181d2a] border border-purple-500/35 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-xs max-w-full">
                                    <KeyRound className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                                    <span className="text-slate-400">Password:</span>
                                    <strong className="text-purple-300 font-mono select-all font-bold">
                                      {u.password || '••••••••'}
                                    </strong>
                                    {Boolean(u.password) && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(u.password || '');
                                          showToast(`Copied password for @${u.username}`, 'success');
                                        }}
                                        className="text-slate-400 hover:text-white ml-1 shrink-0 cursor-pointer"
                                        title="Copy Password"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="bg-[#181d2a] border border-emerald-500/35 rounded-lg px-2.5 py-1 flex items-center gap-1.5 text-xs">
                                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                    <span className="text-emerald-300 font-bold">Saved Permanently (App + Web)</span>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-400">
                                  GCash: <strong className="text-cyan-400">{u.gcashNumber || 'N/A'}</strong> | Credit Balance: <strong className="text-amber-400">₱{u.balanceCredit}.00</strong> | Tokens: <strong className="text-amber-300 font-mono">🪙 {u.tokens ?? 0}</strong>
                                </p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              {isObmAcct && isObmPending && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    await applyAdminObmAndStatus(false, true);
                                    showToast(`Na-approve na ang OBM user @${u.username}! Naka-ON na at puwede na syang manood nang libre.`, 'success');
                                  }}
                                  className="px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-95 text-black flex items-center gap-1.5 shadow-lg cursor-pointer"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  <span>Approve OBM</span>
                                </button>
                              )}

                              {/* ADMIN PER-USER ON/OFF SWITCH */}
                              <button
                                type="button"
                                onClick={async () => {
                                  const nextDisabled = !u.isAccountDisabled;
                                  const nextApproved = isObmAcct ? !nextDisabled : undefined;
                                  await applyAdminObmAndStatus(nextDisabled, nextApproved);
                                  showToast(
                                    nextDisabled
                                      ? `Naka-OFF na ang account ni @${u.username}. Offline na at hindi na sya makakagamit o makakanood.`
                                      : `Naka-ON at approved na ang account ni @${u.username}. Puwede na syang gumamit at manood.`,
                                    nextDisabled ? 'error' : 'success'
                                  );
                                }}
                                className={`px-3 py-2 rounded-xl text-xs font-black flex items-center gap-2 shadow-lg transition-all cursor-pointer border ${
                                  u.isAccountDisabled
                                    ? 'bg-rose-600 hover:bg-rose-500 text-white border-rose-400'
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                                }`}
                                title={u.isAccountDisabled ? 'Pindutin para e-ON ang user' : 'Pindutin para e-OFF ang user'}
                              >
                                <span className={`w-8 h-4 rounded-full p-0.5 flex items-center transition-colors ${
                                  !u.isAccountDisabled ? 'bg-black/30 justify-end' : 'bg-black/40 justify-start'
                                }`}>
                                  <span className="w-3 h-3 rounded-full bg-white shadow" />
                                </span>
                                <span>{!u.isAccountDisabled ? 'SWITCH: ON' : 'SWITCH: OFF'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={async () => {
                                  const normTarget = u.username.trim().replace(/^@/, '').toLowerCase();
                                  addClientDeletedUsername(normTarget);
                                  try {
                                    await fetchWithTimeout(`/api/admin/users/${encodeURIComponent(normTarget)}`, { method: 'DELETE' }, 4000);
                                  } catch {}
                                  setAdminServerUsers(prev => prev.filter(item => item.username.trim().replace(/^@/, '').toLowerCase() !== normTarget));
                                  const nextUsers = registeredUsers.filter(
                                    item => item.username.trim().replace(/^@/, '').toLowerCase() !== normTarget
                                  );
                                  setRegisteredUsers(nextUsers);
                                  try {
                                    localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
                                  } catch {}
                                  if (isCurrentSession) {
                                    setMaleUser({
                                      username: '',
                                      fullName: '',
                                      password: '',
                                      gcashNumber: '',
                                      balanceCredit: 0,
                                      isRegistered: false,
                                      profilePic: ''
                                    });
                                    try {
                                      localStorage.removeItem('chikas_active_male_user');
                                    } catch {}
                                  }
                                  showToast(`Removed User account @${u.username}.`, 'success');
                                }}
                                className="px-3 py-2 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-400 text-xs font-bold flex items-center gap-1.5"
                                title="Delete User Account"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* BOX 5: REGISTERED MODELS MANAGEMENT */}
            {adminActiveTab === 'models' && (() => {
              const modelQuery = adminModelSearch.trim().toLowerCase();
              const filteredModels = modelsList.filter(m =>
                !modelQuery ||
                m.stageName.toLowerCase().includes(modelQuery) ||
                m.realName.toLowerCase().includes(modelQuery) ||
                m.gcashNumber.toLowerCase().includes(modelQuery)
              );

              return (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-emerald-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h3 className="text-sm font-black text-white">Registered Models Accounts Box (Separate from Users)</h3>
                      <p className="text-xs text-slate-400">View each Model account, Profile Picture, Live Scan verification photo, credentials, ID number, country, and balance</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-emerald-400">{modelsList.length} Models</span>
                </div>

                {/* MODEL REGISTRATION URL LINK CARD (EXCLUSIVE TO ADMIN DASHBOARD) */}
                <div className="bg-[#121620] border border-pink-500/40 rounded-xl p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-pink-400" />
                      <span className="text-xs font-bold text-white">Model Sign Up Link (Admin Exclusive — Share to Model Applicants)</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const regLink = `${window.location.origin}${window.location.pathname}?register=model`;
                          navigator.clipboard.writeText(regLink);
                          showToast('Model Sign Up link copied! Ipadala ito sa model na gustong mag-apply.', 'success');
                        }}
                        className="px-3.5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Model Sign Up Link</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthError('');
                          setIsModelRegisterModalOpen(true);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#1d2538] hover:bg-[#27324b] border border-pink-500/40 text-pink-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Open Sign Up Form</span>
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-300 font-mono break-all bg-[#181d2a] p-2.5 rounded-lg border border-[#262f44] select-all">
                    {typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}?register=model` : '?register=model'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Sa Admin Dashboard lang makikita ang Model Sign Up Link. Ibigay ang link na ito sa gustong mag-apply bilang Model para makapag-register (Username, Full Name, GCash Number, Age, ID Number, Profile Picture &amp; Live Scan).
                  </p>
                </div>

                {/* LIVE MODELS EXTERNAL API CONFIG & TEST (go.whitetrafsa.com/api/models) */}
                <div className="bg-[#121620] border border-cyan-500/40 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Radio className="w-4 h-4 text-cyan-400" />
                      <div>
                        <span className="text-xs font-black text-white block">Live Models External API (go.whitetrafsa.com)</span>
                        <span className="text-[10px] text-slate-400">
                          Endpoint: <code className="text-cyan-300">https://go.whitetrafsa.com/api/models</code> • Status: {externalModelsList.length} loaded ({externalModelsTotal.toLocaleString()} live)
                          {externalUserIdConfigured ? ' • Server userId active' : ''}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        try { localStorage.setItem('chikas_whitetrafsa_config', JSON.stringify(externalApiConfig)); } catch {}
                        void syncAllExternalModels();
                        showToast('Syncing ALL live models from External API...', 'success');
                      }}
                      disabled={isSyncingAllModels}
                      className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 shadow disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAllModels ? 'animate-spin' : ''}`} />
                      <span>{isSyncingAllModels ? 'Syncing All...' : 'Save & Sync All Models'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">userId (&userId=...)</label>
                      <input
                        type="text"
                        value={externalApiConfig.userId}
                        onChange={(e) => setExternalApiConfig(prev => ({ ...prev, userId: e.target.value }))}
                        placeholder="Optional or Secret WHITETRAFSA_USER_ID"
                        className="w-full bg-[#181d2a] border border-[#28334d] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">gender</label>
                      <select
                        value={externalApiConfig.gender}
                        onChange={(e) => setExternalApiConfig(prev => ({ ...prev, gender: e.target.value }))}
                        className="w-full bg-[#181d2a] border border-[#28334d] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option value="female">female</option>
                        <option value="maleFemale">maleFemale</option>
                        <option value="male">male</option>
                        <option value="trans">trans</option>
                        <option value="all">all</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">modelsCountry (e.g. ph, jp)</label>
                      <input
                        type="text"
                        value={externalApiConfig.modelsCountry}
                        onChange={(e) => setExternalApiConfig(prev => ({ ...prev, modelsCountry: e.target.value }))}
                        placeholder="Empty = Worldwide"
                        maxLength={2}
                        className="w-full bg-[#181d2a] border border-[#28334d] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">limit per batch (1–400)</label>
                      <input
                        type="number"
                        min={1}
                        max={400}
                        value={externalApiConfig.limit}
                        onChange={(e) => setExternalApiConfig(prev => ({ ...prev, limit: Math.min(400, Math.max(1, Number(e.target.value) || 400)) }))}
                        className="w-full bg-[#181d2a] border border-[#28334d] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 block mb-1">Extra Params (param1=val1&...)</label>
                      <input
                        type="text"
                        value={externalApiConfig.extraParams}
                        onChange={(e) => setExternalApiConfig(prev => ({ ...prev, extraParams: e.target.value }))}
                        placeholder="e.g. tag=girls/pinay&sortBy=viewersCount"
                        className="w-full bg-[#181d2a] border border-[#28334d] rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Search Bar for Models */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={adminModelSearch}
                    onChange={(e) => setAdminModelSearch(e.target.value)}
                    placeholder="Search Model (Stage Name, Full Name, or GCash)..."
                    className="w-full bg-[#121620] border border-[#28334d] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="space-y-3">
                  {filteredModels.map(m => (
                    <div key={m.id} className="bg-[#121620] p-4 rounded-xl border border-[#262f44] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => m.profilePic && setAdminPreviewImage({ src: m.profilePic, title: `${m.stageName} — Profile Picture` })}
                            className={`w-12 h-12 rounded-full border border-pink-500 overflow-hidden bg-[#181d2a] flex items-center justify-center ${m.profilePic ? 'cursor-pointer hover:ring-2 hover:ring-pink-400' : ''}`}
                            title={m.profilePic ? 'View Profile Picture' : 'No Profile Picture'}
                          >
                            {m.profilePic ? (
                              <img src={m.profilePic} alt={m.stageName} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <User className="w-6 h-6 text-slate-400" />
                            )}
                          </button>

                          {m.liveScanPic && (
                            <button
                              type="button"
                              onClick={() => setAdminPreviewImage({ src: m.liveScanPic!, title: `${m.stageName} — Live Scan Verification Picture` })}
                              className="w-12 h-12 rounded-xl border border-cyan-400 overflow-hidden bg-black flex items-center justify-center relative group cursor-pointer hover:ring-2 hover:ring-cyan-400"
                              title="View Live Scan Picture"
                            >
                              <img src={m.liveScanPic} alt={`${m.stageName} Live Scan`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[8px] font-black text-cyan-300 text-center py-0.5">
                                SCAN
                              </span>
                            </button>
                          )}
                        </div>
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-white text-sm">{m.stageName} ({m.realName})</h4>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              MODEL ACCOUNT
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              m.isPrivate 
                                ? 'bg-purple-900/40 text-purple-200 border-purple-500/40' 
                                : 'bg-emerald-900/40 text-emerald-200 border-emerald-500/40'
                            }`}>
                              {m.isPrivate ? '🔒 Private (₱150/15m • ₱500/1h)' : '🔴 Free Live (₱5/Token)'}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              m.isOnline ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-300'
                            }`}>
                              {m.isOnline ? '🟢 Online' : '🔴 Offline'}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              m.isUpgraded ? 'bg-cyan-500/20 text-cyan-300' : 'bg-amber-500/20 text-amber-300'
                            }`}>
                              {m.isUpgraded ? 'VIP Upgraded' : 'Pending Upgrade'}
                            </span>
                          </div>

                          {/* Model Username & Password Credentials */}
                          <div className="flex flex-wrap items-center gap-2 pt-0.5 max-w-full">
                            <div className="bg-[#181d2a] border border-emerald-500/30 rounded-lg px-2.5 py-1 flex flex-wrap items-center gap-1.5 text-xs max-w-full">
                              <span className="text-slate-400">Username / Stage Name:</span>
                              <strong className="text-emerald-300 font-mono break-all">{m.stageName}</strong>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard.writeText(m.stageName);
                                  showToast(`Copied model username: ${m.stageName}`, 'success');
                                }}
                                className="text-slate-400 hover:text-white ml-1 shrink-0"
                                title="Copy Model Username"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>

                            <div className="bg-[#181d2a] border border-pink-500/35 rounded-lg px-2.5 py-1 flex flex-wrap items-center gap-1.5 text-xs max-w-full">
                              <KeyRound className="w-3 h-3 text-pink-400 shrink-0" />
                              <span className="text-slate-400">Password:</span>
                              <strong className="text-pink-300 font-mono select-all break-all">{m.password || '(no password)'}</strong>
                              {m.password && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(m.password);
                                    showToast(`Copied password for Model ${m.stageName}`, 'success');
                                  }}
                                  className="text-slate-400 hover:text-white ml-1 shrink-0"
                                  title="Copy Model Password"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          <p className="text-xs text-slate-400">
                            GCash: <strong className="text-cyan-400">{m.gcashNumber}</strong> | ID No: <strong className="text-pink-400">{m.idNumber || 'N/A'}</strong> | Country: <strong className="text-purple-400">{m.country || 'Philippines'}</strong>
                          </p>
                          <p className="text-xs text-slate-400">
                            Balance: <strong className="text-amber-400">₱{m.balance}</strong> | Tokens: <strong className="text-amber-300">🪙 {m.tokensReceived ?? 0} (₱{((m.tokensReceived ?? 0) * 5)}.00)</strong> | Album: {m.album.length} | Live Scan: <strong className={m.liveScanPic ? 'text-cyan-400' : 'text-slate-500'}>{m.liveScanPic ? 'Saved' : 'None'}</strong> | Pending Withdrawals: {m.withdrawalRequests.filter(w => w.status === 'Pending').length}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button 
                          onClick={() => {
                            setModelsList(prev => prev.map(item => item.id === m.id ? { ...item, isOnline: !item.isOnline } : item));
                            showToast(`${m.stageName} is now ${!m.isOnline ? 'Online' : 'Offline'}.`, 'success');
                          }}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border ${
                            m.isOnline
                              ? 'bg-[#1a2234] border-slate-600 text-slate-200 hover:bg-[#243047]'
                              : 'bg-emerald-600/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-600/30'
                          }`}
                        >
                          {m.isOnline ? 'Set Offline' : 'Set Online'}
                        </button>

                        {!m.isUpgraded && (
                          <button 
                            onClick={() => {
                              setModelsList(prev => prev.map(item => item.id === m.id ? { ...item, isUpgraded: true, status: 'Active' } : item));
                              showToast(`Model ${m.stageName} upgraded successfully!`, 'success');
                            }}
                            className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg"
                          >
                            Approve Upgrade
                          </button>
                        )}

                        <button 
                          onClick={() => {
                            if (m.balance <= 0) {
                              showToast(`${m.stageName} has no remaining balance to pay out.`, 'error');
                              return;
                            }
                            const paidAmt = m.balance;
                            setModelsList(prev => prev.map(item => {
                              if (item.id === m.id) {
                                const updatedReqs = item.withdrawalRequests.map(w => ({ ...w, status: 'Paid' as const }));
                                return { ...item, balance: 0, withdrawalRequests: updatedReqs };
                              }
                              return item;
                            }));
                            showToast(`Sent GCash payout of ₱${paidAmt}.00 to ${m.gcashNumber} (${m.realName})!`, 'success');
                          }}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Full Balance Payout
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const updatedDeleted = Array.from(new Set([...deletedModelIds, m.id, m.stageName]));
                            setDeletedModelIds(updatedDeleted);
                            const nextModels = modelsList.filter(item => item.id !== m.id && item.stageName.toLowerCase() !== m.stageName.toLowerCase());
                            setModelsList(nextModels);
                            try {
                              localStorage.setItem('chikas_deleted_model_ids', JSON.stringify(updatedDeleted));
                              localStorage.setItem('chikas_models_list', JSON.stringify(nextModels));
                            } catch {}
                            if (loggedInModelId === m.id) {
                              setLoggedInModelId(null);
                              setIsModelDashboardOpen(false);
                              try {
                                localStorage.removeItem('chikas_logged_in_model_id');
                              } catch {}
                            }
                            if (activeVideo && activeVideo.creator.toLowerCase() === m.stageName.toLowerCase()) {
                              setActiveVideo(null);
                            }
                            if (adminWatchModel?.id === m.id) {
                              setAdminWatchModel(null);
                            }
                            if (selectedModel.id === m.id && nextModels.length > 0) {
                              setSelectedModel(nextModels[0]);
                            }
                            showToast(`Deleted model "${m.stageName}" permanently.`, 'success');
                          }}
                          className="px-3 py-1.5 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          title={`Delete ${m.stageName}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Model</span>
                        </button>
                      </div>
                    </div>
                  ))}
                  {filteredModels.length === 0 && (
                    <div className="bg-[#121620] border border-[#262f44] rounded-xl p-6 text-center text-xs text-slate-400">
                      Walang model na naka-list. Gamitin ang Model Sign Up Link sa itaas para makapag-apply ng bagong model.
                    </div>
                  )}
                </div>
              </div>
              );
            })()}

            {/* BOX 6: VIDEO ADS MANAGEMENT */}
            {adminActiveTab === 'video_ads' && (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-purple-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <Radio className="w-5 h-5 text-purple-400 animate-pulse" />
                    <div>
                      <h3 className="text-sm font-black text-white">Video Ads Upload & Endorsement Box</h3>
                      <p className="text-xs text-slate-400">Upload or manage Video Ad links for site endorsement</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-purple-300">{videoAds.length} Ads</span>
                </div>

                <form onSubmit={handleAddVideoAd} className="bg-[#121620] p-4 rounded-xl border border-[#262f44] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input 
                    type="text"
                    required
                    value={newAdTitle}
                    onChange={(e) => setNewAdTitle(e.target.value)}
                    placeholder="Ad Title (e.g. CHIKAS.PH Promo)"
                    className="bg-[#181d2a] border border-[#2d374f] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                  <input 
                    type="url"
                    required
                    value={newAdUrl}
                    onChange={(e) => setNewAdUrl(e.target.value)}
                    placeholder="Video Ad URL / Link (https://...)"
                    className="bg-[#181d2a] border border-[#2d374f] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                  <input 
                    type="text"
                    value={newAdPromoter}
                    onChange={(e) => setNewAdPromoter(e.target.value)}
                    placeholder="Promoter / Endorser Name"
                    className="bg-[#181d2a] border border-[#2d374f] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                  <div className="flex gap-2">
                    <input 
                      type="number"
                      value={newAdReward}
                      onChange={(e) => setNewAdReward(e.target.value)}
                      placeholder="Payout (₱)"
                      className="flex-1 bg-[#181d2a] border border-[#2d374f] rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                    />
                    <button 
                      type="submit"
                      className="bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white font-bold px-4 py-2 rounded-xl text-xs shrink-0 shadow-lg"
                    >
                      Upload Ad
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {videoAds.map(ad => (
                    <div key={ad.id} className="bg-[#121620] p-4 rounded-xl border border-[#262f44] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-white text-xs">{ad.title}</h4>
                          <span className="text-[10px] bg-pink-500/20 text-pink-400 px-2 py-0.5 rounded font-bold">Promoter: {ad.promoterName}</span>
                        </div>
                        <p className="text-[11px] text-cyan-400 break-all sm:truncate sm:max-w-md">{ad.adUrl}</p>
                        <span className="text-[10px] text-amber-400 font-bold">Endorsement Payout: ₱{ad.rewardAmount}.00</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button 
                          onClick={() => {
                            setVideoAds(prev => prev.map(item => item.id === ad.id ? { ...item, status: item.status === 'Active' ? 'Pending Payment' : 'Active' } : item));
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${ad.status === 'Active' ? 'bg-emerald-600 text-white' : 'bg-amber-600 text-white'}`}
                        >
                          {ad.status}
                        </button>

                        <button 
                          onClick={() => {
                            setVideoAds(prev => prev.filter(item => item.id !== ad.id));
                            showToast(`Video Ad "${ad.title}" deleted.`, 'success');
                          }}
                          className="px-2.5 py-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg text-xs"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* BOX 7: PROMOTERS LINK & PAYOUT SUBMISSIONS */}
            {adminActiveTab === 'promoters' && (
              <div className="space-y-4">
                {/* Shareable Promoter Link Box */}
                <div className="bg-[#181d2a] p-5 rounded-2xl border border-blue-500/40 space-y-3">
                  <h3 className="text-sm font-black text-white flex items-center gap-2">
                    <Globe className="w-4 h-4 text-cyan-400" />
                    <span>Shareable Promoter Video Upload Link</span>
                  </h3>
                  <p className="text-xs text-slate-400">
                    When a promoter opens this link, they go straight to the standalone Promoter Upload Page (Video Upload + GCash Name &amp; Mobile Number only; 2 mins = ₱360 / 6 mins = ₱750 / 10 mins = ₱1,000).
                  </p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#121620] p-3 rounded-xl border border-emerald-500/40">
                    <input 
                      type="text"
                      readOnly
                      value={promoterShareLink}
                      className="bg-[#181d2a] border border-[#2d374f] rounded-lg px-3 py-2 text-xs text-cyan-300 flex-1 outline-none"
                    />
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(promoterShareLink);
                          showToast('Promoter Upload Link copied! You can now share it with promoters.', 'success');
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                      >
                        Copy Link
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAdminDashboardOpen(false);
                          setIsPromoterPortalOpen(true);
                        }}
                        className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg"
                      >
                        Open Portal
                      </button>
                    </div>
                  </div>
                </div>

                {/* Promoter Submissions Payout Box */}
                <div className="bg-[#181d2a] p-5 rounded-2xl border border-emerald-500/40 space-y-4">
                  <div className="flex items-center justify-between border-b border-[#252e44] pb-3">
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-400" />
                        <span>Promoter Video Submissions & GCash Payouts Box</span>
                      </h3>
                      <p className="text-xs text-slate-400">Review promoter video uploads and send GCash reward payouts (2m ₱360 / 6m ₱750 / 10m ₱1,000)</p>
                    </div>
                    <span className="text-xs font-bold text-emerald-400">{promoterSubmissions.length} Submissions</span>
                  </div>

                  {promoterSubmissions.length === 0 ? (
                    <div className="bg-[#121620] p-6 rounded-xl border border-[#262f44] text-center text-xs text-slate-400">
                      No promoter videos uploaded yet. Share the Promoter Link above so promoters can upload videos.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {promoterSubmissions.map(sub => (
                        <div key={sub.id} className="bg-[#121620] p-4 rounded-xl border border-[#262f44] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-white text-xs">{sub.promoterName} ({sub.gcashNumber})</h4>
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">{getPromoterDurationLabel(sub.duration)}</span>
                            </div>
                            <p className="text-[11px] text-cyan-400 break-all sm:truncate sm:max-w-md">{sub.videoFileName || sub.videoUrl}</p>
                            <span className="text-[10px] text-slate-400">Date: {sub.date} | Status: <strong className={sub.status === 'Paid' ? 'text-emerald-400' : 'text-amber-400'}>{sub.status}</strong></span>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {sub.status !== 'Paid' ? (
                              <button 
                                onClick={() => {
                                  setPromoterSubmissions(prev => prev.map(item => item.id === sub.id ? { ...item, status: 'Paid' } : item));
                                  showToast(`GCash Payout of ₱${sub.reward} sent to promoter ${sub.promoterName} (${sub.gcashNumber})!`, 'success');
                                }}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                              >
                                Payout GCash (₱{sub.reward})
                              </button>
                            ) : (
                              <span className="text-xs font-bold text-emerald-400 px-3 py-1.5 rounded-lg bg-emerald-500/10">Paid ✅</span>
                            )}

                            <button 
                              onClick={() => {
                                setPromoterSubmissions(prev => prev.filter(item => item.id !== sub.id));
                                showToast('Promoter submission removed.', 'success');
                              }}
                              className="px-2.5 py-1.5 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg text-xs"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* BOX 9: CHIKAS.PH.COM YELLOW DATING PORTAL LINK & SETTINGS */}
            {adminActiveTab === 'chikas_dating' && (
              <div className="space-y-4">
                <div className="bg-[#181d2a] p-5 rounded-2xl border border-yellow-400/50 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2.5 rounded-xl bg-yellow-400 text-black shrink-0">
                        <Heart className="w-5 h-5 fill-black" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-black text-yellow-300">
                          chikas.ph.com — Yellow Live Dating, Chat &amp; Video Call Site
                        </h3>
                        <p className="text-xs text-slate-300">
                          Dedicated yellow live dating portal synced with your live Pinay model picture boxes, ₱10 tokens, ₱150 checkout, and GCash cash-in.
                        </p>
                      </div>
                    </div>
                    <span className="text-xs bg-yellow-400 text-black px-3 py-1 rounded-lg font-black shrink-0">
                      LIVE ACTIVE
                    </span>
                  </div>

                  <div className="bg-[#121620] p-4 rounded-xl border border-yellow-400/35 space-y-2.5">
                    <label className="text-xs font-black text-yellow-200 block">
                      Official Shareable Website URL (chikas.ph.com)
                    </label>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={chikasDatingShareLink}
                        className="bg-[#181d2a] border border-[#2d374f] rounded-xl px-3.5 py-2.5 text-xs text-yellow-300 flex-1 outline-none"
                      />
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(chikasDatingShareLink);
                            showToast('chikas.ph.com URL copied! Share it anywhere.', 'success');
                          }}
                          className="px-4 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Link</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAdminDashboardOpen(false);
                            setIsChikasDatingOpen(true);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          <span>Preview Site</span>
                        </button>
                        <a
                          href={chikasDatingShareLink}
                          className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black flex items-center gap-1.5"
                        >
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>Open URL</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-[#121620] p-4 rounded-xl border border-[#263047] space-y-1">
                      <span className="text-xs font-black text-yellow-300 block">Pinay Picture Boxes &amp; Modesty Shield</span>
                      <p className="text-[11px] text-slate-300">
                        All verified non-bold Pinay hosts appear in clean picture boxes; any undressing or explicit broadcast is intercepted and switched automatically.
                      </p>
                    </div>
                    <div className="bg-[#121620] p-4 rounded-xl border border-[#263047] space-y-1">
                      <span className="text-xs font-black text-emerald-400 block">Same ₱150 Checkout &amp; Cash-In</span>
                      <p className="text-[11px] text-slate-300">
                        Uses the exact shared ₱150 Video Call checkout, GCash QR &amp; Online Cash-In, and ₱10 token system (₱5 model payout per token).
                      </p>
                    </div>
                    <div className="bg-[#121620] p-4 rounded-xl border border-[#263047] space-y-1">
                      <span className="text-xs font-black text-cyan-300 block">Terms &amp; Privacy Included</span>
                      <p className="text-[11px] text-slate-300">
                        Built-in Terms of Service &amp; Privacy Policy modal in the header and footer covering dating safety, billing, and data privacy.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BOX 10: ADMIN DEDICATED ALL-SYNCED MODELS LIVE PANEL (100% FREE WATCH) */}
            {adminActiveTab === 'admin_live_panel' && (() => {
              const q = adminLiveSearch.trim().toLowerCase();
              const filteredAdminModels = allAdminSyncedModels.filter(m => {
                if (adminLiveFilter === 'LIVE' && m.isPrivate) return false;
                if (adminLiveFilter === 'PRIVATE' && !m.isPrivate) return false;
                if (
                  adminLiveFilter === 'PINAY' &&
                  (m.countryCode || '').toUpperCase() !== 'PH' &&
                  !(m.country || '').toLowerCase().includes('philippines') &&
                  !(m.tags || []).some(t => t.toLowerCase().includes('pinay') || t.toLowerCase().includes('filipina'))
                ) {
                  return false;
                }
                if (!q) return true;
                return (
                  m.stageName.toLowerCase().includes(q) ||
                  m.realName.toLowerCase().includes(q) ||
                  (m.country || '').toLowerCase().includes(q) ||
                  (m.countryCode || '').toLowerCase().includes(q) ||
                  (m.tags || []).some(t => t.toLowerCase().includes(q))
                );
              });

              const sortedAdminModels = [...filteredAdminModels].sort(
                compareModelsPinayOnlineFirst
              );
              const visibleAdminModels = sortedAdminModels.slice(0, adminVisibleLiveCount);
              const activeWatchIdx = adminWatchModel
                ? sortedAdminModels.findIndex(m => m.id === adminWatchModel.id)
                : -1;

              const stepAdminWatch = (dir: -1 | 1) => {
                if (sortedAdminModels.length === 0) return;
                const nextIdx =
                  activeWatchIdx < 0
                    ? 0
                    : (activeWatchIdx + dir + sortedAdminModels.length) % sortedAdminModels.length;
                setAdminWatchModel(sortedAdminModels[nextIdx]);
              };

              const openModelInFullViewer = (model: ModelAccount) => {
                const matched =
                  videoByCreatorMap.get(model.stageName.toLowerCase()) ||
                  videoByCreatorMap.get(model.realName.toLowerCase());
                setIsAdminDashboardOpen(false);
                if (matched) {
                  openModelStream(matched, model);
                } else {
                  setActiveVideo({
                    id: model.isExternalApi ? model.id : `model_stream_${model.id}`,
                    title: model.isPrivate
                      ? `🔒 [PRIVATE LIVE] ${model.stageName} 🔴`
                      : `🔴 [FREE LIVE] ${model.stageName} (Admin Free Watch)`,
                    creator: model.stageName,
                    views: typeof model.viewersCount === 'number' && model.viewersCount > 0 ? model.viewersCount.toLocaleString() : '1.2K',
                    timeAgo: model.isOnline ? 'Live Now' : 'Offline',
                    duration: model.isOnline ? 'LIVE' : 'OFFLINE',
                    category: model.isPrivate ? 'Private Model' : 'Live Model',
                    thumbnail: model.profilePic || MODEL_ONLINE_PROMO_PIC,
                    avatar: model.profilePic || MODEL_ONLINE_PROMO_PIC,
                    likes: '1.8K',
                    isVerified: true,
                    isHot: true,
                    isLiveModel: true,
                    isPrivateModel: Boolean(model.isPrivate),
                    streamUrl: model.streamUrl,
                    description: `${model.stageName} — Admin Free Watch Access (No Timer, No Paywall).`
                  });
                }
              };

              return (
                <div className="bg-[#181d2a] p-4 sm:p-5 rounded-2xl border border-rose-500/40 space-y-4">
                  {/* Panel Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 shrink-0">
                        <Video className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-black text-white flex flex-wrap items-center gap-2">
                          <span>Admin All-Synced Models Live Panel</span>
                          <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-black">
                            100% FREE WATCH · WALANG ORAS
                          </span>
                        </h3>
                        <p className="text-xs text-slate-300">
                          Lahat ng synced models ({allAdminSyncedModels.length.toLocaleString()} total: Registered + External Live API + Pinay) ay nandito at libreng panoorin ng Admin.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => void syncAllExternalModels()}
                      disabled={isSyncingAllModels}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white text-xs font-black flex items-center gap-1.5 shadow disabled:opacity-60 cursor-pointer shrink-0"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isSyncingAllModels ? 'animate-spin' : ''}`} />
                      <span>
                        {isSyncingAllModels && syncAllProgress
                          ? `Syncing (${syncAllProgress.synced.toLocaleString()}/${syncAllProgress.total.toLocaleString()})`
                          : 'Sync All Models'}
                      </span>
                    </button>
                  </div>

                  {/* Built-in Free Admin Live Theater Player */}
                  {adminWatchModel && (
                    <div className="bg-[#0d111a] border-2 border-pink-500/50 rounded-2xl overflow-hidden shadow-2xl">
                      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-[#121724] border-b border-[#242e44]">
                        <div className="flex items-center gap-2 min-w-0">
                          <button
                            type="button"
                            onClick={() => setAdminWatchModel(null)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1d2538] hover:bg-[#2a3550] text-white text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
                            <span>Back to Synced Grid</span>
                          </button>
                          <img
                            src={adminWatchModel.profilePic || MODEL_ONLINE_PROMO_PIC}
                            alt={adminWatchModel.stageName}
                            className="w-8 h-8 rounded-full object-cover border border-pink-500 shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs sm:text-sm font-black text-white truncate">{adminWatchModel.stageName}</span>
                              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-1.5 py-0.5 rounded font-black shrink-0">
                                ADMIN FREE
                              </span>
                            </div>
                            <span className="text-[10px] text-slate-400 block truncate">
                              {adminWatchModel.isPrivate ? '🔒 Private Room (Unlocked Free for Admin)' : '🔴 Free Live Stream'}
                              {adminWatchModel.countryCode ? ` · ${adminWatchModel.countryCode.toUpperCase()}` : ''}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => stepAdminWatch(-1)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1c2334] hover:bg-[#28334b] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                            title="Previous Model"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Prev</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => stepAdminWatch(1)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1c2334] hover:bg-[#28334b] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                            title="Next Model"
                          >
                            <span className="hidden sm:inline">Next</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setAdminWatchFit(f => (f === 'contain' ? 'cover' : 'contain'))}
                            className="px-2.5 py-1.5 rounded-lg bg-[#1c2334] hover:bg-[#28334b] text-cyan-300 text-xs font-bold cursor-pointer"
                          >
                            {adminWatchFit === 'contain' ? 'Fit' : 'Fill'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openModelInFullViewer(adminWatchModel)}
                            className="px-2.5 py-1.5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Full Screen</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setAdminWatchModel(null)}
                            className="p-1.5 rounded-lg bg-[#1c2334] hover:bg-red-600/40 text-white cursor-pointer"
                            aria-label="Close Player"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-12 bg-black border-t border-[#242e44]">
                        <div className="lg:col-span-7 relative aspect-video max-h-[55dvh] w-full bg-black flex items-center justify-center">
                          <ErrorBoundary variant="section">
                            <Suspense fallback={<LazyFallback />}>
                              <HlsLivePlayer
                                streamUrl={adminWatchModel.streamUrl}
                                fallbackImage={adminWatchModel.profilePic || MODEL_ONLINE_PROMO_PIC}
                                alt={adminWatchModel.stageName}
                                fitMode={adminWatchFit}
                                className="w-full h-full"
                              />
                            </Suspense>
                          </ErrorBoundary>
                        </div>
                        <div className="lg:col-span-5 p-3 bg-[#0f131c] border-t lg:border-t-0 lg:border-l border-[#242e44]">
                          <ErrorBoundary variant="section">
                            <Suspense fallback={<LazyFallback />}>
                              <LiveStreamChat
                                roomName={adminWatchModel.stageName}
                                currentUserName="Admin Edwin"
                                currentUserRole="admin"
                                isAuthenticated={true}
                                title={`Admin Live Chat — ${adminWatchModel.stageName}`}
                                subtitle="Talk to models & audience in real-time chat"
                                compact
                              />
                            </Suspense>
                          </ErrorBoundary>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Search & Filter Row */}
                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={adminLiveSearch}
                        onChange={(e) => {
                          setAdminLiveSearch(e.target.value);
                          setAdminVisibleLiveCount(60);
                        }}
                        placeholder="Search any synced model by name, country (ph, jp), or tag..."
                        className="w-full bg-[#121620] border border-[#28334d] rounded-xl pl-9 pr-8 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-400"
                      />
                      {adminLiveSearch && (
                        <button
                          type="button"
                          onClick={() => setAdminLiveSearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                          aria-label="Clear search"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                      {(adminLiveFilter !== 'ALL' || adminLiveSearch.trim() !== '') && (
                        <button
                          type="button"
                          onClick={() => {
                            setAdminLiveFilter('ALL');
                            setAdminLiveSearch('');
                            setAdminVisibleLiveCount(60);
                          }}
                          className="px-3 py-2 rounded-xl bg-[#1b2234] hover:bg-[#263048] border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          <span>Back to All</span>
                        </button>
                      )}
                      {[
                        { id: 'ALL' as const, label: 'All Synced' },
                        { id: 'LIVE' as const, label: '🔴 Free Live' },
                        { id: 'PRIVATE' as const, label: '🔒 Private VIP' },
                        { id: 'PINAY' as const, label: '🇵🇭 Pinay' }
                      ].map(tab => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setAdminLiveFilter(tab.id);
                            setAdminVisibleLiveCount(60);
                          }}
                          className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                            adminLiveFilter === tab.id
                              ? 'bg-pink-600 text-white shadow'
                              : 'bg-[#121620] border border-[#28334d] text-slate-300 hover:bg-[#1e2638]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Showing <strong className="text-white">{visibleAdminModels.length.toLocaleString()}</strong> of{' '}
                      <strong className="text-pink-300">{sortedAdminModels.length.toLocaleString()}</strong> synced models
                    </span>
                    <span className="text-emerald-400 font-bold">Tap any model to watch FREE inside Admin Panel</span>
                  </div>

                  {/* Synced Models Grid */}
                  {sortedAdminModels.length === 0 ? (
                    <div className="bg-[#121620] border border-[#262f44] rounded-xl p-8 text-center space-y-2">
                      <p className="text-xs text-slate-300">No synced models matched your search.</p>
                      <button
                        type="button"
                        onClick={() => {
                          setAdminLiveFilter('ALL');
                          setAdminLiveSearch('');
                        }}
                        className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold cursor-pointer"
                      >
                        Reset Search &amp; Filters
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                        {visibleAdminModels.map(model => {
                          const isWatching = adminWatchModel?.id === model.id;
                          return (
                            <div
                              key={model.id}
                              onClick={() => setAdminWatchModel(model)}
                              className={`bg-[#121620] rounded-xl overflow-hidden border transition-all flex flex-col cursor-pointer min-w-0 ${
                                isWatching
                                  ? 'border-pink-400 ring-2 ring-pink-500/40'
                                  : 'border-[#262f44] hover:border-emerald-400'
                              }`}
                            >
                              <div className="relative aspect-video bg-black overflow-hidden">
                                {model.profilePic ? (
                                  <img
                                    src={model.profilePic}
                                    alt={model.stageName}
                                    loading="lazy"
                                    className="w-full h-full object-cover object-top"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                                    <User className="w-7 h-7" />
                                  </div>
                                )}
                              </div>

                              <div className="p-2.5 flex flex-col gap-2 min-w-0">
                                <div className="flex flex-wrap items-center justify-between gap-1 text-[9px]">
                                  <div className="flex items-center gap-1">
                                    <span className={`font-black px-1.5 py-0.5 rounded text-white ${
                                      model.isOnline ? 'bg-red-600' : 'bg-slate-700'
                                    }`}>
                                      {model.isOnline ? 'LIVE' : 'OFFLINE'}
                                    </span>
                                    <span className={`font-black px-1.5 py-0.5 rounded ${
                                      model.isPrivate
                                        ? 'bg-purple-900/90 text-purple-200 border border-purple-400/50'
                                        : 'bg-emerald-900/90 text-emerald-200 border border-emerald-400/50'
                                    }`}>
                                      {model.isPrivate ? 'VIP Free' : 'Free'}
                                    </span>
                                  </div>
                                  {model.countryCode && (
                                    <span className="text-slate-400 font-bold uppercase">
                                      {model.countryCode}
                                    </span>
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-xs font-black text-white truncate">{model.stageName}</h4>
                                  <span className="text-[10px] text-slate-400 truncate block">
                                    {model.isExternalApi ? 'Synced Live Feed' : 'Registered Model'} · {model.tokensReceived ?? 0} 🪙
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setAdminWatchModel(model);
                                    }}
                                    className="flex-1 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black cursor-pointer"
                                  >
                                    {isWatching ? 'Watching' : 'Watch Free'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openModelInFullViewer(model);
                                    }}
                                    className="px-2 py-1.5 rounded-lg bg-[#1d2538] hover:bg-[#2a3550] text-cyan-300 text-[10px] font-bold cursor-pointer shrink-0"
                                    title="Open in Full Screen Live Viewer"
                                  >
                                    Full
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {visibleAdminModels.length < sortedAdminModels.length && (
                        <div className="flex justify-center pt-2">
                          <button
                            type="button"
                            onClick={() => setAdminVisibleLiveCount(c => c + 60)}
                            className="px-5 py-2.5 rounded-xl bg-[#121620] hover:bg-[#1e2638] border border-pink-500/40 text-pink-200 text-xs font-extrabold cursor-pointer"
                          >
                            Load More Synced Models ({visibleAdminModels.length.toLocaleString()} / {sortedAdminModels.length.toLocaleString()})
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })()}

            {/* BOX 9: WEBSITE THEME & LAYOUT STUDIO (20 MIXED-COLOR UI/UX DESIGNS) */}
            {adminActiveTab === 'themes' && (
              <ErrorBoundary variant="section">
                <Suspense fallback={<LazyFallback />}>
                  <AdminThemeSelector
                    activeThemeId={activeSiteTheme.id}
                    layoutOverride={layoutOverride}
                    onSelectTheme={(id, clearLayout) => handleApplySiteTheme(id, clearLayout)}
                    onSelectLayoutOverride={(lv) => handleApplyLayoutOverride(lv)}
                    onResetDefault={() => handleApplySiteTheme(SITE_DESIGN_THEMES[0].id, true)}
                    onPreviewOnWebsite={() => {
                      setIsAdminDashboardOpen(false);
                      showToast(
                        `Active Theme: ${activeSiteTheme.number}. ${activeSiteTheme.name} · ${LAYOUT_VARIANT_LABELS[effectiveSiteLayout]}`,
                        'success'
                      );
                    }}
                  />
                </Suspense>
              </ErrorBoundary>
            )}

            {/* BOX 10: APP FILE UPLOAD & MOBILE APK MANAGEMENT */}
            {adminActiveTab === 'app_file' && (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-teal-500/35 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 bg-teal-500/20 rounded-xl text-teal-400">
                      <DownloadCloud className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white">App File Uploader &amp; Download Manager</h3>
                      <p className="text-xs text-slate-400">Walang limit sa MB (Unlimited Size) • May Chunked Streaming para hindi mag-timeout o mag-network error</p>
                    </div>
                  </div>
                  {uploadedAppFile && (
                    <button
                      type="button"
                      onClick={handleDeleteAppFile}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/35 border border-red-500/40 text-red-300 text-xs font-bold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Burahin / Palitan ang File</span>
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  {uploadedAppFile ? (
                    <div className="p-4 rounded-xl bg-teal-950/30 border border-teal-500/50 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-3 bg-teal-500/20 rounded-xl text-teal-400 shrink-0">
                            <CheckCircle className="w-6 h-6" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] font-black uppercase text-teal-400 tracking-wider block">Aktibong App File para sa mga User</span>
                            <h4 className="font-bold text-white text-sm truncate">{uploadedAppFile.name}</h4>
                            <p className="text-xs text-teal-300">{uploadedAppFile.size} • Nai-upload {uploadedAppFile.uploadedAt}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={uploadedAppFile.url}
                            download
                            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-black shadow-lg shadow-teal-600/30 flex items-center gap-2"
                          >
                            <DownloadCloud className="w-4 h-4" />
                            <span>Download &amp; Install</span>
                          </a>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-300 bg-[#0e131e] p-2.5 rounded-lg border border-[#232c40]">
                        ✅ <strong>Live na sa Website:</strong> Makikita na ito ng mga user sa homepage kapag pinindot nila ang mobile app icon o ang &quot;Download Chikas app and install&quot; button.
                      </p>
                    </div>
                  ) : (
                    <div className="p-5 rounded-xl bg-[#121622] border border-[#26314a] text-center space-y-2">
                      <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
                      <h4 className="text-xs font-bold text-white">Wala pang naka-upload na custom APK file</h4>
                      <p className="text-xs text-slate-400">Pumili ng paraan sa ibaba upang ilagay ang iyong APK file. Walang limit sa laki ng file (unlimited MB).</p>
                    </div>
                  )}

                  {/* PARAAN 1: DIRECT FILE UPLOAD (UNLIMITED SIZE VIA CHUNKED STREAMING) */}
                  <div className="p-4 rounded-xl bg-[#121622] border border-teal-500/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                        <Upload className="w-4 h-4" />
                        <span>Paraan 1: Mag-upload ng APK File mula sa iyong Cellphone o Computer</span>
                      </label>
                      <span className="text-[10px] font-black bg-teal-500/20 text-teal-300 px-2.5 py-0.5 rounded-full border border-teal-500/40">
                        Walang MB Limit (Unlimited)
                      </span>
                    </div>

                    <div className="space-y-2">
                      <input
                        type="file"
                        accept=".apk,.ipa,.app,.zip,.dmg,.exe"
                        disabled={isUploadingAppFile}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void uploadAppFileWithChunks(file);
                            e.target.value = '';
                          }
                        }}
                        className="w-full text-xs text-slate-300 file:mr-3 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-teal-600 file:text-white hover:file:bg-teal-500 file:cursor-pointer bg-[#182032] border border-[#2c3752] rounded-xl cursor-pointer p-1"
                      />
                      <p className="text-[11px] text-slate-400">
                        Tumatanggap ng <span className="text-white font-semibold">.apk, .ipa, .app, .zip</span>. Hinahati sa maliliit na bahagi upang maiwasan ang anumang network error o disconnect.
                      </p>
                    </div>

                    {uploadAppFileProgress && (
                      <div className="space-y-2 p-3.5 rounded-xl bg-[#0d121c] border border-teal-500/40">
                        <div className="flex justify-between items-center text-xs font-bold">
                          <span className="text-teal-300 flex items-center gap-1.5 truncate">
                            <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
                            <span className="truncate">{uploadAppFileProgress.statusText}</span>
                          </span>
                          <span className="text-white font-mono shrink-0 ml-2">{uploadAppFileProgress.percent}%</span>
                        </div>
                        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden p-0.5">
                          <div
                            className="h-full bg-gradient-to-r from-teal-500 via-emerald-400 to-cyan-400 rounded-full transition-all duration-300 shadow-lg shadow-teal-500/50"
                            style={{ width: `${uploadAppFileProgress.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* PARAAN 2: CLOUD LINK (GOOGLE DRIVE / MEDIAFIRE / DIRECT LINK) */}
                  <div className="p-4 rounded-xl bg-[#121622] border border-[#26314a] space-y-3">
                    <label className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <Globe className="w-4 h-4" />
                      <span>Paraan 2: O Ilagay ang Direct Cloud Link (Google Drive, MediaFire, Mega, o Direct APK URL)</span>
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Kung naka-save na sa Google Drive o MediaFire ang iyong APK, i-paste lamang ang link dito upang agad makapag-download ang mga user nang walang kahirap-hirap:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Pangalan (hal. CHIKAS_Official_v2.apk)"
                        value={customDirectAppName}
                        onChange={(e) => setCustomDirectAppName(e.target.value)}
                        className="bg-[#182032] border border-[#2c3752] rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                      <input
                        type="url"
                        placeholder="https://drive.google.com/... o direct link"
                        value={customDirectAppUrl}
                        onChange={(e) => setCustomDirectAppUrl(e.target.value)}
                        className="sm:col-span-2 bg-[#182032] border border-[#2c3752] rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveDirectAppUrl}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black cursor-pointer shadow-md"
                    >
                      I-save ang Cloud Download Link
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Back & Admin Log Out Bar */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#212635]">
              <button
                type="button"
                onClick={handleAdminLogout}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600/35 border border-red-500/45 text-red-200 hover:text-white text-xs font-extrabold cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> <span>Log Out Admin</span>
              </button>
              <button 
                type="button"
                onClick={() => setIsAdminDashboardOpen(false)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-extrabold shadow-lg cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> <span>Back to Website</span>
              </button>
            </div>
            </div>
          </div>
        </div>
        );
      })()}

      {/* ADMIN FULL-SIZE IMAGE PREVIEW MODAL (Live Scans, Model Profiles & GCash Receipts) */}
      {adminPreviewImage && (
        <div
          onClick={() => setAdminPreviewImage(null)}
          className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#121620] border border-[#2d374f] rounded-2xl w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-[#212635] bg-[#0f131c]">
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={() => setAdminPreviewImage(null)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-bold shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <h3 className="text-xs sm:text-sm font-black text-white truncate">{adminPreviewImage.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setAdminPreviewImage(null)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] shrink-0 cursor-pointer"
                aria-label="Close Preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center bg-[#080a0f] overflow-auto">
              <img
                src={adminPreviewImage.src}
                alt={adminPreviewImage.title}
                className="max-h-[70dvh] w-auto max-w-full rounded-xl object-contain border border-[#252e44]"
              />
            </div>
            <div className="flex items-center justify-end gap-2 px-4 sm:px-5 py-3 border-t border-[#212635] bg-[#121620]">
              <a
                href={adminPreviewImage.src}
                download="CHIKAS_ADMIN_IMAGE.jpg"
                className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
              >
                Download Image
              </a>
              <button
                type="button"
                onClick={() => setAdminPreviewImage(null)}
                className="px-4 py-2 rounded-xl bg-[#1b2230] hover:bg-[#28324a] text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. PROMOTER ENDORSEMENT & VIDEO UPLOAD PORTAL MODAL (Isolated: Gold & Gray Studio UI/UX) */}
      {isPromoterPortalOpen && (
        <div className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-6xl max-h-[95dvh] overflow-y-auto rounded-2xl">
            <ErrorBoundary variant="section">
              <Suspense fallback={<LazyFallback />}>
                <PromoterPortalWorkspace
                  mode="modal"
                  promoterForm={promoterForm}
                  setPromoterForm={setPromoterForm}
                  handlePromoterSubmit={handlePromoterSubmit}
                  promoterShareLink={promoterShareLink}
                  promoterSubmissions={promoterSubmissions}
                  getPromoterRewardAmount={getPromoterRewardAmount}
                  getPromoterDurationLabel={getPromoterDurationLabel}
                  onCopyShareLink={() => {
                    navigator.clipboard?.writeText(promoterShareLink);
                    showToast('Promoter Upload Link copied to clipboard!', 'success');
                  }}
                  onBack={() => {
                    setIsPromoterPortalOpen(false);
                    if (typeof window !== 'undefined' && window.location.search.includes('promoter')) {
                      window.history.replaceState({}, '', window.location.pathname);
                    }
                  }}
                  onClose={() => setIsPromoterPortalOpen(false)}
                />
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      )}

      {/* 8. USER & MODEL LOG IN MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-emerald-500/40 rounded-2xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => setIsLoginModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button"
                onClick={() => setIsLoginModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-tr from-emerald-500 to-cyan-500 rounded-full mx-auto flex items-center justify-center shadow-xl shadow-emerald-500/30">
                <KeyRound className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>
              <h2 className="text-xl font-black text-white">
                {loginRole === 'model' ? 'Model Account Log In' : 'User / OBM User Log In'}
              </h2>
              <p className="text-xs text-slate-300">
                {loginRole === 'model'
                  ? 'Mag-log in gamit ang iyong Model Username at Password.'
                  : 'Para sa Regular Users at OBM Users lamang.'}
              </p>
            </div>

            {authError && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {authError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  {loginRole === 'user' ? 'User or OBM Username / Full Name *' : 'Model Name / Username *'}
                </label>
                <input 
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => { setLoginIdentifier(e.target.value); if (authError) setAuthError(''); }}
                  placeholder={loginRole === 'user' ? 'e.g. jondoe_ph or obm_juan' : 'e.g. Mitz Chesca'}
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Password *</label>
                <input 
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => { setLoginPassword(e.target.value); if (authError) setAuthError(''); }}
                  placeholder="Enter your password"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-90 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg cursor-pointer"
              >
                Log In Now 🔓
              </button>
            </form>

            {loginRole === 'user' ? (
              <div className="pt-2 border-t border-[#212635] text-center space-y-2">
                <span className="text-[11px] text-slate-400 block">Wala pang User o OBM account?</span>
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setIsLoginModalOpen(false); setIsUserRegisterModalOpen(true); }}
                  className="w-full py-2.5 rounded-lg bg-[#1b2230] hover:bg-[#252f44] text-cyan-400 text-xs font-bold cursor-pointer"
                >
                  Sign Up (User / OBM User)
                </button>
              </div>
            ) : (
              <div className="pt-2 border-t border-[#212635] text-center">
                <p className="text-[11px] text-slate-400">
                  Kailangan ng bagong Model account? Hingin ang official Model Sign Up Link mula sa Admin.
                </p>
              </div>
            )}
            </div>
          </div>
        </div>
      )}

      {/* SWIPEABLE & RESIZABLE TIKTOK-STYLE LIVE MODEL VIEWER */}
      {!(isChikasDatingStandalone || isChikasDatingOpen) && !isObmOfflineMode && activeVideo && !activeVideo.isPrivateModel && (() => {
        const filteredFreeStreams = filteredVideos.filter(v => v.isLiveModel && !v.isPrivateModel);
        const allFreeStreams = allStreamVideos.filter(v => v.isLiveModel && !v.isPrivateModel);
        const swipeStreams = filteredFreeStreams.some(v => v.id === activeVideo.id)
          ? filteredFreeStreams
          : allFreeStreams;
        const matchingModel = modelsList.find(
          m => m.stageName.toLowerCase() === activeVideo.creator.toLowerCase() ||
               m.realName.toLowerCase() === activeVideo.creator.toLowerCase()
        );
        const activeModelAccount = loggedInModelId
          ? modelsList.find(m => m.id === loggedInModelId)
          : null;
        const chatRole: 'user' | 'model' | 'admin' = activeModelAccount
          ? 'model'
          : isAdminLoggedIn
          ? 'admin'
          : 'user';
        const chatName = activeModelAccount
          ? activeModelAccount.stageName
          : isAdminLoggedIn
            ? 'Admin Edwin'
            : maleUser.isRegistered && maleUser.username
              ? `@${maleUser.username}`
              : '';
        const isAuthed = Boolean(activeModelAccount || isAdminLoggedIn || (maleUser.isRegistered && maleUser.username));

        return (
          <ErrorBoundary variant="section">
            <Suspense fallback={<LazyFallback fullScreen />}>
              <SwipeableLiveViewer
                activeVideo={activeVideo}
                streams={swipeStreams}
                onSelectVideo={(nextVideo) => openModelStream(nextVideo as VideoItem)}
                onClose={() => setActiveVideo(null)}
                matchingModelTokens={matchingModel?.tokensReceived ?? 0}
                userTokens={maleUser.tokens ?? 0}
                onOpenBuyTokens={() => setIsBuyTokensModalOpen(true)}
                hasLiked={hasLiked}
                likesCount={likesCount}
                onLike={handleLike}
                isGiftDrawerOpen={isGiftDrawerOpen}
                onToggleGiftDrawer={() => setIsGiftDrawerOpen(prev => !prev)}
                onCloseGiftDrawer={() => setIsGiftDrawerOpen(false)}
                onSendTokens={handleSendTokens}
                onShare={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  showToast('Live stream link copied!', 'success');
                }}
                chatName={chatName}
                chatRole={chatRole}
                isAuthenticated={isAuthed}
                latestGiftEvent={latestGiftEvent}
                freePreviewSecondsLeft={null}
                onViewProfile={() => openStreamCreatorProfile(activeVideo, matchingModel)}
                onOpenAvailModal={() => {
                  if (document.fullscreenElement) {
                    document.exitFullscreen().catch(() => {});
                  }
                  setActiveVideo(null);
                  handleAvailVideoCall(matchingModel);
                }}
              />
            </Suspense>
          </ErrorBoundary>
        );
      })()}

      {!(isChikasDatingStandalone || isChikasDatingOpen) && !isObmOfflineMode && activeVideo && activeVideo.isPrivateModel && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
          <div className={`bg-[#121620] border border-[#273046] rounded-2xl w-full overflow-hidden shadow-2xl flex flex-col transition-all ${
            privatePlayerSize === 'small'
              ? 'max-w-3xl max-h-[80dvh]'
              : privatePlayerSize === 'full'
              ? 'max-w-[98vw] max-h-[97dvh]'
              : 'max-w-6xl max-h-[94dvh]'
          }`}>
            
            {/* Modal Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-3 border-b border-[#212635] bg-[#0f121a] shrink-0">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button 
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold bg-pink-500 text-white shrink-0">
                  {activeVideo.category}
                </span>
                <span className="text-xs text-slate-400 truncate min-w-0">{activeVideo.title}</span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="flex items-center bg-[#1b2230] border border-[#2d374f] rounded-full p-0.5">
                  <button
                    type="button"
                    onClick={() => setPrivatePlayerSize(s => (s === 'full' ? 'medium' : 'small'))}
                    disabled={privatePlayerSize === 'small'}
                    className="px-2.5 py-1 rounded-full hover:bg-[#28324a] disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    title="Liitan ang Screen"
                  >
                    <Minimize2 className="w-3.5 h-3.5 text-cyan-300" />
                    <span className="hidden sm:inline">Liitan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrivatePlayerSize(s => (s === 'small' ? 'medium' : 'full'))}
                    disabled={privatePlayerSize === 'full'}
                    className="px-2.5 py-1 rounded-full hover:bg-[#28324a] disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    title="Lakihan ang Screen"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-pink-400" />
                    <span className="hidden sm:inline">Lakihan</span>
                  </button>
                </div>
                {(hasFullFreeWatchAccess || Boolean(loggedInModelId) || isAdminLoggedIn) && (
                  <button
                    type="button"
                    onClick={() => setPrivatePlayerFit(f => (f === 'contain' ? 'cover' : 'contain'))}
                    className="px-2.5 py-1.5 rounded-full bg-[#1b2230] hover:bg-[#28324a] text-cyan-300 text-[11px] font-bold cursor-pointer"
                  >
                    {privatePlayerFit === 'contain' ? 'Fit · Kitang-Kita' : 'Fill'}
                  </button>
                )}
                <button 
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] shrink-0 cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">

            {/* Full-Width Theater Stage (Chat removed from Model section) */}
            <div className="bg-black border-b border-[#212635]">
              <div className="flex flex-col bg-[#0b0e17]">
                <div className="relative aspect-video bg-black flex items-center justify-center group">
                  {!(activeVideo.isPrivateModel && !hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn) && (
                    activeVideo.streamUrl ? (
                      <ErrorBoundary variant="section">
                        <Suspense fallback={<LazyFallback />}>
                          <HlsLivePlayer
                            streamUrl={activeVideo.streamUrl}
                            fallbackImage={activeVideo.thumbnail}
                            alt={activeVideo.title}
                            fitMode={privatePlayerFit}
                            className="w-full h-full"
                          />
                        </Suspense>
                      </ErrorBoundary>
                    ) : (
                      <img 
                        src={activeVideo.thumbnail} 
                        alt={activeVideo.title} 
                        className={`w-full h-full ${privatePlayerFit === 'contain' ? 'object-contain' : 'object-cover'}`}
                        referrerPolicy="no-referrer"
                      />
                    )
                  )}

                  {!hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn && activeVideo.isPrivateModel ? (
                    <div className="absolute inset-0 bg-gradient-to-br from-[#161224] via-[#0b0d16] to-[#1a1025] flex flex-col items-center justify-center p-6 text-center gap-3 z-20">
                      <Lock className="w-12 h-12 text-pink-500 animate-bounce" />
                      <h3 className="text-lg font-black text-white">Private Model Hidden • Register &amp; Avail Required 🔒</h3>
                      <p className="text-xs text-slate-300 max-w-md">
                        Hindi nakikita ang <strong>Private Model</strong> hanggang hindi ka pa naka-register at naka-avail. Avail 15 Minutes (₱150) or Private Solo 1 Hour (₱500) to unlock &amp; watch clear HD!
                      </p>
                      <button 
                        onClick={() => {
                          const matchedM = modelsList.find(m => m.stageName === activeVideo.creator);
                          setActiveVideo(null);
                          handleAvailVideoCall(matchedM);
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-pink-600 via-rose-600 to-cyan-500 text-white font-extrabold text-xs rounded-xl shadow-lg hover:scale-105 transition-transform cursor-pointer"
                      >
                        Avail Private Video Call 💳
                      </button>
                    </div>
                  ) : !activeVideo.streamUrl ? (
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <div className="w-20 h-20 rounded-full bg-[#ff007f] text-white flex items-center justify-center shadow-2xl shadow-pink-500/50 cursor-pointer hover:scale-110 transition-transform">
                        <Play className="w-10 h-10 fill-white ml-1" />
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Status Bar Placed Cleanly Below Video */}
                <div className="bg-[#0f131c] border-t border-[#212635] px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-white text-xs">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="truncate font-semibold">Live Room: {activeVideo.creator}</span>
                    {activeVideo.isPrivateModel ? (
                      <span className="bg-purple-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">🔒 Private</span>
                    ) : (
                      <span className="bg-emerald-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shrink-0">🪙 Live</span>
                    )}
                  </div>
                  <span className="text-pink-400 font-bold shrink-0">{activeVideo.duration}</span>
                </div>
              </div>
            </div>

            {/* LIVE TOKEN GIFTING DRAWER (1 Token = ₱10 user buy, ₱5 model earnings) */}
            <div className="bg-gradient-to-r from-[#171c2b] via-[#1f192b] to-[#171c2b] border-b border-amber-500/40 px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center font-black shadow-md shadow-amber-500/30 shrink-0">
                  <Coins className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-xs sm:text-sm font-black text-white">Gift Tokens to {activeVideo.creator} 🪙</h4>
                    <span className="text-[10px] bg-amber-500/20 text-amber-300 font-extrabold px-2 py-0.5 rounded-full border border-amber-500/30">
                      1 Token = ₱5 Model Cashout Value
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">
                    Your Tokens: <strong className="text-amber-400 font-black">{maleUser.tokens ?? 0} Tokens</strong>
                    <span className="text-slate-400 ml-1.5">(₱10 per Token via GCash)</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap shrink-0">
                {[1, 5, 10, 20, 50].map(amount => (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => handleSendTokens(amount, activeVideo.creator)}
                    className="px-2.5 sm:px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-black text-xs rounded-xl shadow transition-transform active:scale-95 flex items-center gap-1 cursor-pointer"
                    title={`Send ${amount} Token${amount > 1 ? 's' : ''} (₱${amount * 10} GCash cost)`}
                  >
                    <Gift className="w-3.5 h-3.5" />
                    <span>{amount}</span>
                    <span className="text-[9px] opacity-80">(₱{amount * 10})</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setIsBuyTokensModalOpen(true)}
                  className="px-3 py-1.5 bg-[#1f283d] hover:bg-[#2b3754] text-amber-300 font-bold text-xs rounded-xl border border-amber-500/40 transition-all flex items-center gap-1 cursor-pointer shadow"
                >
                  <Plus className="w-3.5 h-3.5 text-amber-400" />
                  <span>Buy Tokens</span>
                </button>
              </div>
            </div>

            {/* Video Info & Actions */}
            <div className="p-4 sm:p-6 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#212635] pb-6">
                <div>
                  <h1 className="text-lg lg:text-xl font-bold text-white mb-2">{activeVideo.title}</h1>
                  <div className="flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1 text-cyan-400 font-semibold"><Eye className="w-4 h-4" /> {activeVideo.views} views</span>
                    <span>•</span>
                    <span>Uploaded {activeVideo.timeAgo}</span>
                  </div>
                </div>

                {/* Like & Share Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <button 
                    onClick={handleLike}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-xs transition-all ${
                      hasLiked 
                        ? 'bg-pink-600 text-white shadow-lg shadow-pink-600/30' 
                        : 'bg-[#1b2230] hover:bg-[#252f44] text-slate-200 border border-[#2d374f]'
                    }`}
                  >
                    <ThumbsUp className="w-4 h-4" />
                    <span>{likesCount.toLocaleString()}</span>
                  </button>

                  <button 
                    onClick={() => {
                      navigator.clipboard?.writeText(window.location.href);
                      showToast('Video link copied to clipboard!', 'success');
                    }}
                    className="flex items-center gap-2 bg-[#1b2230] hover:bg-[#252f44] text-slate-200 px-4 py-2 rounded-xl font-bold text-xs border border-[#2d374f] transition-all"
                  >
                    <Share2 className="w-4 h-4 text-cyan-400" />
                    <span>Share</span>
                  </button>

                  <button 
                    onClick={() => { setActiveVideo(null); handleAvailVideoCall(); }}
                    className="flex items-center gap-2 bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white px-4 py-2 rounded-xl font-bold text-xs shadow-md transition-all"
                  >
                    <Video className="w-4 h-4" />
                    <span>Video Call</span>
                  </button>
                </div>
              </div>

              {/* Creator Card */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#181d2a] p-4 rounded-xl border border-[#262f44]">
                <div className="flex items-center gap-3 min-w-0">
                  {activeVideo.isPrivateModel && !hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn ? (
                    <div className="w-12 h-12 rounded-full bg-purple-900/60 border-2 border-pink-500 flex items-center justify-center shrink-0">
                      <Lock className="w-5 h-5 text-pink-400" />
                    </div>
                  ) : (
                    <img 
                      src={activeVideo.avatar} 
                      alt={activeVideo.creator} 
                      className="w-12 h-12 rounded-full object-cover border-2 border-pink-500 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-sm truncate">{activeVideo.creator}</span>
                      <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    </div>
                    <span className="text-xs text-slate-400">1.2M Subscribers • Verified Model</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => openStreamCreatorProfile(activeVideo)}
                    className="flex-1 sm:flex-none bg-[#1b2436] hover:bg-[#25324b] border border-cyan-500/40 text-cyan-300 px-4 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>View Profile &amp; Info</span>
                  </button>
                  <button 
                    onClick={() => { setActiveVideo(null); handleAvailVideoCall(); }}
                    className="flex-1 sm:flex-none bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md cursor-pointer"
                  >
                    Video Call Now
                  </button>
                </div>
              </div>

              {/* Description */}
              <div className="bg-[#181d2a] p-4 rounded-xl border border-[#262f44] text-xs text-slate-300 leading-relaxed">
                <p className="font-semibold text-white mb-1">Description:</p>
                <p>{activeVideo.description}</p>
              </div>

              {/* Comments Section */}
              <div className="space-y-4 pt-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-pink-400" />
                  <span>Comments ({comments.length})</span>
                </h3>

                <form onSubmit={handleAddComment} className="flex gap-2">
                  <input 
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Add a public comment..."
                    className="flex-1 min-w-0 bg-[#192030] border border-[#2d374f] rounded-xl px-4 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-pink-500"
                  />
                  <button 
                    type="submit"
                    className="bg-pink-600 hover:bg-pink-500 text-white px-4 sm:px-5 py-2 rounded-xl font-bold text-xs shadow shrink-0"
                  >
                    Post
                  </button>
                </form>

                <div className="space-y-3 pt-2">
                  {comments.map(c => (
                    <div key={c.id} className="bg-[#161b26] p-3 rounded-xl border border-[#222a3d] space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-pink-400">{c.user}</span>
                        <span className="text-slate-500 text-[10px]">{c.time}</span>
                      </div>
                      <p className="text-xs text-slate-300">{c.text}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
            </div>

          </div>
        </div>
      )}

      {/* MODEL PROFILE & PUBLIC ACCOUNT INFO MODAL FOR USERS */}
      {profileModalModel && (() => {
        const currentRecord =
          modelsList.find(m => m.id === profileModalModel.id || m.stageName.toLowerCase() === profileModalModel.stageName.toLowerCase()) ||
          externalModelsList.find(m => m.id === profileModalModel.id || m.stageName.toLowerCase() === profileModalModel.stageName.toLowerCase()) ||
          profileModalModel;
        const canViewAlbumPhotos = Boolean(
          !currentRecord.isPrivate ||
          hasFullFreeWatchAccess ||
          isAdminLoggedIn ||
          loggedInModelId
        );
        const cleanTags = (currentRecord.tags || [])
          .map(t => t.replace(/^girls\//i, '').replace(/[-_]/g, ' ').trim())
          .filter(Boolean);
        const cleanLanguages = (currentRecord.languages || [])
          .map(l => l.trim())
          .filter(Boolean);
        const displayViewers =
          typeof currentRecord.viewersCount === 'number' && currentRecord.viewersCount > 0
            ? currentRecord.viewersCount
            : ((currentRecord.id.charCodeAt(0) * 137 + currentRecord.stageName.length * 43) % 1500) + 320;
        const matchedStream =
          videoByCreatorMap.get(currentRecord.stageName.toLowerCase()) ||
          videoByCreatorMap.get((currentRecord.realName || '').toLowerCase());

        return (
          <div
            className="fixed inset-0 z-[75] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setProfilePhotoPreview(null);
                setProfileModalModel(null);
              }
            }}
          >
            <div className="bg-[#121620] border border-[#2a3349] rounded-2xl w-full max-w-2xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl">
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-2 border-b border-[#212635] px-4 sm:px-5 py-3.5 bg-[#0f131c] shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setProfilePhotoPreview(null);
                    setProfileModalModel(null);
                  }}
                  className="min-h-[40px] flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-bold cursor-pointer shrink-0"
                >
                  <ArrowLeft className="w-4 h-4 text-cyan-300" />
                  <span>Back</span>
                </button>
                <span className="text-xs sm:text-sm font-black text-white truncate">
                  Model Profile &amp; Account Info
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setProfilePhotoPreview(null);
                    setProfileModalModel(null);
                  }}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] cursor-pointer shrink-0"
                  aria-label="Close Model Profile"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Scrollable Profile Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
                {/* Profile Hero Card */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 pb-5 border-b border-[#212635]">
                  <button
                    type="button"
                    onClick={() => currentRecord.profilePic && setProfilePhotoPreview(currentRecord.profilePic)}
                    className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-pink-500/70 bg-[#0c1018] shrink-0 flex items-center justify-center ${
                      currentRecord.profilePic ? 'cursor-pointer hover:ring-2 hover:ring-cyan-400' : ''
                    }`}
                    title={currentRecord.profilePic ? 'Tap to enlarge profile photo' : 'No Profile Photo'}
                  >
                    {currentRecord.profilePic ? (
                      <img
                        src={currentRecord.profilePic}
                        alt={currentRecord.stageName}
                        className="w-full h-full object-cover object-top"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="w-10 h-10 text-slate-400" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0 text-center sm:text-left space-y-2">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                      <h2 className="text-xl sm:text-2xl font-black text-white truncate">
                        {currentRecord.stageName}
                      </h2>
                      <CheckCircle className="w-5 h-5 text-cyan-400 shrink-0" />
                    </div>

                    {currentRecord.realName && currentRecord.realName.toLowerCase() !== currentRecord.stageName.toLowerCase() && (
                      <p className="text-xs text-slate-300 font-semibold">
                        Account Name: <span className="text-white">{currentRecord.realName}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-300 tabular-nums">
                      <span className={isObmOfflineMode || !currentRecord.isOnline ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                        {isObmOfflineMode || !currentRecord.isOnline ? 'Offline' : 'Online Live'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{currentRecord.country || 'Philippines'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{currentRecord.age || 22} yrs old</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-300 font-bold">{(currentRecord.tokensReceived ?? 0).toLocaleString()} Tokens</span>
                      <span aria-hidden="true">·</span>
                      <span>{displayViewers.toLocaleString()} Viewers</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(currentRecord.stageName);
                          showToast(`Copied model username: ${currentRecord.stageName}`, 'success');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1a2233] hover:bg-[#232e44] border border-[#2d3852] text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Copy Model Name</span>
                      </button>
                      {currentRecord.profilePic && (
                        <button
                          type="button"
                          onClick={() => setProfilePhotoPreview(currentRecord.profilePic)}
                          className="px-3 py-1.5 rounded-lg bg-[#1a2233] hover:bg-[#232e44] border border-[#2d3852] text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-pink-400" />
                          <span>Enlarge Photo</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Account Information Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                      <span>Model Account Information</span>
                    </h3>
                    <span className="text-xs font-semibold text-emerald-400">
                      {currentRecord.isUpgraded ? 'Verified VIP Account' : (currentRecord.status || 'Active Model')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#181e2c] border border-[#263047] rounded-xl p-3 space-y-1">
                      <span className="text-slate-400 block">Account Username / Stage Name</span>
                      <strong className="text-white font-bold block truncate">@{currentRecord.stageName}</strong>
                    </div>

                    <div className="bg-[#181e2c] border border-[#263047] rounded-xl p-3 space-y-1">
                      <span className="text-slate-400 block">Account Category &amp; Rate</span>
                      <strong className="text-pink-300 font-bold block">
                        {currentRecord.isPrivate
                          ? 'Private Model (₱150 / 15m · ₱500 / 1h)'
                          : 'Free Live Model (Token Gifts · ₱10/Token)'}
                      </strong>
                    </div>

                    <div className="bg-[#181e2c] border border-[#263047] rounded-xl p-3 space-y-1">
                      <span className="text-slate-400 block">Account Status</span>
                      <strong className="text-emerald-300 font-bold block">
                        {currentRecord.status === 'Pending Upgrade' ? 'Active · Standard Model' : 'Active · Verified Model'}
                        {isObmOfflineMode || !currentRecord.isOnline ? ' (Currently Offline)' : ' (Live Online)'}
                      </strong>
                    </div>

                    <div className="bg-[#181e2c] border border-[#263047] rounded-xl p-3 space-y-1">
                      <span className="text-slate-400 block">Age &amp; Country</span>
                      <strong className="text-cyan-300 font-bold block">
                        {currentRecord.age || 22} yrs old · {currentRecord.country || 'Philippines'} ({(currentRecord.countryCode || 'PH').toUpperCase()})
                      </strong>
                    </div>

                    <div className="bg-[#181e2c] border border-[#263047] rounded-xl p-3 space-y-1">
                      <span className="text-slate-400 block">Total Tokens Received</span>
                      <strong className="text-amber-300 font-bold tabular-nums block">
                        {(currentRecord.tokensReceived ?? 0).toLocaleString()} Tokens
                      </strong>
                    </div>

                    <div className="bg-[#181e2c] border border-[#263047] rounded-xl p-3 space-y-1">
                      <span className="text-slate-400 block">Album &amp; Specialties</span>
                      <strong className="text-slate-200 font-semibold block truncate">
                        {(currentRecord.album || []).length} Photos
                        {cleanLanguages.length > 0 ? ` · ${cleanLanguages.join(', ')}` : ''}
                        {cleanTags.length > 0 ? ` · ${cleanTags.slice(0, 4).join(' · ')}` : ''}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Model Photo Album Section */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-white flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-pink-400" />
                      <span>Model Photo Album ({(currentRecord.album || []).length})</span>
                    </h3>
                  </div>

                  {!canViewAlbumPhotos ? (
                    <div className="bg-[#161b28] border border-pink-500/35 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 text-xs text-slate-300">
                        <Lock className="w-4 h-4 text-pink-400 shrink-0" />
                        <span>
                          Private Model account album ({(currentRecord.album || []).length} photos). Mag-register at mag-avail para ma-unlock ang private album at live stream.
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileModalModel(null);
                          if (!maleUser.isRegistered) {
                            setIsUserRegisterModalOpen(true);
                          } else {
                            handleAvailVideoCall(currentRecord);
                          }
                        }}
                        className="px-3.5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold shrink-0 cursor-pointer"
                      >
                        {!maleUser.isRegistered ? 'Register & Avail' : 'Avail VIP'}
                      </button>
                    </div>
                  ) : (currentRecord.album || []).length === 0 ? (
                    <div className="bg-[#161b28] border border-[#263047] rounded-xl p-4 text-xs text-slate-400">
                      Wala pang dagdag na album photos ang model na ito (profile picture lamang ang naka-upload).
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {(currentRecord.album || []).map((photoUrl, idx) => (
                        <button
                          key={`prof_alb_${currentRecord.id}_${idx}`}
                          type="button"
                          onClick={() => setProfilePhotoPreview(photoUrl)}
                          className="aspect-square rounded-xl overflow-hidden border border-[#2d3852] hover:border-pink-400 bg-black cursor-pointer group"
                        >
                          <img
                            src={photoUrl}
                            alt={`${currentRecord.stageName} album ${idx + 1}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            referrerPolicy="no-referrer"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Footer */}
              <div className="border-t border-[#212635] px-4 sm:px-5 py-3.5 bg-[#0f131c] flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex flex-wrap items-center gap-2 flex-1">
                  {loggedInModelId === currentRecord.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileModalModel(null);
                        handleOpenModelDashboard();
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-pink-600 to-rose-600 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                    >
                      <Radio className="w-4 h-4" />
                      <span>Open My Model Studio</span>
                    </button>
                  ) : isObmOfflineMode ? (
                    <button
                      type="button"
                      disabled
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-800 border border-rose-500/40 text-rose-300 text-xs font-black flex items-center gap-1.5 opacity-80"
                    >
                      <Lock className="w-4 h-4" />
                      <span>Model Offline</span>
                    </button>
                  ) : isAdminLoggedIn || isObmFreeUser || loggedInModelId || hasFullFreeWatchAccess ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileModalModel(null);
                        setIsPreviewLockedModalOpen(false);
                        if (matchedStream) {
                          openModelStream(matchedStream, currentRecord);
                        } else {
                          setActiveVideo({
                            id: currentRecord.isExternalApi ? currentRecord.id : `model_stream_${currentRecord.id}`,
                            title: currentRecord.isPrivate
                              ? `🔒 [PRIVATE LIVE] ${currentRecord.stageName} 🔴`
                              : `🔴 [LIVE STREAM] Watch ${currentRecord.stageName} • Send Tokens 🪙`,
                            creator: currentRecord.stageName,
                            views: displayViewers.toLocaleString(),
                            timeAgo: currentRecord.isOnline ? 'Live Now' : 'Offline',
                            duration: currentRecord.isOnline ? 'LIVE' : 'OFFLINE',
                            category: currentRecord.isPrivate ? 'Private Model' : 'Live Model',
                            thumbnail: currentRecord.profilePic || MODEL_ONLINE_PROMO_PIC,
                            avatar: currentRecord.profilePic || MODEL_ONLINE_PROMO_PIC,
                            likes: '1.8K',
                            isVerified: true,
                            isHot: true,
                            isLiveModel: true,
                            isPrivateModel: Boolean(currentRecord.isPrivate),
                            streamUrl: currentRecord.streamUrl,
                            description: `${currentRecord.stageName} live stream room.`,
                          });
                        }
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>Watch Live Stream</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileModalModel(null);
                        setIsPreviewLockedModalOpen(false);
                        if (!maleUser.isRegistered) {
                          setLockedTargetModel(currentRecord);
                          setIsPreviewLockedModalOpen(true);
                        } else {
                          handleAvailVideoCall(currentRecord);
                        }
                      }}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff007f] via-[#ff3399] to-[#00a2ff] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer shadow-lg"
                    >
                      <Video className="w-4 h-4" />
                      <span>{!maleUser.isRegistered ? 'Register & Avail to Watch' : 'Avail Model (₱150 / ₱500)'}</span>
                    </button>
                  )}

                  {maleUser.isRegistered && (
                    <button
                      type="button"
                      onClick={() => {
                        const sent = handleSendTokens(1, currentRecord.stageName);
                        if (sent) {
                          showToast(`Sent 1 Token 🪙 to ${currentRecord.stageName}!`, 'success');
                        }
                      }}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Gift className="w-4 h-4" />
                      <span>Gift 1 Token</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfilePhotoPreview(null);
                    setProfileModalModel(null);
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#1b2230] hover:bg-[#252f44] text-slate-200 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>

            {/* Enlarged Photo Lightbox */}
            {profilePhotoPreview && (
              <div
                className="fixed inset-0 z-[90] bg-black/90 flex items-center justify-center p-4"
                onClick={() => setProfilePhotoPreview(null)}
              >
                <button
                  type="button"
                  onClick={() => setProfilePhotoPreview(null)}
                  className="absolute top-4 right-4 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                  aria-label="Close Photo Preview"
                >
                  <X className="w-5 h-5" />
                </button>
                <img
                  src={profilePhotoPreview}
                  alt={currentRecord.stageName}
                  className="max-w-full max-h-[88dvh] rounded-2xl object-contain shadow-2xl border border-white/15"
                  referrerPolicy="no-referrer"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>
            )}
          </div>
        );
      })()}

      {/* REGISTER & AVAIL REQUIRED MODAL FOR NON-OBM VIEWERS */}
      {isPreviewLockedModalOpen && !hasFullFreeWatchAccess && !loggedInModelId && !isAdminLoggedIn && (
        <div className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border-2 border-pink-500/50 rounded-2xl w-full max-w-md max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between gap-2 border-b border-[#212635] px-4 sm:px-5 py-3.5 bg-[#0f131c] shrink-0">
              <button
                type="button"
                onClick={() => setIsPreviewLockedModalOpen(false)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-bold shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
                <span>Back</span>
              </button>
              <span className="text-xs font-black text-amber-300 flex items-center gap-1.5 truncate">
                <Lock className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                <span className="truncate">Register &amp; Avail Required</span>
              </span>
              <button
                type="button"
                onClick={() => setIsPreviewLockedModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] cursor-pointer shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 text-center overflow-y-auto">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-pink-600 via-rose-600 to-amber-500 mx-auto flex items-center justify-center shadow-xl shadow-pink-600/30">
                <Lock className="w-8 h-8 text-white" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-black text-white">
                  {!maleUser.isRegistered
                    ? 'Mag-Register at Mag-Avail Muna'
                    : 'Mag-Avail Muna Bago Makanood ng Live'}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {!maleUser.isRegistered
                    ? 'Kita ang lahat ng picture ng mga model, pero kailangan muna mag-register ng User account at mag-avail sa model (₱150 / ₱500) bago makapanood ng live stream.'
                    : 'Naka-register na ang iyong account — mag-avail muna sa model (₱150 / ₱500) para ma-unlock at makapanood ng 1-Day Free Live!'}
                </p>
              </div>

              {lockedTargetModel && (
                <div className="flex items-center gap-3 bg-[#181f2e] border border-[#2a344b] rounded-xl p-3 text-left">
                  {lockedTargetModel.profilePic ? (
                    <img
                      src={lockedTargetModel.profilePic}
                      alt={lockedTargetModel.stageName}
                      className="w-11 h-11 rounded-full object-cover border border-pink-500/50 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-pink-600/20 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5 text-pink-400" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-black text-white truncate">{lockedTargetModel.stageName}</p>
                    <p className="text-[11px] text-slate-400">Mag-register at mag-avail para ma-unlock</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfilePhotoPreview(null);
                      setProfileModalModel(lockedTargetModel);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#202a40] hover:bg-[#2b3855] border border-cyan-500/40 text-cyan-300 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Profile</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 text-left">
                <div className="bg-[#181d2a] border border-pink-500/30 rounded-xl p-3">
                  <span className="text-[11px] font-bold text-slate-300 block">15 Minutes Call</span>
                  <span className="text-base font-black text-pink-400">₱150</span>
                </div>
                <div className="bg-[#181d2a] border border-cyan-500/30 rounded-xl p-3">
                  <span className="text-[11px] font-bold text-slate-300 block">Private Solo 1 Hour</span>
                  <span className="text-base font-black text-cyan-400">₱500</span>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                {!maleUser.isRegistered ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPreviewLockedModalOpen(false);
                        setIsUserRegisterModalOpen(true);
                      }}
                      className="w-full min-h-[46px] bg-gradient-to-r from-[#ff007f] via-[#ff3399] to-[#00a2ff] hover:opacity-95 text-white font-black py-3 rounded-xl text-xs sm:text-sm shadow-xl shadow-pink-600/30 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>1. Mag-Register Muna (User)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPreviewLockedModalOpen(false);
                        setLoginRole('user');
                        setIsLoginModalOpen(true);
                      }}
                      className="w-full min-h-[42px] bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-emerald-300 font-bold py-2.5 rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <span>May Account na? Log In Here</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const target = lockedTargetModel || undefined;
                      setIsPreviewLockedModalOpen(false);
                      handleAvailVideoCall(target);
                    }}
                    className="w-full min-h-[46px] bg-gradient-to-r from-[#ff007f] via-[#ff3399] to-[#00a2ff] hover:opacity-95 text-white font-black py-3 rounded-xl text-xs sm:text-sm shadow-xl shadow-pink-600/30 cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Unlock className="w-4 h-4" />
                    <span>Avail sa Model (1-Day Free Live)</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsPreviewLockedModalOpen(false)}
                  className="w-full min-h-[42px] bg-[#1b2230] hover:bg-[#252f44] text-slate-200 font-bold py-2.5 rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Back</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE APP DOWNLOAD MODAL */}
      {isAppModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-[#273046] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => setIsAppModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button"
                onClick={() => setIsAppModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-16 h-16 bg-gradient-to-tr from-pink-500 to-cyan-400 rounded-2xl mx-auto flex items-center justify-center shadow-xl shadow-pink-500/30">
                  <Smartphone className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-black text-white">CHIKAS.PH Mobile App &amp; APK</h2>
                <p className="text-xs text-slate-300">Download Chikas app and install on your mobile device instantly.</p>
              </div>

              <div className="space-y-3">
                {uploadedAppFile ? (
                  <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/50 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="p-2.5 bg-emerald-500/20 rounded-lg text-emerald-400 shrink-0">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-white text-xs sm:text-sm truncate">{uploadedAppFile.name}</h4>
                          <p className="text-[10px] text-emerald-300">{uploadedAppFile.size} • Uploaded {uploadedAppFile.uploadedAt}</p>
                        </div>
                      </div>
                      <a
                        href={uploadedAppFile.url}
                        download="chikasph.apk"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 via-rose-500 to-cyan-500 hover:opacity-95 text-white text-xs font-black shrink-0 shadow-lg shadow-pink-600/30 border border-pink-400/40 flex items-center gap-2 cursor-pointer"
                      >
                        <DownloadCloud className="w-4 h-4 text-white" />
                        <span>Download &amp; Install</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#182032] border border-[#2c3752] text-center space-y-2">
                    <AlertCircle className="w-7 h-7 text-amber-400 mx-auto" />
                    <h4 className="text-xs font-bold text-white">No custom app file uploaded yet</h4>
                    <p className="text-[11px] text-slate-400">Admin can upload your .apk or .app file below so users can instantly download and install CHIKAS app.</p>
                  </div>
                )}

                {isAdminLoggedIn && !isAdminBlockedUser && (
                  <div className="pt-2 border-t border-[#222b40] space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[11px] font-bold text-amber-300 block">
                        Admin App File Uploader (Walang Limit / Unlimited MB):
                      </label>
                      <span className="text-[10px] font-black bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
                        Chunked Streaming
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept=".apk,.ipa,.app,.zip,.dmg,.exe"
                        disabled={isUploadingAppFile}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            void uploadAppFileWithChunks(file);
                            e.target.value = '';
                          }
                        }}
                        className="w-full text-xs text-slate-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-pink-600 file:text-white hover:file:bg-pink-500 file:cursor-pointer bg-[#182032] border border-[#2c3752] rounded-xl cursor-pointer p-1"
                      />
                    </div>
                    {uploadAppFileProgress && (
                      <div className="space-y-1.5 p-2.5 rounded-xl bg-[#0e131d] border border-amber-500/40">
                        <div className="flex justify-between items-center text-[11px] font-bold">
                          <span className="text-amber-300 truncate">{uploadAppFileProgress.statusText}</span>
                          <span className="text-white font-mono shrink-0 ml-2">{uploadAppFileProgress.percent}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-pink-500 rounded-full transition-all duration-300"
                            style={{ width: `${uploadAppFileProgress.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-2 space-y-2">
                  <a 
                    href="https://raw.githubusercontent.com/binago/Chikass.ph/bc7f05f240ea0ad328a842e5ac67603e3609bc49/chikasph-v1.0.0-1%20(1).apk"
                    download="chikasph.apk"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#192132] hover:bg-[#222c42] border border-pink-500/40 transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 bg-pink-500/20 rounded-lg text-pink-400 group-hover:scale-110 transition-transform shrink-0">
                        <DownloadCloud className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-xs sm:text-sm truncate">Download CHIKAS APK (chikasph.apk)</h4>
                        <p className="text-[10px] text-cyan-300">Official Direct APK Download • GitHub Verified</p>
                      </div>
                    </div>
                    <span className="text-[11px] bg-gradient-to-r from-pink-600 via-rose-500 to-cyan-500 text-white px-3 py-1.5 rounded-lg font-black shrink-0 shadow">Download &amp; Install</span>
                  </a>

                  <a 
                    href="#"
                    onClick={(e) => { e.preventDefault(); showToast('PWA Web App shortcut installed successfully!', 'success'); }}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#192132] hover:bg-[#222c42] border border-[#2a3650] transition-all group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 bg-cyan-500/20 rounded-lg text-cyan-400 group-hover:scale-110 transition-transform shrink-0">
                        <Globe className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-xs sm:text-sm truncate">Install PWA (iOS / PC / Mac)</h4>
                        <p className="text-[10px] text-slate-400">Add directly to home screen / desktop</p>
                      </div>
                    </div>
                    <span className="text-[11px] bg-cyan-600 text-white px-2.5 py-1 rounded-lg font-bold shrink-0">Install</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD STUDIO MODAL (Strictly Models Only) */}
      {isUploadModalOpen && loggedInModelId && !maleUser.isRegistered && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-[#273046] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <Upload className="w-5 h-5 text-pink-500" />
                <span>Creator Upload Studio</span>
              </h2>
              <p className="text-xs text-slate-400">Upload your video or mobile app to CHIKAS.PH community hub.</p>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); showToast('Video successfully uploaded to moderation queue!', 'success'); setIsUploadModalOpen(false); }} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Video Title</label>
                <input 
                  type="text" 
                  required
                  placeholder="e.g. My Amazing Vlog in Manila 2026"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-500"
                />
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white font-bold py-3 rounded-xl text-xs shadow-lg shadow-pink-600/30 transition-all"
              >
                Publish Video Now
              </button>
            </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
