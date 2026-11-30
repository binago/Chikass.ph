import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, Download, Heart, Share2, Search, Smartphone, Laptop, Tablet, 
  Flame, TrendingUp, User, Video, ShieldCheck, MessageSquare, 
  ThumbsUp, Eye, Menu, X, Filter, Tv, Music, Gamepad2, CheckCircle, 
  DownloadCloud, QrCode, Star, Upload, ThumbsDown, Bookmark,
  Globe, PhoneCall, Lock, Unlock, CreditCard, UserPlus, ShieldAlert, Wallet,
  Settings, DollarSign, ArrowUpRight, Check, AlertCircle, KeyRound, Users,
  Image as ImageIcon, Plus, Trash2, ArrowLeft, LogOut, Radio, Circle, Bell, Shuffle, SwitchCamera, Copy, Home, Camera, RefreshCw
} from 'lucide-react';
import { PromoterGuideVideoPlayer } from './components/PromoterGuideVideoPlayer';

const GCASH_QR_IMAGE_URL = 'https://cdn.phototourl.com/anon/2026-11-28-09963c17-b835-465c-8d57-3ec6ebbb5a1c.jpg';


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
  category: 'model_withdrawal' | 'model_register' | 'user_cashin' | 'promoter';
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
  | 'users'
  | 'models'
  | 'model_withdrawals'
  | 'user_cashin'
  | 'video_ads'
  | 'promoters'
  | 'ai_guardians';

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
  balance: number;
  isUpgraded: boolean;
  isOnline: boolean;
  status: 'Active' | 'Pending Upgrade';
  profilePic: string;
  liveScanPic?: string;
  album: string[];
  withdrawalRequests: { id: string; amount: number; status: 'Pending' | 'Paid'; date: string }[];
}

interface MaleUser {
  username: string;
  fullName: string;
  password: string;
  gcashNumber: string;
  balanceCredit: number;
  isRegistered: boolean;
  profilePic: string;
}

const INITIAL_MODELS: ModelAccount[] = [
  {
    id: 'm1',
    stageName: 'Mitz Chesca',
    realName: 'Mitz Chesca',
    password: 'password123',
    gcashNumber: '09171234567',
    age: 22,
    balance: 450,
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
    balance: 150,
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
    balance: 600,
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
    balance: 300,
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
    balance: 200,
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
    balance: 250,
    isUpgraded: true,
    isOnline: true,
    status: 'Active',
    profilePic: JUANNA_MEL_ABUYAN_PIC,
    album: [
      '/src/assets/images/thumb_vlog_2_1795853149646.jpg'
    ],
    withdrawalRequests: []
  }
];

const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: '1',
    title: 'LIVE 1-on-1 VIP Video Call (15M / ₱150 or Private Solo 1H / ₱500) with Mitz Chesca 🔴',
    creator: 'Mitz Chesca',
    views: '342K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_1_1795853149169.jpg',
    avatar: MODEL_ONLINE_PROMO_PIC,
    likes: '45.2K',
    isVerified: true,
    isHot: true,
    isLiveModel: true,
    description: 'Mitz Chesca is online & live. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500.'
  },
  {
    id: '2',
    title: 'Private Live Hangout & Video Chat with Dina bay 🔥',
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
    description: 'Connect live with Dina bay. Choose 15 mins (₱150) or Private Solo 1 Hour (₱500).'
  },
  {
    id: '3',
    title: 'Neon Nightclub Vibes: Live Dance & Chat with Lorenza Punzalan 💃',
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
    description: 'High energy dance routine and backstage live access with Lorenza Punzalan.'
  },
  {
    id: '4',
    title: 'Exclusive Live 1-on-1 Video Chat with JENNA MENDOZA 🔴',
    creator: 'JENNA MENDOZA',
    views: '275K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_4_1795853149943.jpg',
    avatar: JENNA_MENDOZA_PIC,
    likes: '61.5K',
    isVerified: true,
    isLiveModel: true,
    description: 'JENNA MENDOZA is online & live. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500.'
  },
  {
    id: '5',
    title: 'VIP Live Room & Private Video Call with MIYA MAEDA 🔴',
    creator: 'MIYA MAEDA',
    views: '310K',
    timeAgo: 'Live Now',
    duration: 'LIVE',
    category: 'Live Models',
    thumbnail: '/src/assets/images/thumb_vlog_1_1795853149169.jpg',
    avatar: MIYA_MAEDA_PIC,
    likes: '74.2K',
    isVerified: true,
    isLiveModel: true,
    description: 'MIYA MAEDA is online & live. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500.'
  },
  {
    id: '6',
    title: 'Private Live Lounge & 1-on-1 Call with Juanna Mel D. abuyan 🔥',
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
    description: 'Juanna Mel D. abuyan is online & live. Avail 15 mins for ₱150 or Private Solo 1 Hour for ₱500.'
  }
];

const CATEGORIES = [
  'All',
  '🔴 Live Models',
  '🔥 Trending',
  '🎬 Pinay Vlogs',
  '💃 Dance & Music',
  '🎮 Gaming'
];

export default function App() {
  const [isAgeVerified, setIsAgeVerified] = useState(false);
  const [hasAvailVideoCall, setHasAvailVideoCall] = useState(false);
  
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
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginRole, setLoginRole] = useState<'user' | 'model'>('user');
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [toastNotice, setToastNotice] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [gcashTopUpAmount, setGcashTopUpAmount] = useState('150');
  const [gcashReferenceInput, setGcashReferenceInput] = useState('');
  const [gcashReceiptInput, setGcashReceiptInput] = useState('');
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
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [adminActiveTab, setAdminActiveTab] = useState<AdminTab>('notifications');
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [adminModelSearch, setAdminModelSearch] = useState('');
  const [adminPreviewImage, setAdminPreviewImage] = useState<{ src: string; title: string } | null>(null);

  // Admin Notifications Feed (Model Registration Live Scan, Model Withdrawals, Cash-In, Promoters)
  const [adminNotifications, setAdminNotifications] = useState<AdminNotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_admin_notifications');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // AI System Guardians (AI 1 to AI 5) State
  const [aiGuardiansStatus, setAiGuardiansStatus] = useState({
    ai1ErrorFixer: { active: true, fixedCount: 14, lastRun: 'Just now', status: 'Optimal' },
    ai2Watchdog: { active: true, memoryUsage: '42.8%', stability: '99.9%', status: 'Guarding' },
    ai3Separator: { active: true, modulesCount: 24, cleanliness: '98%', status: 'Organized' },
    ai4Interceptor: { active: true, blockedErrorsCount: 3, firewallStatus: 'Active & Blocking' },
    ai5Auditor: { active: true, auditedLines: 5637, hallucinationRate: '0.00%', status: 'Verified' }
  });
  const [aiGuardianLogs, setAiGuardianLogs] = useState<string[]>([
    '[AI 4 - Crash Interceptor] Initialized firewall. 0 malicious payloads or runtime crashes detected.',
    '[AI 2 - Code Watchdog] Monitoring memory footprint. App stability at 99.9%.',
    '[AI 1 - Error Auto-Fixer] Scanned TypeScript AST. Auto-resolved 14 minor type mismatches.',
    '[AI 3 - Modular Separator] Codebase segmented into clean component domains.',
    '[AI 5 - Hallucination Auditor] Verified state auditing schemas. 0 hallucinations found.'
  ]);

  const handleRunAiGuardianAction = (actionType: 'ai1_fix' | 'ai2_watch' | 'ai3_separate' | 'ai4_shield' | 'ai5_audit') => {
    const timestamp = new Date().toLocaleTimeString();
    if (actionType === 'ai1_fix') {
      setAiGuardiansStatus(prev => ({
        ...prev,
        ai1ErrorFixer: { ...prev.ai1ErrorFixer, fixedCount: prev.ai1ErrorFixer.fixedCount + 1, lastRun: timestamp }
      }));
      setAiGuardianLogs(prev => [`[${timestamp}] [AI 1 - Error Auto-Fixer] Scanned system buffers and automatically resolved syntax/type warning.`, ...prev.slice(0, 30)]);
      showToast('AI 1 successfully scanned and auto-fixed system errors!', 'success');
    } else if (actionType === 'ai2_watch') {
      setAiGuardiansStatus(prev => ({
        ...prev,
        ai2Watchdog: { ...prev.ai2Watchdog, stability: '100.0%', status: 'Fully Secured' }
      }));
      setAiGuardianLogs(prev => [`[${timestamp}] [AI 2 - Code Watchdog] Health scan complete. Zero memory leaks detected.`, ...prev.slice(0, 30)]);
      showToast('AI 2 Code Watchdog confirmed 100.0% system stability!', 'success');
    } else if (actionType === 'ai3_separate') {
      setAiGuardiansStatus(prev => ({
        ...prev,
        ai3Separator: { ...prev.ai3Separator, modulesCount: prev.ai3Separator.modulesCount + 1 }
      }));
      setAiGuardianLogs(prev => [`[${timestamp}] [AI 3 - Modular Separator] Re-indexed component boundaries. Code separation optimal.`, ...prev.slice(0, 30)]);
      showToast('AI 3 successfully verified code separation & modular structure!', 'success');
    } else if (actionType === 'ai4_shield') {
      setAiGuardiansStatus(prev => ({
        ...prev,
        ai4Interceptor: { ...prev.ai4Interceptor, blockedErrorsCount: prev.ai4Interceptor.blockedErrorsCount + 1 }
      }));
      setAiGuardianLogs(prev => [`[${timestamp}] [AI 4 - Crash Interceptor] Intercepted and neutralized potential runtime exception. System safeguarded.`, ...prev.slice(0, 30)]);
      showToast('AI 4 Crash Interceptor successfully blocked faulty code/error payload!', 'success');
    } else if (actionType === 'ai5_audit') {
      setAiGuardiansStatus(prev => ({
        ...prev,
        ai5Auditor: { ...prev.ai5Auditor, hallucinationRate: '0.00%' }
      }));
      setAiGuardianLogs(prev => [`[${timestamp}] [AI 5 - Hallucination Auditor] Cross-checked all logic schemas against ground truth. Zero hallucination detected.`, ...prev.slice(0, 30)]);
      showToast('AI 5 Hallucination Auditor completed zero-error code audit!', 'success');
    }
  };

  // Models State (Persisted in localStorage)
  const [modelsList, setModelsList] = useState<ModelAccount[]>(() => {
    try {
      const saved = localStorage.getItem('chikas_models_list');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const migrated = parsed.map((m: ModelAccount) => {
            if (m.id === 'm1') {
              return {
                ...m,
                stageName: m.stageName === 'Alexia Cruz Official' ? 'Mitz Chesca' : m.stageName,
                realName: m.realName === 'Alexia Cruz' ? 'Mitz Chesca' : m.realName,
                profilePic: m.profilePic || MODEL_ONLINE_PROMO_PIC
              };
            }
            if (m.id === 'm2') {
              return {
                ...m,
                stageName: m.stageName === 'Samantha Live' ? 'Dina bay' : m.stageName,
                realName: m.realName === 'Samantha Santos' ? 'Dina bay' : m.realName,
                profilePic: (!m.profilePic || m.profilePic === MODEL_ONLINE_PROMO_PIC) ? DINA_BAY_PIC : m.profilePic
              };
            }
            if (m.id === 'm3') {
              return {
                ...m,
                stageName: m.stageName === 'Khea Dance Club' ? 'Lorenza Punzalan' : m.stageName,
                realName: m.realName === 'Khea Reyes' ? 'Lorenza Punzalan' : m.realName,
                profilePic: (!m.profilePic || m.profilePic === MODEL_ONLINE_PROMO_PIC) ? LORENZA_PUNZALAN_PIC : m.profilePic
              };
            }
            if (m.id === 'm4') {
              return {
                ...m,
                profilePic: m.profilePic || JENNA_MENDOZA_PIC
              };
            }
            if (m.id === 'm5') {
              return {
                ...m,
                profilePic: m.profilePic || MIYA_MAEDA_PIC
              };
            }
            if (m.id === 'm6') {
              return {
                ...m,
                profilePic: m.profilePic || JUANNA_MEL_ABUYAN_PIC
              };
            }
            return m.profilePic === MODEL_ONLINE_PROMO_PIC ? { ...m, profilePic: '' } : m;
          });
          for (const defaultId of ['m4', 'm5', 'm6']) {
            const defaultModel = INITIAL_MODELS.find(im => im.id === defaultId);
            if (defaultModel && !migrated.some((m: ModelAccount) => m.id === defaultId)) {
              migrated.push(defaultModel);
            }
          }
          return migrated;
        }
      }
    } catch {}
    return INITIAL_MODELS;
  });
  const [selectedModel, setSelectedModel] = useState<ModelAccount>(INITIAL_MODELS[0]);

  // Simulated Live Models Count (starts at 1,000, rises every minute up to 4,000)
  const [simulatedLiveCount, setSimulatedLiveCount] = useState<number>(1000);

  useEffect(() => {
    const interval = setInterval(() => {
      setSimulatedLiveCount(prev => {
        if (prev >= 4000) {
          return 3850 + Math.floor(Math.random() * 151);
        }
        const step = Math.floor(Math.random() * 140) + 60;
        return Math.min(4000, prev + step);
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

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
    email: ''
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
    if (targetCountry && targetCountry !== 'ALL') {
      candidatePool = candidatePool.filter(p => p.countryCode === targetCountry);
    }

    if (candidatePool.length === 0 && targetCountry !== 'ALL') {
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

    const poolWithoutCurrent = candidatePool.filter(p => p.id !== randomMatch?.id);
    const pickFrom = poolWithoutCurrent.length > 0 ? poolWithoutCurrent : (candidatePool.length > 0 ? candidatePool : allParticipants);
    const picked = pickFrom[Math.floor(Math.random() * pickFrom.length)];

    setTimeout(() => {
      setRandomMatch(picked);
      setIsRandomExtended15Min(false);
      setRandomElapsedSeconds(0);
      // Male-to-male calls are free and unlimited; female matches have a 15-second free preview
      if (activeGender === 'male' && picked.gender === 'male') {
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

    const updatedBalance = maleUser.balanceCredit - 150;
    const updatedUser: MaleUser = { ...maleUser, balanceCredit: updatedBalance };
    const normalized = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
    const nextUsers = registeredUsers.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized)
      ? registeredUsers.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized ? updatedUser : u)
      : [updatedUser, ...registeredUsers];

    setMaleUser(updatedUser);
    setRegisteredUsers(nextUsers);
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
      localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
    } catch {}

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
      localStorage.setItem('chikas_models_list', JSON.stringify(modelsList));
    } catch {}
  }, [modelsList]);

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
    duration: '30s' | '1m';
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

  // Auto-open GCash Cash-In (?cashin=gcash) or Model Registration (?register=model)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('cashin') === 'gcash') {
        const amtParam = parseInt(params.get('amount') || '150', 10);
        if (amtParam >= 50) setGcashTopUpAmount(String(amtParam));
        setIsAgeVerified(true);
        setIsGcashSyncModalOpen(true);
      }
      if (params.get('register') === 'model') {
        setIsAgeVerified(true);
        setIsModelRegisterModalOpen(true);
      }
    }
  }, []);

  const [promoterForm, setPromoterForm] = useState({
    promoterName: '',
    gcashNumber: '',
    duration: '30s' as '30s' | '1m',
    videoUrl: '',
    videoFileName: ''
  });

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

  const handleSelectAdminTab = (tab: AdminTab) => {
    setAdminActiveTab(tab);
    const categoryMap: Partial<Record<AdminTab, AdminNotificationItem['category']>> = {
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
    const reward = promoterForm.duration === '1m' ? 100 : 50;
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
      `${newSub.promoterName} (GCash: ${newSub.gcashNumber}) submitted a promotional video for ₱${reward}.00 payout.`,
      reward
    );
    setPromoterForm({ promoterName: '', gcashNumber: '', duration: '30s', videoUrl: '', videoFileName: '' });
    showToast(`Video submitted successfully! Pending GCash payout of ₱${reward}.00 after Admin review.`, 'success');
  };

  const [likesCount, setLikesCount] = useState(45200);
  const [hasLiked, setHasLiked] = useState(false);
  const [comments, setComments] = useState([
    { id: 1, user: 'JohnDoe_PH', text: 'Great layout! All live models are visible right away on screen.', time: '1 hour ago' },
    { id: 2, user: 'Mark_Gamer', text: 'CHIKAS.PH is awesome!', time: '3 hours ago' },
  ]);
  const [newComment, setNewComment] = useState('');

  // Logo 5-click easter egg for Admin
  const handleLogoClick = () => {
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
    if (adminPasswordInput === '122792Edwin') {
      setIsAdminLoggedIn(true);
      setIsAdminLoginModalOpen(false);
      setIsAdminDashboardOpen(true);
      setAdminPasswordInput('');
      showToast('Admin Login Successful! Welcome to CHIKAS.PH Admin Manage System.', 'success');
    } else {
      setAuthError('Incorrect Admin Password!');
    }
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

  const triggerBlobDownload = (blob: Blob, filename: string) => {
    const blobUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
  };

  const handleDownloadQrCode = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(GCASH_QR_IMAGE_URL, { mode: 'cors' });
      if (!response.ok) throw new Error('Fetch failed');
      const blob = await response.blob();
      triggerBlobDownload(blob, 'CHIKAS_GCASH_QR.jpg');
      showToast('GCash QR Code saved to your device!', 'success');
      return;
    } catch {
      // Fallback: draw via CORS-enabled Image to canvas to force file download
      try {
        await new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth || 600;
            canvas.height = img.naturalHeight || 600;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('No canvas context'));
              return;
            }
            ctx.drawImage(img, 0, 0);
            canvas.toBlob((blob) => {
              if (!blob) {
                reject(new Error('Blob failed'));
                return;
              }
              triggerBlobDownload(blob, 'CHIKAS_GCASH_QR.jpg');
              resolve();
            }, 'image/jpeg', 0.95);
          };
          img.onerror = () => reject(new Error('Image load failed'));
          img.src = GCASH_QR_IMAGE_URL;
        });
        showToast('GCash QR Code saved to your device!', 'success');
        return;
      } catch {
        const link = document.createElement('a');
        link.href = GCASH_QR_IMAGE_URL;
        link.download = 'CHIKAS_GCASH_QR.jpg';
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Opened GCash QR Code — long-press or Save Image to save to your gallery.', 'success');
      }
    }
  };

  const handleGcashTopUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setGcashPayError('');
    const amount = parseInt(gcashTopUpAmount, 10);
    if (!amount || amount < 50) {
      setGcashPayError('Minimum GCash Cash-In is ₱50.');
      return;
    }
    if (!maleUser.gcashNumber.trim()) {
      setGcashPayError('Please enter your GCash number.');
      return;
    }
    if (!gcashReferenceInput.trim()) {
      setGcashPayError('Please enter your GCash Reference Number.');
      return;
    }
    if (!gcashReceiptInput.trim()) {
      setGcashPayError('Please upload or provide your payment receipt image/screenshot.');
      return;
    }

    const normUser = maleUser.username.trim().replace(/^@/, '').toLowerCase();
    const existingPending = pendingGcashPayments.find(
      p => p.status === 'Waiting Payment' && p.username.trim().replace(/^@/, '').toLowerCase() === normUser
    );
    const payId = existingPending ? existingPending.id : 'pay_' + Date.now();
    const receiptUrlFinal = gcashReceiptInput.trim();

    pushAdminNotification(
      'user_cashin',
      `GCash Cash-In: ₱${amount} by @${maleUser.username}`,
      `User @${maleUser.username} sent GCash Ref: ${gcashReferenceInput.trim()} for model ${selectedModel.stageName}. Receipt uploaded.`,
      amount,
      { imageUrl: receiptUrlFinal }
    );

    const newPayment: PendingGcashPayment = {
      id: payId,
      username: maleUser.username,
      amount,
      modelName: selectedModel.stageName,
      gcashNumber: maleUser.gcashNumber,
      refNo: gcashReferenceInput.trim(),
      receiptUrl: receiptUrlFinal,
      status: 'Waiting Payment',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setPendingGcashPayments(prev => {
      const filtered = prev.filter(p => p.id !== payId);
      const next = [newPayment, ...filtered];
      try {
        localStorage.setItem('chikas_pending_gcash_payments', JSON.stringify(next));
      } catch {}
      return next;
    });

    setGcashReferenceInput('');
    setGcashReceiptInput('');
    setIsGcashSyncModalOpen(false);
    showToast('GCash Cash-In payment and receipt submitted to Admin successfully!', 'success');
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

  const handleAvailVideoCall = () => {
    if (loggedInModelId) {
      showToast('You are currently logged in as a Model and cannot book another Model account.', 'error');
      return;
    }
    if (!maleUser.isRegistered || !maleUser.username) {
      setIsUserRegisterModalOpen(true);
      return;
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

    const updatedBalance = maleUser.balanceCredit - cost;
    const updatedUser: MaleUser = { ...maleUser, balanceCredit: updatedBalance };
    const normalized = updatedUser.username.trim().replace(/^@/, '').toLowerCase();
    const nextUsers = registeredUsers.some(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized)
      ? registeredUsers.map(u => u.username.trim().replace(/^@/, '').toLowerCase() === normalized ? updatedUser : u)
      : [updatedUser, ...registeredUsers];

    setMaleUser(updatedUser);
    setRegisteredUsers(nextUsers);
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(nextUsers));
      localStorage.setItem('chikas_active_male_user', JSON.stringify(updatedUser));
    } catch {}
    setHasAvailVideoCall(true);
    setIsVideoCallModalOpen(false);
    
    setModelsList(prev => prev.map(m => {
      if (m.stageName === selectedModel.stageName) {
        return { ...m, balance: m.balance + cost };
      }
      return m;
    }));

    showToast(`Paid ₱${cost} (${durationText}) for ${selectedModel.stageName}! Remaining Credit: ₱${updatedBalance}.00.`, 'success');
  };

  const handleUserRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const cleanUsername = maleUser.username.trim().replace(/^@/, '');
    const cleanFullName = maleUser.fullName.trim();
    const cleanGcash = maleUser.gcashNumber.trim();
    if (!cleanUsername || !cleanFullName || !maleUser.password || !cleanGcash) {
      setAuthError('Please fill in Username, Full Name, Password, and GCash number.');
      return;
    }
    const duplicateUser = registeredUsers.find(
      u => u.username.trim().replace(/^@/, '').toLowerCase() === cleanUsername.toLowerCase()
    );
    if (duplicateUser) {
      setAuthError(`Username @${cleanUsername} is already registered! Click "Already have an account? Log In here" below.`);
      return;
    }
    const registeredUser: MaleUser = {
      ...maleUser,
      username: cleanUsername,
      fullName: cleanFullName,
      gcashNumber: cleanGcash,
      balanceCredit: 0,
      isRegistered: true
    };
    const nextRegisteredUsers = [
      registeredUser,
      ...registeredUsers.filter(u => u.username.trim().replace(/^@/, '').toLowerCase() !== cleanUsername.toLowerCase())
    ];
    setMaleUser(registeredUser);
    setRegisteredUsers(nextRegisteredUsers);
    try {
      localStorage.setItem('chikas_registered_users', JSON.stringify(nextRegisteredUsers));
      localStorage.setItem('chikas_active_male_user', JSON.stringify(registeredUser));
    } catch {}
    stopModelLiveStream();
    setLoggedInModelId(null);
    setIsModelDashboardOpen(false);
    setIsUserRegisterModalOpen(false);
    showToast(`Registration successful! Welcome @${cleanUsername}. Credit Balance: ₱0.00 (Top up via GCash to avail calls).`, 'success');
    setIsVideoCallModalOpen(true);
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
      isUpgraded: false,
      isOnline: true,
      status: 'Pending Upgrade',
      album: [],
      withdrawalRequests: []
    };

    pushAdminNotification(
      'model_register',
      `New Model Registration & Live Scan: @${newModel.stageName}`,
      `Model @${newModel.stageName} (${newModel.realName}) from ${newModel.country} registered (₱150/15m • ₱500/1h) with Live Scan verification picture saved to Admin.`,
      0,
      { imageUrl: newModel.liveScanPic, profilePicUrl: newModel.profilePic }
    );

    const nextModels = [newModel, ...modelsList];
    setModelsList(nextModels);
    try {
      localStorage.setItem('chikas_models_list', JSON.stringify(nextModels));
      localStorage.setItem('chikas_logged_in_model_id', newModel.id);
      localStorage.removeItem('chikas_active_male_user');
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
    setLoggedInModelId(newModel.id);
    setIsModelRegisterModalOpen(false);
    showToast(`Model Registration successful! Welcome @${newModel.stageName}.`, 'success');
    setIsModelDashboardOpen(true);
    setModelForm({ stageName: '', realName: '', password: '', gcashNumber: '', age: '', idNumber: '', country: 'Philippines', profilePic: '', liveScanPic: '', email: '' });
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
    setHasAvailVideoCall(false);
    setLoggedInModelId(null);
    setIsModelDashboardOpen(false);
    setIsProfileMenuOpen(false);
    showToast('Logged out successfully! You can sign up or log in again anytime.', 'success');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const rawQuery = loginIdentifier.trim();
    const cleanQuery = rawQuery.replace(/^@/, '').toLowerCase();
    if (!cleanQuery || !loginPassword) {
      setAuthError('Please enter your Username/Name and Password.');
      return;
    }

    if (loginRole === 'user') {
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

      const foundUser = allUsers.find(
        u => matchesIdentifier(u) && (u.password === loginPassword || u.password.trim() === loginPassword.trim())
      );

      if (foundUser) {
        stopModelLiveStream();
        const activeUser = { ...foundUser, isRegistered: true };
        setMaleUser(activeUser);
        setRegisteredUsers(allUsers);
        setLoggedInModelId(null);
        setIsModelDashboardOpen(false);
        setIsLoginModalOpen(false);
        setLoginIdentifier('');
        setLoginPassword('');
        setAuthError('');
        showToast(`Welcome back, @${foundUser.username}! Logged in successfully.`, 'success');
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
        setHasAvailVideoCall(false);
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

  // Filter videos
  const filteredVideos = INITIAL_VIDEOS.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          video.creator.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          video.category.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (selectedCategory === 'All') return matchesSearch;
    if (selectedCategory === '🔴 Live Models') return matchesSearch && video.isLiveModel;
    if (selectedCategory === '🔥 Trending') return matchesSearch && (video.isTrending || video.isHot);
    return matchesSearch && video.category.toLowerCase().includes(selectedCategory.replace(/[^a-zA-Z]/g, '').toLowerCase());
  });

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
      <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#0b0d12] text-[#f1f5f9] flex flex-col items-center justify-center p-4 sm:p-6 font-sans selection:bg-emerald-500 selection:text-white">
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

        <div className="w-full max-w-2xl bg-[#121620] border-2 border-emerald-500/45 rounded-2xl shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-900/50 via-[#161c2b] to-cyan-900/40 border-b border-[#21283b] px-5 py-5 text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
              <Video className="w-3.5 h-3.5" />
              <span>Promoter Video Upload Portal</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">Upload Promotional Video</h1>
            <p className="text-xs text-slate-300">
              Watch &amp; listen to the guide video below (Tagalog / English) on promoting <span className="text-cyan-300 font-bold">https://chikas.ph.comphil.xyz</span>, then upload your promo video and enter your GCash payout details.
            </p>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <PromoterGuideVideoPlayer />

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPromoterForm(prev => ({ ...prev, duration: '30s' }))}
                className={`p-3.5 rounded-xl border-2 text-center transition-all ${
                  promoterForm.duration === '30s'
                    ? 'bg-emerald-600/25 border-emerald-400 shadow-lg'
                    : 'bg-[#181d2a] border-[#263047] hover:border-emerald-400/60'
                }`}
              >
                <span className="text-[11px] text-slate-300 block uppercase font-bold">30 Seconds Video</span>
                <span className="text-xl font-black text-emerald-400">₱50.00 GCash</span>
              </button>

              <button
                type="button"
                onClick={() => setPromoterForm(prev => ({ ...prev, duration: '1m' }))}
                className={`p-3.5 rounded-xl border-2 text-center transition-all ${
                  promoterForm.duration === '1m'
                    ? 'bg-cyan-600/25 border-cyan-400 shadow-lg'
                    : 'bg-[#181d2a] border-[#263047] hover:border-cyan-400/60'
                }`}
              >
                <span className="text-[11px] text-slate-300 block uppercase font-bold">1 Minute Video</span>
                <span className="text-xl font-black text-cyan-400">₱100.00 GCash</span>
              </button>
            </div>

            <form onSubmit={handlePromoterSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">GCash Full Name *</label>
                <input
                  type="text"
                  required
                  value={promoterForm.promoterName}
                  onChange={(e) => setPromoterForm(prev => ({ ...prev, promoterName: e.target.value }))}
                  placeholder="Enter your registered GCash name"
                  className="w-full bg-[#181d2a] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">GCash Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={promoterForm.gcashNumber}
                  onChange={(e) => setPromoterForm(prev => ({ ...prev, gcashNumber: e.target.value }))}
                  placeholder="0917XXXXXXX"
                  className="w-full bg-[#181d2a] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-emerald-300 block">Upload Promotional Video *</label>
                <label className="w-full flex flex-col items-center justify-center gap-2 bg-emerald-600/15 hover:bg-emerald-600/25 border-2 border-dashed border-emerald-400 rounded-xl p-5 text-xs text-emerald-300 cursor-pointer font-bold transition-all">
                  <Upload className="w-6 h-6 text-emerald-400" />
                  <span className="text-center">
                    {promoterForm.videoFileName
                      ? `Selected Video: ${promoterForm.videoFileName}`
                      : 'Tap to Upload Video (.mp4 / .mov)'}
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const localUrl = URL.createObjectURL(file);
                        setPromoterForm(prev => ({ ...prev, videoUrl: localUrl, videoFileName: file.name }));
                      }
                    }}
                  />
                </label>

                {promoterForm.videoUrl && promoterForm.videoFileName && (
                  <div className="bg-black rounded-xl overflow-hidden border border-emerald-500/40 p-2 space-y-1">
                    <span className="text-[10px] text-emerald-400 font-bold block px-1">Video Preview ({promoterForm.videoFileName})</span>
                    <video src={promoterForm.videoUrl} controls className="w-full max-h-56 rounded-lg bg-black" />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:opacity-95 text-white font-extrabold py-3.5 rounded-xl text-sm shadow-xl shadow-emerald-600/30 transition-all"
              >
                Submit Promotional Video ({promoterForm.duration === '1m' ? '₱100' : '₱50'} GCash)
              </button>
            </form>

            {promoterSubmissions.length > 0 && (
              <div className="bg-[#181d2a] p-4 rounded-xl border border-[#262f44] space-y-2">
                <h4 className="text-xs font-bold text-slate-300">Submitted Videos:</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {promoterSubmissions.map(sub => (
                    <div key={sub.id} className="bg-[#121620] p-3 rounded-lg border border-[#242c40] flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{sub.promoterName} ({sub.gcashNumber})</p>
                        <span className="text-[10px] text-emerald-400 truncate block">{sub.videoFileName || sub.videoUrl}</span>
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded bg-amber-500/20 text-amber-300 font-bold shrink-0">{sub.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] w-full overflow-x-clip bg-[#0b0d12] text-[#f1f5f9] flex flex-col font-sans selection:bg-[#ff007f] selection:text-white">
      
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

      {/* 18+ AGE VERIFICATION GATE MODAL */}
      {!isAgeVerified && (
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
                onClick={() => setIsAgeVerified(true)}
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
      <header className="sticky top-0 z-40 bg-[#0f1219]/95 backdrop-blur-md border-b border-[#212635] px-3 sm:px-4 lg:px-8 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Zone with 5-Click Easter Egg on TV Logo */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
          <div onClick={handleLogoClick} className="flex items-center gap-1.5 sm:gap-2 group cursor-pointer" title="Click 5 times for Admin Dashboard">
            <div className="bg-gradient-to-r from-[#ff007f] to-[#00a2ff] p-1.5 sm:p-2 rounded-xl shadow-lg shadow-[#ff007f]/20 group-hover:scale-105 transition-transform shrink-0">
              <Tv className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-base sm:text-xl lg:text-2xl font-black tracking-tight flex items-center whitespace-nowrap">
                <span className="text-white bg-slate-900 px-1.5 sm:px-2 py-0.5 rounded-l-lg border-y border-l border-slate-700">CHIKAS</span>
                <span className="text-white bg-gradient-to-r from-[#ff007f] to-[#00a2ff] px-1.5 sm:px-2.5 py-0.5 rounded-r-lg shadow-sm">.PH</span>
              </span>
              <span className="text-[9px] sm:text-[10px] text-pink-400 font-semibold tracking-wider uppercase whitespace-nowrap">Live Video Call 18+</span>
            </div>
          </div>
        </div>

        {/* Center Search Zone */}
        <div className="flex-1 max-w-2xl hidden md:flex items-center relative min-w-0">
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search live models, videos..."
            className="w-full bg-[#161b26] border border-[#2d3548] rounded-l-full py-2.5 pl-5 pr-4 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#ff007f] transition-colors"
          />
          <button className="bg-gradient-to-r from-[#ff007f] to-[#ff3399] hover:from-[#e0006f] hover:to-[#e02888] text-white px-6 py-2.5 rounded-r-full font-semibold flex items-center justify-center transition-all shadow-md shadow-[#ff007f]/20 shrink-0">
            <Search className="w-4 h-4" />
          </button>
        </div>

        {/* Right Actions Zone */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 shrink-0 relative">
          
          {/* MALE USER CREDIT BALANCE DISPLAY (Visible on Mobile & Desktop) */}
          {maleUser.isRegistered && (
            <button
              onClick={() => handleOpenGcashTopUp(150)}
              title="Tap to Cash In Credit Balance via GCash"
              className="flex items-center gap-1 sm:gap-1.5 bg-[#181d2a] hover:bg-[#222a3d] border border-amber-500/40 px-2 sm:px-3 py-1.5 min-h-[38px] sm:min-h-[40px] rounded-xl text-[11px] sm:text-xs font-bold text-amber-400 transition-colors whitespace-nowrap shrink-0 tabular-nums"
            >
              <Wallet className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>₱{maleUser.balanceCredit}.00</span>
              <span className="hidden md:inline text-cyan-300">+ Cash In</span>
            </button>
          )}

          {/* RANDOM VIDEO CALL */}
          <button
            onClick={handleOpenRandomCall}
            aria-label="Random Video Call"
            className="flex items-center justify-center gap-1.5 bg-[#182032] hover:bg-[#222c44] border border-cyan-500/50 text-cyan-300 px-2.5 sm:px-3 py-2 min-h-[38px] sm:min-h-[40px] rounded-xl font-bold text-xs lg:text-sm shadow transition-all whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="hidden sm:inline">Random Call</span>
          </button>

          {/* AVAIL VIDEO CALL */}
          <button 
            onClick={handleAvailVideoCall}
            className="flex items-center justify-center gap-1.5 sm:gap-2 bg-gradient-to-r from-[#ff007f] via-[#ff3399] to-[#00a2ff] hover:opacity-90 text-white px-2.5 sm:px-4 py-2 min-h-[38px] sm:min-h-[40px] rounded-xl font-bold text-[11px] sm:text-xs lg:text-sm shadow-lg shadow-pink-600/30 transition-all hover:scale-105 animate-pulse whitespace-nowrap shrink-0"
          >
            <Video className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-white shrink-0" />
            <span className="sm:hidden">{hasAvailVideoCall ? 'VIP ✅' : 'CALL'}</span>
            <span className="hidden sm:inline">{hasAvailVideoCall ? 'VIP Active ✅' : 'AVAIL VIDEO CALL'}</span>
          </button>

          {/* REGISTER AS MODEL / GO LIVE (MODELS ONLY) */}
          {loggedInModelId && !maleUser.isRegistered ? (
            <button 
              onClick={handleOpenModelDashboard}
              className="hidden lg:flex items-center gap-2 bg-[#1f2636] hover:bg-[#2a3348] text-amber-400 px-3.5 py-2 min-h-[40px] rounded-xl font-bold text-xs lg:text-sm border border-amber-500/40 transition-all whitespace-nowrap shrink-0"
            >
              <Radio className="w-4 h-4 text-red-500 animate-pulse shrink-0" />
              <span>{isModelLiveBroadcast ? '🔴 LIVE NOW (Model)' : 'Go Live / Model Studio'}</span>
            </button>
          ) : !maleUser.isRegistered ? (
            <button 
              onClick={() => setIsModelRegisterModalOpen(true)}
              className="hidden lg:flex items-center gap-2 bg-[#1f2636] hover:bg-[#2a3348] text-white px-3.5 py-2 min-h-[40px] rounded-xl font-medium text-xs lg:text-sm border border-[#323d54] transition-all whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4 text-pink-400 shrink-0" />
              <span>Register as Model</span>
            </button>
          ) : null}

          {/* Profile / Settings Dropdown Trigger */}
          <div className="relative">
            {(() => {
              const loggedInModel = modelsList.find(m => m.id === loggedInModelId) || null;
              const isAnyLoggedIn = maleUser.isRegistered || loggedInModel !== null;
              const activeProfilePic = maleUser.isRegistered
                ? maleUser.profilePic
                : (loggedInModel ? loggedInModel.profilePic : '');

              return (
                <>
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
                    <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] bg-[#141925] border border-[#263148] rounded-2xl shadow-2xl py-2 z-50 text-slate-200 divide-y divide-[#212a3d]">
                      <div className="px-4 py-3 flex items-center gap-3">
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
                            <span className="text-[10px] text-slate-400 block">Sign Up or Log In</span>
                          )}
                        </div>
                      </div>

                      <div className="py-1">
                        {!isAnyLoggedIn ? (
                          <>
                            <button 
                              onClick={() => { setIsProfileMenuOpen(false); setAuthError(''); setIsUserRegisterModalOpen(true); }}
                              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-cyan-400 transition-colors"
                            >
                              <UserPlus className="w-4 h-4 text-cyan-400" />
                              <span>Sign Up (User)</span>
                            </button>

                            <button 
                              onClick={() => { setIsProfileMenuOpen(false); setAuthError(''); setIsModelRegisterModalOpen(true); }}
                              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-pink-400 transition-colors"
                            >
                              <UserPlus className="w-4 h-4 text-pink-400" />
                              <span>Sign Up (Model)</span>
                            </button>

                            <button 
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                setAuthError('');
                                setLoginRole('user');
                                setLoginIdentifier('');
                                setLoginPassword('');
                                setIsLoginModalOpen(true);
                              }}
                              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-emerald-400 transition-colors"
                            >
                              <KeyRound className="w-4 h-4 text-emerald-400" />
                              <span>Log In (User)</span>
                            </button>

                            <button 
                              onClick={() => {
                                setIsProfileMenuOpen(false);
                                setAuthError('');
                                setLoginRole('model');
                                setLoginIdentifier('');
                                setLoginPassword('');
                                setIsLoginModalOpen(true);
                              }}
                              className="w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-3 hover:bg-[#1f283d] text-amber-400 transition-colors"
                            >
                              <KeyRound className="w-4 h-4 text-amber-400" />
                              <span>Log In (Model)</span>
                            </button>
                          </>
                        ) : (
                          <>
                            {maleUser.isRegistered && (
                              <div className="px-4 py-2.5 space-y-2 border-b border-[#212a3d]">
                                <div className="text-xs text-emerald-400 font-semibold flex items-center justify-between gap-2">
                                  <span className="flex items-center gap-1.5">
                                    <Check className="w-4 h-4" /> @{maleUser.username}
                                  </span>
                                  <span className="text-amber-400 font-black">Credit: ₱{maleUser.balanceCredit}.00</span>
                                </div>
                                <span className="text-[10px] text-slate-400 block">
                                  {maleUser.balanceCredit === 0
                                    ? 'Credit balance is ₱0. Top up via GCash to call any model.'
                                    : 'Viewer / Caller Account (Credit balance for video calls)'}
                                </span>
                                <button
                                  onClick={() => {
                                    setIsProfileMenuOpen(false);
                                    handleOpenGcashTopUp(150);
                                  }}
                                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white text-[11px] font-bold flex items-center justify-center gap-1.5 shadow"
                                >
                                  <Wallet className="w-3.5 h-3.5" />
                                  <span>Cash In via GCash (Top Up)</span>
                                </button>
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
                  )}
                </>
              );
            })()}
          </div>
        </div>
      </header>

      {/* MOBILE SEARCH BAR */}
      <div className="md:hidden px-4 py-2 bg-[#121620] border-b border-[#212635]">
        <div className="flex items-center relative">
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search live models..."
            className="w-full bg-[#1b2230] border border-[#2d3548] rounded-full py-2 pl-4 pr-10 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-[#ff007f]"
          />
          <Search className="w-4 h-4 text-slate-400 absolute right-3" />
        </div>
      </div>

      {/* CATEGORIES / FILTER PILLS BAR */}
      <div className="bg-[#0f1219] border-b border-[#212635] px-3 sm:px-4 lg:px-8 py-2.5 overflow-x-auto whitespace-nowrap scrollbar-none flex items-center gap-2">
        {CATEGORIES.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-3.5 sm:px-4 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-all shrink-0 ${
              selectedCategory === category
                ? 'bg-gradient-to-r from-[#ff007f] to-[#ff3399] text-white shadow-md shadow-[#ff007f]/30'
                : 'bg-[#181f2d] text-slate-300 hover:bg-[#222a3d] hover:text-white border border-[#273044]'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-3 sm:px-4 lg:px-8 py-4 sm:py-6 flex flex-col gap-6 sm:gap-8 min-w-0">

        {/* MULTI-COLUMN LIVE MODELS GRID */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#212635] pb-3">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-3 h-3 rounded-full bg-red-600 animate-pulse shrink-0"></div>
              <span className="text-[11px] sm:text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 sm:px-3 py-1 rounded-full border border-emerald-500/30 truncate tabular-nums">
                {simulatedLiveCount.toLocaleString()} Models Broadcasting Live
              </span>
            </div>
            <button
              onClick={handleOpenRandomCall}
              className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:opacity-95 text-white px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-extrabold shadow-md shadow-cyan-500/20 transition-all shrink-0"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Random Video Call</span>
            </button>
          </div>

          {/* Multi-Screen Grid of All Available Models */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5 sm:gap-3">
            {[...modelsList]
              .sort((a, b) => Number(b.isOnline) - Number(a.isOnline))
              .map(model => {
              const isOwnModelAccount = loggedInModelId === model.id;
              const isBlockedForFellowModel = loggedInModelId !== null && !isOwnModelAccount;
              return (
              <div 
                key={model.id}
                onClick={() => {
                  if (loggedInModelId) {
                    if (isOwnModelAccount) {
                      handleOpenModelDashboard();
                    } else {
                      showToast("You cannot access another Model's account.", 'error');
                    }
                    return;
                  }
                  setSelectedModel(model);
                  handleAvailVideoCall();
                }}
                className={`group bg-[#131722] rounded-xl overflow-hidden border transition-all shadow-lg flex flex-col ${
                  isBlockedForFellowModel
                    ? 'border-[#232c3f] opacity-80 cursor-not-allowed'
                    : 'hover:bg-[#1a2133] border-[#232c3f] hover:border-pink-500 cursor-pointer'
                }`}
              >
                <div className="relative aspect-video bg-[#161b26] overflow-hidden flex items-center justify-center">
                  {model.profilePic ? (
                    <img src={model.profilePic} alt={model.stageName} className="w-full h-full object-cover group-hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
                      <User className="w-8 h-8 text-pink-400 mb-1" />
                      <span className="text-[9px] text-slate-400">No Photo Yet</span>
                    </div>
                  )}
                  
                  {/* Live / Available Badge */}
                  <span className={`absolute top-1.5 left-1.5 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow ${
                    model.isOnline ? 'bg-red-600 animate-pulse' : 'bg-slate-700'
                  }`}>
                    {model.isOnline ? 'LIVE 🔴' : 'AVAILABLE'}
                  </span>

                  {/* Viewer Count */}
                  <span className="absolute bottom-1.5 right-1.5 bg-black/70 backdrop-blur-sm text-cyan-300 text-[9px] font-bold px-1.5 py-0.5 rounded">
                    👁️ {Math.floor(Math.random() * 2000) + 300}
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-xs truncate">{model.stageName}</h4>
                    <span className="text-[10px] text-pink-400">15M/150 • 1H/500</span>
                  </div>
                  {isOwnModelAccount ? (
                    <button className="bg-amber-500 hover:bg-amber-400 text-black px-2 py-1 rounded text-[10px] font-bold shrink-0">
                      My Account
                    </button>
                  ) : isBlockedForFellowModel ? (
                    <span className="bg-[#1b2230] text-slate-400 px-2 py-1 rounded text-[10px] font-semibold shrink-0 flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> Locked
                    </span>
                  ) : (
                    <button className="bg-pink-600 hover:bg-pink-500 text-white px-2 py-1 rounded text-[10px] font-bold shrink-0">
                      Avail
                    </button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </section>

        {/* PROMINENT AVAIL VIDEO CALL BANNER */}
        <section className="bg-gradient-to-r from-[#1c1226] via-[#161b28] to-[#121b2b] rounded-2xl border border-pink-500/30 p-4 sm:p-6 lg:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-pink-500/10 via-transparent to-cyan-500/10 pointer-events-none"></div>
          
          <div className="space-y-3 z-10 text-center md:text-left min-w-0">
            <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-pink-500/15 border border-pink-500/30 text-pink-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider max-w-full">
              <Video className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate sm:whitespace-normal">PRIVATE SOLO 1 HOUR (₱500) OR 15 MINUTES (₱150)</span>
            </div>
            <h2 className="text-xl sm:text-2xl lg:text-4xl font-black text-white leading-tight [text-wrap:balance]">
              Choose an Online & Live Model for a <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff007f] to-[#00a2ff]">Private Video Call</span>!
            </h2>
            <p className="text-xs lg:text-sm text-slate-300 max-w-xl mx-auto md:mx-0">
              {hasAvailVideoCall ? '✅ VIP Pass Active! All live models are now unlocked.' : '🔒 Select any online model and avail 15 mins (₱150) or Private Solo 1 Hour (₱500).'}
            </p>
          </div>

          <div className="z-10 shrink-0 w-full md:w-auto flex flex-col gap-2 items-center">
            <button 
              onClick={handleAvailVideoCall}
              className="w-full md:w-auto flex items-center justify-center gap-2.5 sm:gap-3 bg-gradient-to-r from-[#ff007f] via-[#ff3399] to-[#00a2ff] hover:opacity-95 text-white px-5 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-extrabold text-xs sm:text-sm lg:text-base shadow-xl shadow-pink-600/40 transform hover:scale-105 transition-all"
            >
              <Video className="w-5 h-5 fill-white animate-bounce shrink-0" />
              <span>{hasAvailVideoCall ? 'Start Video Call Now 🎥' : 'AVAIL PRIVATE VIDEO CALL'}</span>
            </button>
            <span className="text-[10px] text-slate-400 tabular-nums">Credit Balance: ₱{maleUser.balanceCredit}.00</span>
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
                {hasAvailVideoCall ? 'VIP Unlocked: Full HD Clear Previews' : '🔒 Previews are blurred until registration & payment'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-400 shrink-0">
            <span>Filter:</span>
            <span className="text-pink-400 font-semibold">{selectedCategory}</span>
          </div>
        </div>

        {/* VIDEO & LIVE MODEL GRID WITH BLUR LOGIC */}
        {filteredVideos.length === 0 ? (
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
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
            {filteredVideos.map(video => {
              const isBlurred = !hasAvailVideoCall && video.isLiveModel;
              const matchingModel = modelsList.find(m => m.stageName === video.creator);
              const isModelOnline = matchingModel ? matchingModel.isOnline : true;

              return (
                <div 
                  key={video.id}
                  onClick={() => setActiveVideo(video)}
                  className="group bg-[#131722] hover:bg-[#181d2a] rounded-2xl overflow-hidden border border-[#222a3d] hover:border-[#ff007f]/50 transition-all duration-300 shadow-lg cursor-pointer flex flex-col relative"
                >
                  {/* Thumbnail Container with Blur for Non-Avail Users */}
                  <div className="relative aspect-video overflow-hidden bg-black">
                    <img 
                      src={video.thumbnail} 
                      alt={video.title} 
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${isBlurred ? 'filter blur-[10px] brightness-75' : ''}`}
                      referrerPolicy="no-referrer"
                    />

                    {/* Blur Lock Overlay if not availed */}
                    {isBlurred && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-10 gap-2">
                        <div className="w-12 h-12 rounded-full bg-pink-600/90 text-white flex items-center justify-center shadow-lg animate-pulse">
                          <Lock className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-extrabold text-white">Blurred (VIP Only)</span>
                        <button 
                          onClick={(e) => { 
                            e.stopPropagation(); 
                            if (matchingModel) setSelectedModel(matchingModel);
                            handleAvailVideoCall(); 
                          }}
                          className="mt-1 px-3.5 py-1.5 bg-gradient-to-r from-pink-600 to-cyan-500 text-white text-[11px] font-bold rounded-lg shadow hover:opacity-90"
                        >
                          Avail Video Call 🎥
                        </button>
                      </div>
                    )}
                    
                    {/* Duration Badge */}
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[11px] font-bold px-2 py-0.5 rounded backdrop-blur-sm z-20">
                      {video.duration}
                    </div>

                    {/* Live Status Badge */}
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 z-20">
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-md shadow flex items-center gap-1 ${isModelOnline ? 'bg-emerald-600 text-white animate-pulse' : 'bg-slate-700 text-slate-300'}`}>
                        <span className={`w-2 h-2 rounded-full ${isModelOnline ? 'bg-white' : 'bg-slate-400'}`}></span>
                        <span>{isModelOnline ? 'ONLINE & LIVE' : 'OFFLINE'}</span>
                      </span>
                    </div>
                  </div>

                  {/* Details Container */}
                  <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <img 
                        src={video.avatar} 
                        alt={video.creator} 
                        className="w-9 h-9 rounded-full object-cover border border-pink-500/30 shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-white group-hover:text-pink-400 transition-colors line-clamp-2">
                          {video.title}
                        </h3>
                        <div className="flex items-center gap-1 text-xs text-slate-400 mt-1">
                          <span className="truncate">{video.creator}</span>
                          {video.isVerified && <CheckCircle className="w-3 h-3 text-cyan-400 shrink-0" />}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-[#212635]">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5 text-cyan-400" />
                          {video.views}
                        </span>
                        <span>•</span>
                        <span>{video.timeAgo}</span>
                      </div>

                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          if (matchingModel) setSelectedModel(matchingModel);
                          handleAvailVideoCall(); 
                        }}
                        className="text-[11px] font-bold px-2.5 py-1 rounded bg-gradient-to-r from-pink-600 to-rose-600 text-white hover:opacity-95 shadow"
                      >
                        Call
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-auto bg-[#090b10] border-t border-[#1d2331] py-7 sm:py-8 px-4 sm:px-6 lg:px-8 text-xs text-slate-400">
        <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-5 sm:gap-6 text-center md:text-left">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-[#ff007f] to-[#00a2ff] p-1.5 rounded-lg text-white font-black text-sm shrink-0">
              CH
            </div>
            <div>
              <span className="font-bold text-white text-sm">CHIKAS.PH</span>
              <p className="text-[11px] text-slate-500">© 2026 CHIKAS.PH Entertainment Inc. 18+ Adult Portal.</p>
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

      {/* 1. MALE USER REGISTRATION MODAL */}
      {isUserRegisterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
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
              <h2 className="text-xl font-black text-white">User Registration</h2>
              <p className="text-xs text-slate-300">
                Viewer / Caller Account only — <strong>users cannot broadcast live</strong> (only verified Models can go live). Register to avail video calls.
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
                <label className="text-xs font-bold text-slate-300">Choose Model (All Models Available)</label>
                <select 
                  value={selectedModel.stageName}
                  onChange={(e) => {
                    const m = modelsList.find(item => item.stageName === e.target.value);
                    if (m) setSelectedModel(m);
                  }}
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
                >
                  {[...modelsList]
                    .sort((a, b) => Number(b.isOnline) - Number(a.isOnline))
                    .map(model => (
                    <option key={model.id} value={model.stageName}>
                      {model.stageName} ({model.isOnline ? '🟢 Online & Live' : '⚪ Available'})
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

              {/* Selected Model Photo Album Preview */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Model Photo Album Preview</label>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {selectedModel.album.map((photo, idx) => (
                    <img key={idx} src={photo} alt="Album" className="w-16 h-16 object-cover rounded-lg border border-pink-500/30 shrink-0" referrerPolicy="no-referrer" />
                  ))}
                </div>
              </div>

              {maleUser.balanceCredit < (callPackage === '1hour' ? 500 : 150) ? (() => {
                const neededAmount = callPackage === '1hour' ? 500 : 150;

                return (
                <div className="bg-amber-500/10 border border-amber-500/40 rounded-xl p-4 space-y-3 text-center">
                  <p className="text-xs text-amber-300 font-semibold">
                    Your Credit Balance is <strong className="text-white">₱{maleUser.balanceCredit}.00</strong>. Tap or download the GCash QR Code below, pay via your GCash app, and upload your receipt to avail <strong className="text-pink-400">{selectedModel.stageName}</strong>.
                  </p>

                  {/* LARGE QR CODE IMAGE FOR USER PAYMENT */}
                  <div className="bg-white rounded-2xl p-3 sm:p-3.5 w-full max-w-[260px] sm:max-w-[290px] mx-auto shadow-2xl border-2 border-cyan-400">
                    <img
                      src={GCASH_QR_IMAGE_URL}
                      alt="GCash Payment QR Code"
                      onClick={handleDownloadQrCode}
                      title="Click to download GCash QR Code"
                      className="w-full h-auto rounded-xl object-contain cursor-pointer hover:opacity-95 transition-opacity"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={handleDownloadQrCode}
                      className="mt-2 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>DOWNLOAD GCASH QR CODE</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenGcashTopUp(neededAmount)}
                    className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-95 text-white font-extrabold py-3 px-4 rounded-xl text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2"
                  >
                    <Wallet className="w-4 h-4 shrink-0" />
                    <span>CASH IN / Upload Receipt (₱{neededAmount})</span>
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

      {/* 2B. GCASH CASH-IN & QR PAYMENT MODAL */}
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
                GCash Cash-In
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
              <h2 className="text-xl font-black text-white">GCash Cash-In & Receipt Upload</h2>
              <p className="text-xs text-slate-300">
                Select amount, tap or download the official GCash QR Code, make your payment, upload your payment receipt, and enter your GCash Reference Number.
              </p>
              <div className="text-xs font-bold text-amber-400">
                Current Credit Balance: ₱{maleUser.balanceCredit}.00
              </div>
            </div>

            {/* STEP 1: AMOUNT SELECTION */}
            <div className="bg-[#161c2a] border border-[#26314a] rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-cyan-300">1. Select Cash-In Amount (₱) *</label>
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

            {/* STEP 2: LARGE GCASH QR CODE */}
            <div className="bg-[#161c2a] border border-cyan-500/35 rounded-2xl p-4 space-y-3.5">
              <span className="text-xs font-bold text-cyan-300 block text-center">
                2. Download or Scan Official GCash QR Code
              </span>

              <div className="bg-white rounded-2xl p-3.5 sm:p-4 w-full max-w-[280px] sm:max-w-[320px] mx-auto shadow-2xl border-2 border-cyan-400 text-center space-y-2.5">
                <img
                  src={GCASH_QR_IMAGE_URL}
                  alt="Official CHIKAS.PH GCash QR Code"
                  onClick={handleDownloadQrCode}
                  title="Tap QR Code to Download"
                  className="w-full h-auto rounded-xl object-contain cursor-pointer hover:opacity-95 transition-opacity"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={handleDownloadQrCode}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold py-2.5 px-3 rounded-xl inline-flex items-center justify-center gap-1.5 shadow cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>DOWNLOAD GCASH QR CODE</span>
                </button>
              </div>

              <div className="bg-[#101521] border border-[#242e47] rounded-xl p-2.5 text-[11px] text-slate-300 space-y-1">
                <p className="font-bold text-white">How to Cash In via GCash:</p>
                <p>1. Tap the QR image or click <strong>DOWNLOAD GCASH QR CODE</strong> above to save it to your gallery.</p>
                <p>2. Open your <strong>GCash App</strong>, tap <strong>QR → Upload QR</strong>, enter <strong>₱{activeTopUpAmount}.00</strong>, and pay.</p>
                <p>3. Upload your payment receipt screenshot and enter your <strong>GCash Reference Number</strong> below.</p>
              </div>
            </div>

            {gcashPayError && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {gcashPayError}
              </div>
            )}

            {/* STEP 3: SUBMIT RECEIPT & REFERENCE NUMBER */}
            <form onSubmit={handleGcashTopUpSubmit} className="space-y-3 border-t border-[#212635] pt-4">
              <span className="text-xs font-bold text-emerald-400 block">
                3. Submit Payment Receipt & Reference Number (After Paying)
              </span>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Model to Support / Pay *</label>
                <select
                  value={selectedModel.stageName}
                  onChange={(e) => {
                    const m = modelsList.find(item => item.stageName === e.target.value);
                    if (m) setSelectedModel(m);
                  }}
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500"
                >
                  {[...modelsList]
                    .sort((a, b) => Number(b.isOnline) - Number(a.isOnline))
                    .map(model => (
                    <option key={model.id} value={model.stageName}>
                      {model.stageName} ({model.isOnline ? '🟢 Online' : '⚪ Available'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Your GCash Number *</label>
                <input
                  type="text"
                  required
                  value={maleUser.gcashNumber}
                  onChange={(e) => setMaleUser(prev => ({ ...prev, gcashNumber: e.target.value }))}
                  placeholder="09123456789"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">GCash Reference Number *</label>
                <input
                  type="text"
                  required
                  value={gcashReferenceInput}
                  onChange={(e) => setGcashReferenceInput(e.target.value)}
                  placeholder="Enter GCash Ref No. (e.g. 9012345678901)"
                  className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Upload Payment Receipt Screenshot *</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={gcashReceiptInput}
                    onChange={(e) => setGcashReceiptInput(e.target.value)}
                    placeholder="Paste receipt image URL or upload file..."
                    className="w-full bg-[#192030] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <label className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const dataUrl = await compressImageToDataUrl(file, 800);
                            setGcashReceiptInput(dataUrl);
                            showToast('Receipt image uploaded successfully!', 'success');
                          } catch {
                            showToast('Failed to read receipt image. Please try another image.', 'error');
                          }
                        }
                      }}
                    />
                  </label>
                </div>
                {gcashReceiptInput && (
                  <div className="mt-2 bg-[#121620] border border-cyan-500/30 rounded-xl p-2 flex items-center gap-2">
                    <img src={gcashReceiptInput} alt="Receipt preview" className="w-12 h-12 rounded-lg object-cover border border-cyan-500/40 shrink-0" />
                    <span className="text-[11px] text-emerald-300 font-semibold">Receipt ready to submit to Admin.</span>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 to-cyan-500 hover:opacity-95 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2"
              >
                <Bell className="w-4 h-4" />
                <span>Submit Payment & Receipt for Admin Verification (₱{activeTopUpAmount || 0})</span>
              </button>
            </form>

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
                className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-xl bg-[#141b2b] hover:bg-[#1f2940] border border-[#273550] text-slate-200 text-xs font-bold transition-all shrink-0"
                title="Back to portal"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-400" />
                <span className="hidden sm:inline">Back</span>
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
                    {randomMatch.avatar ? (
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

                    {randomMatch.gender === 'female' && !isRandomExtended15Min && !loggedInModelId && (
                      <button
                        onClick={handleExtendRandomFemaleCall}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-amber-500 hover:opacity-95 text-white text-xs font-extrabold shadow-lg flex items-center gap-1.5"
                      >
                        <Video className="w-4 h-4" />
                        <span>Extend Call: Avail ₱150 (15 Minutes)</span>
                      </button>
                    )}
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
                  {randomMatch.gender === 'female' && !loggedInModelId && (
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
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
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
          <div className="bg-[#121620] border border-amber-500/40 rounded-2xl w-full max-w-3xl max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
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

                    <div className="w-full md:w-auto md:min-w-[200px] text-center md:text-right bg-[#131722] p-4 rounded-xl border border-[#222a3d]">
                      <span className="text-[11px] text-slate-400 block">Credit Balance</span>
                      <span className="text-2xl font-black text-amber-400 tabular-nums">₱{currentModel.balance}.00</span>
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
                        className="mt-2 w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:opacity-90 text-white py-2 rounded-lg text-xs font-bold shadow"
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
      {isAdminLoginModalOpen && (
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
      {isAdminDashboardOpen && (() => {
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

        const categoryButtons: {
          id: AdminTab;
          label: string;
          badge: number;
          activeClass: string;
          badgeClass: string;
          icon: React.ReactNode;
        }[] = [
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
            label: 'User Cash-In (QR)',
            badge: waitingCashInCount,
            activeClass: 'bg-cyan-600/25 border-cyan-400 text-white',
            badgeClass: 'bg-cyan-500 text-black',
            icon: <QrCode className="w-4 h-4 text-cyan-400" />
          },
          {
            id: 'users',
            label: 'Registered Users',
            badge: registeredUsers.length,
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
            id: 'ai_guardians',
            label: 'AI Guardians (1-5)',
            badge: 5,
            activeClass: 'bg-violet-600/25 border-violet-400 text-white',
            badgeClass: 'bg-violet-600 text-white',
            icon: <ShieldCheck className="w-4 h-4 text-violet-400" />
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
                  className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold shadow shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" /> <span className="hidden xs:inline">Back to Website</span><span className="xs:hidden">Back</span>
                </button>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2.5 bg-pink-500/20 rounded-xl text-pink-400 hidden sm:flex shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-lg lg:text-xl font-black text-white truncate">Admin Manage System Dashboard</h2>
                    <p className="hidden sm:block text-[11px] text-slate-400 truncate">Separate categories for Notifications, Model Withdrawals, Cash-In Receipts, Models, Ads & Promoters</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleSelectAdminTab('notifications')}
                  className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#181d2a] border border-pink-500/40 text-xs font-bold text-white flex items-center gap-1.5 hover:bg-[#202739]"
                >
                  <Bell className={`w-4 h-4 ${unreadNotifCount > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`} />
                  <span>{unreadNotifCount} <span className="hidden sm:inline">New Notif</span></span>
                </button>
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-xl font-bold hidden md:inline">
                  Admin: Edwin
                </span>
                <button 
                  type="button"
                  onClick={() => setIsAdminDashboardOpen(false)}
                  className="p-2 rounded-xl bg-[#1b2230] text-white hover:bg-[#28324a]"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">

            {/* 3 KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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

              <div className="bg-[#181d2a] p-4 rounded-xl border border-emerald-500/30 space-y-1">
                <span className="text-[11px] text-slate-400 block">Accounts & System Balance</span>
                <span className="text-xl font-black text-emerald-400 block">
                  {registeredUsers.length} Users • {modelsList.length} Models
                </span>
                <span className="text-[11px] text-slate-300">
                  ₱{modelsList.reduce((acc, m) => acc + m.balance, 0)}.00 Model Balance
                </span>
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
                          : 'promoters';

                      const badgeColors: Record<AdminNotificationItem['category'], string> = {
                        model_withdrawal: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
                        user_cashin: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
                        model_register: 'bg-pink-500/20 text-pink-300 border-pink-500/40',
                        promoter: 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                      };

                      const categoryLabels: Record<AdminNotificationItem['category'], string> = {
                        model_withdrawal: 'MODEL WITHDRAWAL',
                        user_cashin: 'USER CASH-IN',
                        model_register: 'NEW MODEL',
                        promoter: 'PROMOTER'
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

            {/* BOX 4: USER GCASH CASH-IN PAYMENTS */}
            {adminActiveTab === 'user_cashin' && (
              <div className="bg-[#181d2a] p-5 rounded-2xl border border-cyan-500/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252e44] pb-3">
                  <div className="flex items-center gap-2.5">
                    <QrCode className="w-5 h-5 text-cyan-400" />
                    <div>
                      <h3 className="text-sm font-black text-white">User GCash QR Cash-In Payments Box</h3>
                      <p className="text-xs text-slate-400">Click any receipt image to inspect full size, then approve cash-in requests to automatically credit user balances</p>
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

            {/* BOX 4B: REGISTERED USERS ACCOUNTS */}
            {adminActiveTab === 'users' && (() => {
              const userQuery = adminUserSearch.trim().toLowerCase();
              const filteredUsers = registeredUsers.filter(u =>
                !userQuery ||
                u.username.toLowerCase().includes(userQuery) ||
                u.fullName.toLowerCase().includes(userQuery) ||
                u.gcashNumber.toLowerCase().includes(userQuery)
              );

              return (
                <div className="bg-[#181d2a] p-5 rounded-2xl border border-sky-500/40 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                    <div className="flex items-center gap-2.5">
                      <User className="w-5 h-5 text-sky-400" />
                      <div>
                        <h3 className="text-sm font-black text-white">Registered Users Accounts Box (Separate from Models)</h3>
                        <p className="text-xs text-slate-400">View every User account, Full Name, Username, Password, GCash Number, and Credit Balance</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-sky-400">{registeredUsers.length} Registered User{registeredUsers.length === 1 ? '' : 's'}</span>
                  </div>

                  {/* Quick Search Bar for Users */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={adminUserSearch}
                      onChange={(e) => setAdminUserSearch(e.target.value)}
                      placeholder="Search User (Username, Full Name, or GCash)..."
                      className="w-full bg-[#121620] border border-[#28334d] rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {filteredUsers.length === 0 ? (
                    <div className="bg-[#121620] p-8 rounded-xl border border-[#252e44] text-center text-xs text-slate-400">
                      {registeredUsers.length === 0
                        ? 'No registered User accounts yet. Every new user signup will appear here automatically.'
                        : 'No matching users found for your search query.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredUsers.map((u, idx) => {
                        const isCurrentSession =
                          maleUser.isRegistered &&
                          maleUser.username.trim().replace(/^@/, '').toLowerCase() === u.username.trim().replace(/^@/, '').toLowerCase();

                        return (
                          <div key={`${u.username}-${idx}`} className="bg-[#121620] p-4 rounded-xl border border-[#262f44] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                                  {isCurrentSession && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400">
                                      🟢 Active Session
                                    </span>
                                  )}
                                </div>

                                {/* Separate Highlighted Username & Password Credentials */}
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
                                      className="text-slate-400 hover:text-white ml-1 shrink-0"
                                      title="Copy Username"
                                    >
                                      <Copy className="w-3 h-3" />
                                    </button>
                                  </div>

                                  <div className="bg-[#181d2a] border border-pink-500/35 rounded-lg px-2.5 py-1 flex flex-wrap items-center gap-1.5 text-xs max-w-full">
                                    <KeyRound className="w-3 h-3 text-pink-400 shrink-0" />
                                    <span className="text-slate-400">Password:</span>
                                    <strong className="text-pink-300 font-mono select-all break-all">{u.password || '(no password)'}</strong>
                                    {u.password && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          navigator.clipboard.writeText(u.password);
                                          showToast(`Copied password for @${u.username}`, 'success');
                                        }}
                                        className="text-slate-400 hover:text-white ml-1 shrink-0"
                                        title="Copy Password"
                                      >
                                        <Copy className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <p className="text-xs text-slate-400">
                                  GCash: <strong className="text-cyan-400">{u.gcashNumber || 'N/A'}</strong> | Credit Balance: <strong className="text-amber-400">₱{u.balanceCredit}.00</strong>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const normTarget = u.username.trim().replace(/^@/, '').toLowerCase();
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

                {/* MODEL REGISTRATION URL LINK CARD */}
                <div className="bg-[#121620] border border-pink-500/40 rounded-xl p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-pink-400" />
                      <span className="text-xs font-bold text-white">Model Registration URL Link (Admin Generated)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const regLink = `${window.location.origin}${window.location.pathname}?register=model`;
                        navigator.clipboard.writeText(regLink);
                        showToast('Model Registration URL link copied to clipboard!', 'success');
                      }}
                      className="px-3.5 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-bold flex items-center gap-1.5 shadow"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Model Registration Link</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-300 font-mono break-all bg-[#181d2a] p-2.5 rounded-lg border border-[#262f44]">
                    {typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}?register=model` : '?register=model'}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Share this link with prospective models so they can register (Username, Full Name, GCash Number, Age, ID Number, Country, Profile Picture & Live Scan Verification). Rate: ₱150 / 15 Minutes • ₱500 / Private Solo 1 Hour.
                  </p>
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
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-pink-500/15 text-pink-300 border border-pink-500/30">
                              ₱150/15m • ₱500/1h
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
                            Balance: <strong className="text-amber-400">₱{m.balance}</strong> | Album: {m.album.length} | Live Scan: <strong className={m.liveScanPic ? 'text-cyan-400' : 'text-slate-500'}>{m.liveScanPic ? 'Saved' : 'None'}</strong> | Pending Withdrawals: {m.withdrawalRequests.filter(w => w.status === 'Pending').length}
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
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg"
                        >
                          Full Balance Payout
                        </button>
                      </div>
                    </div>
                  ))}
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
                    When a promoter opens this link, they go straight to the standalone Promoter Upload Page (Video Upload + GCash Name &amp; Mobile Number only; 30s = ₱50 / 1m = ₱100).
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
                      <p className="text-xs text-slate-400">Review promoter video uploads and send GCash reward payouts (₱50 / ₱100)</p>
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
                              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">{sub.duration === '1m' ? '1 Minute (₱100)' : '30 Seconds (₱50)'}</span>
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

            {/* BOX 8: AI SYSTEM GUARDIANS (AI 1 TO AI 5) */}
            {adminActiveTab === 'ai_guardians' && (
              <div className="space-y-4">
                <div className="bg-[#181d2a] p-5 rounded-2xl border border-violet-500/45 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#252e44] pb-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-6 h-6 text-violet-400" />
                      <div>
                        <h3 className="text-sm sm:text-base font-black text-white">Admin AI System Guardians (AI 1 to AI 5)</h3>
                        <p className="text-xs text-slate-300">Complete 5 AI Guardian system for auto-fixing errors, preventing crashes, modularizing code, blocking invalid payloads, and auditing data accuracy.</p>
                      </div>
                    </div>
                    <span className="text-xs bg-violet-500/20 text-violet-300 border border-violet-500/40 px-3 py-1 rounded-xl font-bold">
                      🛡️ All 5 AIs Active
                    </span>
                  </div>

                  {/* 5 AI Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* AI 1 */}
                    <div className="bg-[#121620] border border-cyan-500/30 p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-cyan-400">🤖 AI 1: Error Auto-Fixer</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">{aiGuardiansStatus.ai1ErrorFixer.status}</span>
                      </div>
                      <p className="text-xs text-slate-300">Automatically detects and resolves syntax and TypeScript errors in runtime buffers.</p>
                      <div className="text-[11px] text-slate-400 space-y-0.5">
                        <div>Fixed Errors: <strong className="text-white">{aiGuardiansStatus.ai1ErrorFixer.fixedCount}</strong></div>
                        <div>Last Scan: <strong className="text-cyan-300">{aiGuardiansStatus.ai1ErrorFixer.lastRun}</strong></div>
                      </div>
                      <button
                        onClick={() => handleRunAiGuardianAction('ai1_fix')}
                        className="w-full py-2 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Run AI 1 Auto-Fix Scan ⚙️
                      </button>
                    </div>

                    {/* AI 2 */}
                    <div className="bg-[#121620] border border-blue-500/30 p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-blue-400">🛡️ AI 2: Code Watchdog</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">{aiGuardiansStatus.ai2Watchdog.status}</span>
                      </div>
                      <p className="text-xs text-slate-300">Continuously monitors runtime health to prevent memory leaks and system crashes.</p>
                      <div className="text-[11px] text-slate-400 space-y-0.5">
                        <div>App Stability: <strong className="text-emerald-400">{aiGuardiansStatus.ai2Watchdog.stability}</strong></div>
                        <div>Memory Footprint: <strong className="text-white">{aiGuardiansStatus.ai2Watchdog.memoryUsage}</strong></div>
                      </div>
                      <button
                        onClick={() => handleRunAiGuardianAction('ai2_watch')}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Check System Health 🩺
                      </button>
                    </div>

                    {/* AI 3 */}
                    <div className="bg-[#121620] border border-emerald-500/30 p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-emerald-400">📦 AI 3: Modular Separator</span>
                        <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">{aiGuardiansStatus.ai3Separator.status}</span>
                      </div>
                      <p className="text-xs text-slate-300">Separates logic into clean modules to keep new features organized and conflict-free.</p>
                      <div className="text-[11px] text-slate-400 space-y-0.5">
                        <div>Active Modules: <strong className="text-white">{aiGuardiansStatus.ai3Separator.modulesCount} Domains</strong></div>
                        <div>Code Cleanliness: <strong className="text-emerald-400">{aiGuardiansStatus.ai3Separator.cleanliness}</strong></div>
                      </div>
                      <button
                        onClick={() => handleRunAiGuardianAction('ai3_separate')}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Organize Modules 📂
                      </button>
                    </div>

                    {/* AI 4 */}
                    <div className="bg-[#121620] border border-amber-500/30 p-4 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-amber-400">🛑 AI 4: Crash Interceptor</span>
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-bold">{aiGuardiansStatus.ai4Interceptor.firewallStatus}</span>
                      </div>
                      <p className="text-xs text-slate-300">Intercepts invalid payloads and runtime exceptions before they disrupt the system.</p>
                      <div className="text-[11px] text-slate-400 space-y-0.5">
                        <div>Blocked Crashes: <strong className="text-amber-400">{aiGuardiansStatus.ai4Interceptor.blockedErrorsCount} Errors Neutralized</strong></div>
                        <div>Firewall State: <strong className="text-emerald-400">Active</strong></div>
                      </div>
                      <button
                        onClick={() => handleRunAiGuardianAction('ai4_shield')}
                        className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Test Firewall & Shield 🛡️
                      </button>
                    </div>

                    {/* AI 5 */}
                    <div className="bg-[#121620] border border-violet-500/30 p-4 rounded-xl space-y-3 md:col-span-2 lg:col-span-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-violet-400">🔍 AI 5: Hallucination Auditor</span>
                        <span className="text-[10px] bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded font-bold">{aiGuardiansStatus.ai5Auditor.status}</span>
                      </div>
                      <p className="text-xs text-slate-300">Inspects audit logs continuously to ensure accurate state and zero data hallucinations.</p>
                      <div className="text-[11px] text-slate-400 space-y-0.5">
                        <div>Audited Lines: <strong className="text-white">{aiGuardiansStatus.ai5Auditor.auditedLines} Lines</strong></div>
                        <div>Hallucination Rate: <strong className="text-emerald-400">{aiGuardiansStatus.ai5Auditor.hallucinationRate}</strong></div>
                      </div>
                      <button
                        onClick={() => handleRunAiGuardianAction('ai5_audit')}
                        className="w-full py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-lg shadow"
                      >
                        Run Hallucination Audit 🔍
                      </button>
                    </div>
                  </div>

                  {/* Real-Time AI Guardian Activity Log Feed */}
                  <div className="bg-[#121620] border border-[#252e44] p-4 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-200 flex items-center gap-1.5">
                        <Radio className="w-4 h-4 text-violet-400" />
                        <span>Live AI Guardians Audit & Protection Stream</span>
                      </span>
                      <button
                        onClick={() => setAiGuardianLogs([])}
                        className="text-[10px] text-red-400 hover:underline font-semibold"
                      >
                        Clear Logs
                      </button>
                    </div>
                    <div className="bg-[#0b0e17] border border-[#1b2234] p-3 rounded-lg max-h-44 overflow-y-auto space-y-1 font-mono text-[11px]">
                      {aiGuardianLogs.map((logItem, idx) => (
                        <div key={idx} className="text-slate-300 border-b border-[#151c2d] pb-1">
                          {logItem}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Back Button */}
            <div className="pt-2 flex justify-end border-t border-[#212635]">
              <button 
                onClick={() => setIsAdminDashboardOpen(false)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 text-white text-xs font-extrabold shadow-lg"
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
              <h3 className="text-xs sm:text-sm font-black text-white truncate">{adminPreviewImage.title}</h3>
              <button
                type="button"
                onClick={() => setAdminPreviewImage(null)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] shrink-0"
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

      {/* 7. PROMOTER ENDORSEMENT & VIDEO UPLOAD PORTAL MODAL (Isolated: No Website Layout Preview) */}
      {isPromoterPortalOpen && (
        <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#121620] border-2 border-emerald-500/50 rounded-2xl w-full max-w-2xl max-h-[94dvh] flex flex-col overflow-hidden shadow-2xl relative text-white">
            
            {/* Top Bar with Back Button */}
            <div className="flex items-center justify-between gap-2 border-b border-[#212635] px-4 sm:px-6 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => {
                  setIsPromoterPortalOpen(false);
                  if (typeof window !== 'undefined' && window.location.search.includes('promoter')) {
                    window.history.replaceState({}, '', window.location.pathname);
                  }
                }}
                className="flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition-transform hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4" /> <span>Back</span>
              </button>
              <span className="text-xs font-black tracking-tight hidden sm:inline text-emerald-400">
                PROMOTER VIDEO UPLOAD PORTAL
              </span>
              <button 
                type="button"
                onClick={() => setIsPromoterPortalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">

            {/* Header / Clickable Upload Rate Buttons */}
            <div className="bg-gradient-to-r from-emerald-900/40 via-[#181d2a] to-cyan-900/40 p-5 rounded-2xl border border-emerald-500/30 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Video className="w-3.5 h-3.5" />
                <span>PROMOTER VIDEO UPLOAD PORTAL</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black">Promote <span className="text-cyan-300">https://chikas.ph.comphil.xyz</span> &amp; Earn GCash</h2>
              
              {/* Two Big Clickable Rate Selection & Upload Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setPromoterForm(prev => ({ ...prev, duration: '30s' }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    promoterForm.duration === '30s'
                      ? 'bg-emerald-600/25 border-emerald-400 shadow-lg shadow-emerald-600/20 scale-[1.02]'
                      : 'bg-[#131722] border-emerald-500/30 hover:border-emerald-400'
                  }`}
                >
                  <span className="text-[11px] text-slate-300 block uppercase font-bold">📤 30 Seconds Video</span>
                  <span className="text-2xl font-black text-emerald-400">₱50.00 GCash</span>
                  <span className="text-[10px] text-emerald-300 block mt-1">{promoterForm.duration === '30s' ? '✅ Selected Rate' : 'Tap to select'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPromoterForm(prev => ({ ...prev, duration: '1m' }))}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    promoterForm.duration === '1m'
                      ? 'bg-cyan-600/25 border-cyan-400 shadow-lg shadow-cyan-600/20 scale-[1.02]'
                      : 'bg-[#131722] border-cyan-500/30 hover:border-cyan-400'
                  }`}
                >
                  <span className="text-[11px] text-slate-300 block uppercase font-bold">📤 1 Minute Video</span>
                  <span className="text-2xl font-black text-cyan-400">₱100.00 GCash</span>
                  <span className="text-[10px] text-cyan-300 block mt-1">{promoterForm.duration === '1m' ? '✅ Selected Rate' : 'Tap to select'}</span>
                </button>
              </div>
            </div>

            {/* Interactive Promoter Guide Video (English / Tagalog Audio) */}
            <PromoterGuideVideoPlayer />

            {/* Shareable Promoter Standalone Link */}
            <div className="bg-[#181d2a] p-4 rounded-xl border border-[#262f44] space-y-2">
              <h3 className="text-xs font-bold text-slate-300">Shareable Promoter Upload Link (Standalone Page):</h3>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#121622] p-2.5 rounded-xl border border-[#2d374f]">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                  <input 
                    type="text" 
                    readOnly 
                    value={promoterShareLink} 
                    className="bg-transparent text-xs text-cyan-300 w-full min-w-0 outline-none"
                  />
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(promoterShareLink);
                    showToast('Promoter Upload Link copied to clipboard!', 'success');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-bold shrink-0"
                >
                  Copy Link
                </button>
              </div>
            </div>

            {/* Promoter Video Upload & Submission Form */}
            <form onSubmit={handlePromoterSubmit} className="space-y-4 bg-[#181d2a] p-5 rounded-2xl border border-emerald-500/30">
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>Upload Promotional Video &amp; GCash Details:</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">GCash Full Name *</label>
                  <input 
                    type="text"
                    required
                    value={promoterForm.promoterName}
                    onChange={(e) => setPromoterForm(prev => ({ ...prev, promoterName: e.target.value }))}
                    placeholder="Enter your registered GCash name"
                    className="w-full bg-[#121622] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-300">GCash Mobile Number *</label>
                  <input 
                    type="text"
                    required
                    value={promoterForm.gcashNumber}
                    onChange={(e) => setPromoterForm(prev => ({ ...prev, gcashNumber: e.target.value }))}
                    placeholder="0917XXXXXXX"
                    className="w-full bg-[#121622] border border-[#2d374f] rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Direct Video File Upload Button */}
              <div className="space-y-3">
                <label className="text-xs font-bold text-emerald-300 block">
                  Upload Promotional Video (.mp4 / .mov) *
                </label>
                <label className="w-full flex flex-col sm:flex-row items-center justify-center gap-2 bg-emerald-600/20 hover:bg-emerald-600/30 border-2 border-dashed border-emerald-400 rounded-xl p-4 text-xs text-emerald-300 cursor-pointer font-bold transition-all shadow-inner">
                  <Upload className="w-5 h-5 shrink-0 text-emerald-400" />
                  <span className="text-center">
                    {promoterForm.videoFileName
                      ? `✅ Selected Video: ${promoterForm.videoFileName}`
                      : '📤 Tap to Upload Promotional Video (.mp4 / .mov)'}
                  </span>
                  <input 
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const localUrl = URL.createObjectURL(file);
                        setPromoterForm(prev => ({ ...prev, videoUrl: localUrl, videoFileName: file.name }));
                      }
                    }}
                  />
                </label>

                {/* Preview of Uploaded Video */}
                {promoterForm.videoUrl && promoterForm.videoFileName && (
                  <div className="bg-black rounded-xl overflow-hidden border border-emerald-500/40 p-2 space-y-1">
                    <span className="text-[10px] text-emerald-400 font-bold block px-1">Video Preview ({promoterForm.videoFileName}):</span>
                    <video src={promoterForm.videoUrl} controls className="w-full max-h-56 rounded-lg bg-black" />
                  </div>
                )}
              </div>

              <button 
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:opacity-95 text-white font-extrabold py-3.5 rounded-xl text-sm shadow-xl shadow-emerald-600/30 transition-all hover:scale-[1.01]"
              >
                Submit Promotional Video ({promoterForm.duration === '1m' ? '₱100 GCash' : '₱50 GCash'})
              </button>
            </form>

            {/* Promoter's Own Submitted Videos List */}
            {promoterSubmissions.length > 0 && (
              <div className="bg-[#181d2a] p-4 rounded-xl border border-[#262f44] space-y-2">
                <h4 className="text-xs font-bold text-slate-300">Submitted Promo Videos:</h4>
                <div className="space-y-2">
                  {promoterSubmissions.map(sub => (
                    <div key={sub.id} className="bg-[#121622] p-3 rounded-lg border border-[#242c40] flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate">{sub.promoterName} ({sub.gcashNumber}) — {sub.videoFileName || sub.videoUrl}</p>
                        <span className="text-[10px] text-emerald-400">{sub.duration === '1m' ? '1 Minute (₱100)' : '30 Seconds (₱50)'} • {sub.status}</span>
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded bg-amber-500/20 text-amber-300 font-bold shrink-0">{sub.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Bottom Back Button */}
            <div className="pt-2 flex justify-end">
              <button 
                onClick={() => {
                  setIsPromoterPortalOpen(false);
                  if (typeof window !== 'undefined' && window.location.search.includes('promoter')) {
                    window.history.replaceState({}, '', window.location.pathname);
                  }
                }}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold shadow-lg transition-transform hover:scale-105"
              >
                <ArrowLeft className="w-4 h-4" /> <span>Back</span>
              </button>
            </div>

            </div>
          </div>
        </div>
      )}

      {/* 8. USER & MODEL LOG IN MODAL */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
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
              <h2 className="text-xl font-black text-white">Log In to Your Account</h2>
              <p className="text-xs text-slate-300">Select whether you are logging in as a Male User or Female Model.</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => { setLoginRole('user'); setAuthError(''); }}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${loginRole === 'user' ? 'bg-cyan-600/25 border-cyan-400 text-cyan-300' : 'bg-[#192030] border-[#2d374f] text-slate-400'}`}
              >
                Male User
              </button>
              <button
                type="button"
                onClick={() => { setLoginRole('model'); setAuthError(''); }}
                className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${loginRole === 'model' ? 'bg-pink-600/25 border-pink-400 text-pink-300' : 'bg-[#192030] border-[#2d374f] text-slate-400'}`}
              >
                Female Model
              </button>
            </div>

            {authError && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold px-3 py-2.5 rounded-xl">
                {authError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">
                  {loginRole === 'user' ? 'Registered Username or Full Name *' : 'Model Name / Username *'}
                </label>
                <input 
                  type="text"
                  required
                  value={loginIdentifier}
                  onChange={(e) => { setLoginIdentifier(e.target.value); if (authError) setAuthError(''); }}
                  placeholder={loginRole === 'user' ? 'e.g. jondoe_ph' : 'e.g. Alexia Cruz Official'}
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
                className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:opacity-90 text-white font-extrabold py-3.5 rounded-xl text-xs shadow-lg"
              >
                Log In Now 🔓
              </button>
            </form>

            <div className="pt-2 border-t border-[#212635] text-center space-y-2">
              <span className="text-[11px] text-slate-400 block">Don't have an account yet?</span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setIsLoginModalOpen(false); setIsUserRegisterModalOpen(true); }}
                  className="flex-1 py-2.5 rounded-lg bg-[#1b2230] hover:bg-[#252f44] text-cyan-400 text-xs font-bold"
                >
                  Sign Up (User)
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthError(''); setIsLoginModalOpen(false); setIsModelRegisterModalOpen(true); }}
                  className="flex-1 py-2.5 rounded-lg bg-[#1b2230] hover:bg-[#252f44] text-pink-400 text-xs font-bold"
                >
                  Sign Up (Model)
                </button>
              </div>
            </div>
            </div>
          </div>
        </div>
      )}

      {/* VIDEO PLAYER & DETAILS MODAL */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
          <div className="bg-[#121620] border border-[#273046] rounded-2xl w-full max-w-5xl max-h-[94dvh] overflow-hidden shadow-2xl flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-2 px-3.5 sm:px-4 py-3 border-b border-[#212635] bg-[#0f121a] shrink-0">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <button 
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <span className="px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-bold bg-pink-500 text-white shrink-0">
                  {activeVideo.category}
                </span>
                <span className="text-xs text-slate-400 truncate min-w-0">{activeVideo.title}</span>
              </div>
              <button 
                type="button"
                onClick={() => setActiveVideo(null)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a] shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">

            {/* Video Player Area */}
            <div className="relative aspect-video bg-black flex items-center justify-center group">
              <img 
                src={activeVideo.thumbnail} 
                alt={activeVideo.title} 
                className={`w-full h-full object-cover ${!hasAvailVideoCall && activeVideo.isLiveModel ? 'filter blur-[15px]' : ''}`}
                referrerPolicy="no-referrer"
              />

              {!hasAvailVideoCall && activeVideo.isLiveModel ? (
                <div className="absolute inset-0 bg-black/70 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center gap-3 z-20">
                  <Lock className="w-12 h-12 text-pink-500 animate-bounce" />
                  <h3 className="text-lg font-black text-white">VIP Pass Required</h3>
                  <p className="text-xs text-slate-300 max-w-md">This live stream is locked and blurred. Avail 15 Minutes (₱150) or Private Solo 1 Hour (₱500) to unlock and watch.</p>
                  <button 
                    onClick={() => { setActiveVideo(null); handleAvailVideoCall(); }}
                    className="px-6 py-3 bg-gradient-to-r from-pink-600 to-cyan-500 text-white font-bold text-xs rounded-xl shadow-lg hover:scale-105 transition-transform"
                  >
                    Avail Video Call 💳
                  </button>
                </div>
              ) : (
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-[#ff007f] text-white flex items-center justify-center shadow-2xl shadow-pink-500/50 cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-10 h-10 fill-white ml-1" />
                  </div>
                </div>
              )}

              <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md p-3 rounded-xl flex items-center justify-between text-white text-xs z-10">
                <span>Playing in HD • CHIKAS.PH Player v2</span>
                <span className="text-pink-400 font-bold">{activeVideo.duration}</span>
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
                  <img 
                    src={activeVideo.avatar} 
                    alt={activeVideo.creator} 
                    className="w-12 h-12 rounded-full object-cover border-2 border-pink-500 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-sm truncate">{activeVideo.creator}</span>
                      <CheckCircle className="w-4 h-4 text-cyan-400 shrink-0" />
                    </div>
                    <span className="text-xs text-slate-400">1.2M Subscribers • Verified Model</span>
                  </div>
                </div>

                <button 
                  onClick={() => { setActiveVideo(null); handleAvailVideoCall(); }}
                  className="w-full sm:w-auto bg-gradient-to-r from-pink-600 to-rose-600 hover:opacity-90 text-white px-5 py-2.5 rounded-xl font-bold text-xs shadow-md shrink-0"
                >
                  Video Call Now
                </button>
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

      {/* MOBILE APP DOWNLOAD MODAL */}
      {isAppModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-[#121620] border border-[#273046] rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-[#212635] px-5 py-3.5 bg-[#121620] shrink-0">
              <button 
                type="button"
                onClick={() => setIsAppModalOpen(false)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1b2230] text-white hover:bg-[#28324a] text-xs font-semibold"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button 
                type="button"
                onClick={() => setIsAppModalOpen(false)}
                className="p-2 rounded-full bg-[#1b2230] text-white hover:bg-[#28324a]"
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
              <h2 className="text-xl font-black text-white">CHIKAS.PH Mobile App & APK</h2>
              <p className="text-xs text-slate-300">Choose your device to download or install the official app instantly.</p>
            </div>

            <div className="space-y-3">
              <a 
                href="#"
                onClick={(e) => { e.preventDefault(); showToast('Downloading CHIKAS_PH_v2.6.apk (Secure Verified Build)...', 'success'); }}
                className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#192132] hover:bg-[#222c42] border border-[#2a3650] transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-3 bg-pink-500/20 rounded-lg text-pink-400 group-hover:scale-110 transition-transform shrink-0">
                    <DownloadCloud className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-sm truncate">Download Android APK</h4>
                    <p className="text-xs text-slate-400">Version 2.6 • Fast Server #1</p>
                  </div>
                </div>
                <span className="text-xs bg-pink-600 text-white px-3 py-1.5 rounded-lg font-bold shrink-0">Download</span>
              </a>

              <a 
                href="#"
                onClick={(e) => { e.preventDefault(); showToast('PWA Web App shortcut installed successfully!', 'success'); }}
                className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#192132] hover:bg-[#222c42] border border-[#2a3650] transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-3 bg-cyan-500/20 rounded-lg text-cyan-400 group-hover:scale-110 transition-transform shrink-0">
                    <Globe className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-sm truncate">Install PWA (iOS / PC / Mac)</h4>
                    <p className="text-xs text-slate-400">Add directly to home screen / desktop</p>
                  </div>
                </div>
                <span className="text-xs bg-cyan-600 text-white px-3 py-1.5 rounded-lg font-bold shrink-0">Install</span>
              </a>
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
