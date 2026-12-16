import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  Coins,
  Eye,
  EyeOff,
  Gift,
  Heart,
  Lock,
  Maximize,
  Maximize2,
  MessageSquare,
  Minimize,
  Minimize2,
  Plus,
  Share2,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { HlsLivePlayer } from './HlsLivePlayer';
import { LiveStreamChat } from './LiveStreamChat';

export interface SwipeLiveVideoItem {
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
  description: string;
  isLiveModel?: boolean;
  isPrivateModel?: boolean;
  streamUrl?: string;
  countryCode?: string;
  viewersCount?: number;
}

type ScreenSizeMode = 'mini' | 'small' | 'medium' | 'full';
const SCREEN_SIZE_ORDER: ScreenSizeMode[] = ['mini', 'small', 'medium', 'full'];
const SCREEN_SIZE_LABELS: Record<ScreenSizeMode, string> = {
  mini: 'Mini',
  small: 'Maliit',
  medium: 'Sakto',
  full: 'Malaki',
};

interface SwipeableLiveViewerProps {
  activeVideo: SwipeLiveVideoItem;
  streams: SwipeLiveVideoItem[];
  onSelectVideo: (video: SwipeLiveVideoItem) => void;
  onClose: () => void;
  matchingModelTokens: number;
  userTokens: number;
  onOpenBuyTokens: () => void;
  hasLiked: boolean;
  likesCount: number;
  onLike: () => void;
  isGiftDrawerOpen: boolean;
  onToggleGiftDrawer: () => void;
  onCloseGiftDrawer: () => void;
  onSendTokens: (amount: number, creator: string) => void;
  onShare: () => void;
  chatName: string;
  chatRole: 'user' | 'model' | 'admin';
  isAuthenticated: boolean;
  latestGiftEvent: { id: string; text: string; senderName: string } | null;
  freePreviewSecondsLeft?: number | null;
  onOpenAvailModal?: () => void;
}

export const SwipeableLiveViewer: React.FC<SwipeableLiveViewerProps> = ({
  activeVideo,
  streams,
  onSelectVideo,
  onClose,
  matchingModelTokens,
  userTokens,
  onOpenBuyTokens,
  hasLiked,
  likesCount,
  onLike,
  isGiftDrawerOpen,
  onToggleGiftDrawer,
  onCloseGiftDrawer,
  onSendTokens,
  onShare,
  chatName,
  chatRole,
  isAuthenticated,
  latestGiftEvent,
  freePreviewSecondsLeft = null,
  onOpenAvailModal,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Screen size & zoom controls ("pwede lakihan at pwede liitan yung screen" + "kitang kita")
  const [screenSize, setScreenSize] = useState<ScreenSizeMode>('full');
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');
  const [videoZoom, setVideoZoom] = useState<number>(1);
  const [isBrowserFullscreen, setIsBrowserFullscreen] = useState<boolean>(false);
  const [isCleanView, setIsCleanView] = useState<boolean>(false);
  const [showChatOverlay, setShowChatOverlay] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Swipe gesture state
  const [dragOffsetY, setDragOffsetY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [swipeTransition, setSwipeTransition] = useState<'none' | 'next' | 'prev'>('none');

  const pointerStartRef = useRef<{ y: number; time: number; active: boolean }>({
    y: 0,
    time: 0,
    active: false,
  });
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartZoomRef = useRef<number>(1);
  const wheelLockUntilRef = useRef<number>(0);

  const safeStreams = streams.length > 0 ? streams : [activeVideo];
  const currentIdx = Math.max(
    0,
    safeStreams.findIndex((s) => s.id === activeVideo.id)
  );
  const hasMultiple = safeStreams.length > 1;
  const prevStream = hasMultiple
    ? safeStreams[(currentIdx - 1 + safeStreams.length) % safeStreams.length]
    : null;
  const nextStream = hasMultiple
    ? safeStreams[(currentIdx + 1) % safeStreams.length]
    : null;

  const goToModel = useCallback(
    (direction: 'next' | 'prev') => {
      if (!hasMultiple) return;
      const target = direction === 'next' ? nextStream : prevStream;
      if (!target) return;
      onCloseGiftDrawer();
      setSwipeTransition(direction);
      setDragOffsetY(0);
      setVideoZoom(1);
      onSelectVideo(target);
      window.setTimeout(() => setSwipeTransition('none'), 220);
    },
    [hasMultiple, nextStream, prevStream, onCloseGiftDrawer, onSelectVideo]
  );

  // Keyboard navigation (ArrowUp / ArrowDown to swipe models, Escape to close)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goToModel('next');
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goToModel('prev');
      } else if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goToModel, onClose]);

  useEffect(() => {
    const onFsChange = () => {
      setIsBrowserFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleBrowserFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
        setScreenSize('full');
        await containerRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback: keep viewport full mode if browser blocks native fullscreen
      setScreenSize('full');
    }
  };

  const handleShrinkScreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    const idx = SCREEN_SIZE_ORDER.indexOf(screenSize);
    if (idx > 0) {
      setScreenSize(SCREEN_SIZE_ORDER[idx - 1]);
    }
  };

  const handleEnlargeScreen = () => {
    const idx = SCREEN_SIZE_ORDER.indexOf(screenSize);
    if (idx < SCREEN_SIZE_ORDER.length - 1) {
      setScreenSize(SCREEN_SIZE_ORDER[idx + 1]);
    } else if (!document.fullscreenElement) {
      void toggleBrowserFullscreen();
    }
  };

  const adjustZoom = (delta: number) => {
    setVideoZoom((prev) => {
      const next = Math.round((prev + delta) * 100) / 100;
      return Math.min(2, Math.max(0.75, next));
    });
  };

  const shouldIgnoreGestureTarget = (target: EventTarget | null) => {
    const el = target as HTMLElement | null;
    if (!el) return false;
    return Boolean(
      el.closest('button, input, textarea, select, a, [data-no-swipe="true"]')
    );
  };

  // Touch Handlers (Vertical Swipe + Two-Finger Pinch Zoom)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDistRef.current = Math.hypot(dx, dy);
      pinchStartZoomRef.current = videoZoom;
      pointerStartRef.current.active = false;
      setIsDragging(false);
      setDragOffsetY(0);
      return;
    }
    if (e.touches.length !== 1 || shouldIgnoreGestureTarget(e.target)) return;
    pointerStartRef.current = {
      y: e.touches[0].clientY,
      time: Date.now(),
      active: true,
    };
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const scale = dist / pinchStartDistRef.current;
      const nextZoom = Math.min(2.2, Math.max(0.75, pinchStartZoomRef.current * scale));
      setVideoZoom(Math.round(nextZoom * 100) / 100);
      return;
    }
    if (!pointerStartRef.current.active || e.touches.length !== 1) return;
    const deltaY = e.touches[0].clientY - pointerStartRef.current.y;
    const clamped = Math.max(-220, Math.min(220, deltaY));
    setDragOffsetY(clamped);
  };

  const handleTouchEnd = () => {
    if (pinchStartDistRef.current) {
      pinchStartDistRef.current = null;
      return;
    }
    if (!pointerStartRef.current.active) return;
    const elapsed = Math.max(1, Date.now() - pointerStartRef.current.time);
    const velocity = Math.abs(dragOffsetY) / elapsed;
    const shouldSwitch = Math.abs(dragOffsetY) >= 60 || (Math.abs(dragOffsetY) >= 24 && velocity > 0.35);

    pointerStartRef.current.active = false;
    setIsDragging(false);

    if (shouldSwitch && hasMultiple) {
      goToModel(dragOffsetY < 0 ? 'next' : 'prev');
    } else {
      setDragOffsetY(0);
    }
  };

  // Mouse Drag Swipe for Desktop
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 || shouldIgnoreGestureTarget(e.target)) return;
    pointerStartRef.current = {
      y: e.clientY,
      time: Date.now(),
      active: true,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!pointerStartRef.current.active) return;
    const deltaY = e.clientY - pointerStartRef.current.y;
    const clamped = Math.max(-220, Math.min(220, deltaY));
    setDragOffsetY(clamped);
  };

  const handleMouseUpOrLeave = () => {
    if (!pointerStartRef.current.active) return;
    const elapsed = Math.max(1, Date.now() - pointerStartRef.current.time);
    const velocity = Math.abs(dragOffsetY) / elapsed;
    const shouldSwitch = Math.abs(dragOffsetY) >= 65 || (Math.abs(dragOffsetY) >= 28 && velocity > 0.4);

    pointerStartRef.current.active = false;
    setIsDragging(false);

    if (shouldSwitch && hasMultiple) {
      goToModel(dragOffsetY < 0 ? 'next' : 'prev');
    } else {
      setDragOffsetY(0);
    }
  };

  // Debounced Mouse Wheel Swipe
  const handleWheel = (e: React.WheelEvent) => {
    if (shouldIgnoreGestureTarget(e.target) || !hasMultiple) return;
    const now = Date.now();
    if (now < wheelLockUntilRef.current) return;
    if (Math.abs(e.deltaY) >= 35) {
      wheelLockUntilRef.current = now + 420;
      goToModel(e.deltaY > 0 ? 'next' : 'prev');
    }
  };

  const sizeIndex = SCREEN_SIZE_ORDER.indexOf(screenSize);
  const canShrink = sizeIndex > 0;
  const canEnlarge = sizeIndex < SCREEN_SIZE_ORDER.length - 1 || !isBrowserFullscreen;

  // MINI FLOATING WINDOW MODE ("Liitan" corner screen while user can browse page behind it)
  if (screenSize === 'mini') {
    return (
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="fixed bottom-4 right-4 z-50 w-48 sm:w-64 h-72 sm:h-88 rounded-2xl bg-black border border-white/25 shadow-2xl overflow-hidden flex flex-col justify-between select-none touch-none"
      >
        <div
          className="absolute inset-0 bg-black"
          style={{
            transform: `translateY(${dragOffsetY}px)`,
            transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <HlsLivePlayer
            streamUrl={activeVideo.streamUrl}
            fallbackImage={activeVideo.avatar || activeVideo.thumbnail}
            alt={activeVideo.creator}
            fitMode={fitMode}
            muted={isMuted}
            onMutedChange={setIsMuted}
            compactAudioButton
            audioButtonClassName="absolute bottom-2 left-2 z-30 w-9 h-9 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow cursor-pointer"
            videoStyle={{ transform: `scale(${videoZoom})` }}
          />
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/85 to-transparent pointer-events-none" />
        </div>

        {/* Mini Top Controls */}
        <div className="relative z-20 flex items-center justify-between gap-1 p-2">
          <div className="min-w-0 flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onCloseGiftDrawer();
                onClose();
              }}
              className="h-7 px-2 rounded-full bg-black/70 hover:bg-black/90 text-white border border-white/25 flex items-center gap-1 text-[10px] font-bold shrink-0 cursor-pointer transition-colors"
              title="Back"
              aria-label="Back"
            >
              <ArrowLeft className="w-3 h-3 text-cyan-300" />
              <span>Back</span>
            </button>
            <div className="min-w-0 flex items-center gap-1.5 bg-black/60 backdrop-blur-md rounded-full pl-1 pr-2 py-0.5 border border-white/15">
              <img
                src={activeVideo.avatar}
                alt={activeVideo.creator}
                className="w-5 h-5 rounded-full object-cover shrink-0"
                referrerPolicy="no-referrer"
              />
              <span className="text-[11px] font-bold text-white truncate">{activeVideo.creator}</span>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {typeof freePreviewSecondsLeft === 'number' && (
              <button
                type="button"
                onClick={onOpenAvailModal}
                className={`px-2 h-8 rounded-full text-[10px] font-black border flex items-center gap-1 tabular-nums cursor-pointer ${
                  freePreviewSecondsLeft <= 5
                    ? 'bg-rose-600 border-rose-300 text-white animate-pulse'
                    : 'bg-amber-500/90 border-amber-300 text-black'
                }`}
                title="15s Free Watch Timer — Mag-avail para matanggal ang oras"
              >
                <Clock className="w-3 h-3" />
                <span>{freePreviewSecondsLeft}s</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleEnlargeScreen}
              className="w-8 h-8 rounded-full bg-black/70 hover:bg-pink-600 text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
              title="Lakihan ang Screen"
              aria-label="Lakihan ang Screen"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseGiftDrawer();
                onClose();
              }}
              className="w-8 h-8 rounded-full bg-black/70 hover:bg-red-600 text-white border border-white/20 flex items-center justify-center cursor-pointer transition-colors"
              title="Close"
              aria-label="Close Live Stream"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Mini Bottom Swipe & Expand Bar */}
        <div className="relative z-20 flex items-center justify-end gap-1 p-2 mt-auto">
          {hasMultiple && (
            <>
              <button
                type="button"
                onClick={() => goToModel('prev')}
                className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                title="Previous Model"
                aria-label="Previous Model"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => goToModel('next')}
                className="w-9 h-9 rounded-full bg-black/65 hover:bg-black/90 border border-white/20 text-white flex items-center justify-center cursor-pointer"
                title="Next Model"
                aria-label="Next Model"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setScreenSize('full')}
            className="px-2.5 h-9 rounded-full bg-pink-600 hover:bg-pink-500 text-white text-[11px] font-bold cursor-pointer shadow"
            title="Full Screen"
          >
            Full
          </button>
        </div>
      </div>
    );
  }

  // FULL / MEDIUM / SMALL VIEWPORT SHELL
  const stageWrapperClass =
    screenSize === 'full'
      ? 'fixed inset-0 z-50 bg-black flex items-center justify-center'
      : 'fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4';

  const stageContainerClass =
    screenSize === 'full'
      ? 'relative w-full h-full bg-black flex flex-col justify-between overflow-hidden select-none touch-pan-x'
      : screenSize === 'medium'
      ? 'relative w-full max-w-4xl h-[82dvh] rounded-2xl border border-white/20 bg-black shadow-2xl flex flex-col justify-between overflow-hidden select-none touch-pan-x'
      : 'relative w-[90vw] max-w-md h-[62dvh] rounded-2xl border border-white/20 bg-black shadow-2xl flex flex-col justify-between overflow-hidden select-none touch-pan-x';

  return (
    <div
      className={stageWrapperClass}
      onClick={(e) => {
        if (screenSize !== 'full' && e.target === e.currentTarget) {
          onCloseGiftDrawer();
          onClose();
        }
      }}
    >
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onWheel={handleWheel}
        className={stageContainerClass}
      >
        {/* LIVE VIDEO SWIPE STAGE (with live Prev/Next peek cards while swiping) */}
        <div className="absolute inset-0 w-full h-full bg-black overflow-hidden">
          {/* Peek Previous Model Above */}
          {dragOffsetY > 12 && prevStream && (
            <div
              className="absolute inset-0 w-full h-full bg-black flex flex-col items-center justify-center pointer-events-none"
              style={{ transform: `translateY(calc(-100% + ${dragOffsetY}px))` }}
            >
              <img
                src={prevStream.avatar || prevStream.thumbnail}
                alt={prevStream.creator}
                className="w-full h-full object-contain opacity-85"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-8 px-4 py-2 rounded-full bg-black/75 border border-white/20 text-white text-xs font-bold">
                ↑ {prevStream.creator}
              </div>
            </div>
          )}

          {/* Active Model Live Video */}
          <div
            className="absolute inset-0 w-full h-full bg-black flex items-center justify-center"
            style={{
              transform: `translateY(${dragOffsetY}px)`,
              transition: isDragging
                ? 'none'
                : swipeTransition !== 'none'
                ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)'
                : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <HlsLivePlayer
              streamUrl={activeVideo.streamUrl}
              fallbackImage={activeVideo.avatar || activeVideo.thumbnail}
              alt={activeVideo.creator}
              fitMode={fitMode}
              muted={isMuted}
              onMutedChange={setIsMuted}
              showAudioToggle={false}
              videoStyle={{
                transform: `scale(${videoZoom})`,
                transformOrigin: 'center center',
              }}
            />
          </div>

          {/* Peek Next Model Below */}
          {dragOffsetY < -12 && nextStream && (
            <div
              className="absolute inset-0 w-full h-full bg-black flex flex-col items-center justify-center pointer-events-none"
              style={{ transform: `translateY(calc(100% + ${dragOffsetY}px))` }}
            >
              <img
                src={nextStream.avatar || nextStream.thumbnail}
                alt={nextStream.creator}
                className="w-full h-full object-contain opacity-85"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-8 px-4 py-2 rounded-full bg-black/75 border border-white/20 text-white text-xs font-bold">
                ↓ {nextStream.creator}
              </div>
            </div>
          )}

          {/* Measured Contrast Scrims (Hidden in Clean View so center model is completely clear) */}
          {!isCleanView && (
            <>
              <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 via-black/30 to-transparent pointer-events-none" />
              <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/85 via-black/35 to-transparent pointer-events-none" />
            </>
          )}
        </div>

        {/* CLEAN VIEW FLOATING RESTORE BAR (Only visible when UI overlays are hidden) */}
        {isCleanView ? (
          <>
            <div className="relative z-30 flex items-center justify-between gap-2 p-3 sm:p-4">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onCloseGiftDrawer();
                    onClose();
                  }}
                  className="min-h-[44px] px-3.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <ArrowLeft className="w-4 h-4 text-cyan-300" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsCleanView(false)}
                  className="min-h-[44px] px-3.5 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Eye className="w-4 h-4 text-cyan-300" />
                  <span>Show Controls</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                {typeof freePreviewSecondsLeft === 'number' && (
                  <button
                    type="button"
                    onClick={onOpenAvailModal}
                    className={`min-h-[44px] px-3 rounded-full text-xs font-black border flex items-center gap-1.5 tabular-nums cursor-pointer shadow-lg ${
                      freePreviewSecondsLeft <= 5
                        ? 'bg-rose-600 border-rose-300 text-white animate-pulse'
                        : 'bg-amber-500 border-amber-300 text-black'
                    }`}
                    title="Mag-avail para matanggal ang 15s timer"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>{freePreviewSecondsLeft}s Free</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className={`min-h-[44px] px-3 rounded-full backdrop-blur-md border text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg ${
                    isMuted
                      ? 'bg-pink-600/90 border-pink-300 text-white animate-pulse'
                      : 'bg-black/65 hover:bg-black/85 border-emerald-400/50 text-emerald-300'
                  }`}
                  title={isMuted ? 'Tap to unmute live sound' : 'Sound On (Tap to mute)'}
                  aria-label={isMuted ? 'Tap to unmute sound' : 'Mute sound'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span className="hidden sm:inline">{isMuted ? 'Sound Off' : 'Sound On'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFitMode((m) => (m === 'contain' ? 'cover' : 'contain'))}
                  className="min-h-[44px] px-3 rounded-full bg-black/65 hover:bg-black/85 backdrop-blur-md border border-white/25 text-white text-xs font-bold cursor-pointer"
                >
                  {fitMode === 'contain' ? 'Fit (Full View)' : 'Fill'}
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.25)}
                  disabled={videoZoom <= 0.75}
                  className="w-11 h-11 rounded-full bg-black/65 hover:bg-black/85 disabled:opacity-40 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer"
                  title="Zoom Out / Liitan"
                  aria-label="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.25)}
                  disabled={videoZoom >= 2}
                  className="w-11 h-11 rounded-full bg-black/65 hover:bg-black/85 disabled:opacity-40 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer"
                  title="Zoom In / Lakihan"
                  aria-label="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onCloseGiftDrawer();
                    onClose();
                  }}
                  className="w-11 h-11 rounded-full bg-black/65 hover:bg-red-600 backdrop-blur-md border border-white/25 text-white flex items-center justify-center cursor-pointer"
                  aria-label="Close Live Stream"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {hasMultiple && (
              <div className="relative z-30 mt-auto flex items-center justify-between px-4 pb-4 pointer-events-none">
                <span className="text-[11px] font-semibold text-white/80 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full tabular-nums">
                  {activeVideo.creator} · {currentIdx + 1} / {safeStreams.length.toLocaleString()}
                </span>
                <div className="flex items-center gap-2 pointer-events-auto">
                  <button
                    type="button"
                    onClick={() => goToModel('prev')}
                    className="w-11 h-11 rounded-full bg-black/65 hover:bg-black/85 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                    aria-label="Previous Model"
                  >
                    <ChevronUp className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goToModel('next')}
                    className="w-11 h-11 rounded-full bg-black/65 hover:bg-black/85 border border-white/25 text-white flex items-center justify-center cursor-pointer"
                    aria-label="Next Model"
                  >
                    <ChevronDown className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {/* TOP BAR: Back + Host Info + Screen Size Controls (Liitan / Lakihan / Fullscreen / Close) */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 pt-3 sm:pt-4">
              {/* Left: Back + Host Info */}
              <div className="flex items-center gap-2 min-w-0 max-w-[65%] sm:max-w-md">
                <button
                  type="button"
                  onClick={() => {
                    onCloseGiftDrawer();
                    onClose();
                  }}
                  className="h-10 px-3 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-xl border border-white/25 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer shadow-lg transition-colors"
                  title="Back"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-4 h-4 text-cyan-300" />
                  <span>Back</span>
                </button>
                <div className="flex items-center gap-2.5 bg-black/50 backdrop-blur-xl border border-white/15 rounded-full p-1 pr-3.5 shadow-lg min-w-0">
                  <img
                    src={activeVideo.avatar}
                    alt={activeVideo.creator}
                    className="w-9 h-9 rounded-full object-cover border-2 border-[#ff007f] shrink-0"
                    referrerPolicy="no-referrer"
                  />
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="text-xs sm:text-sm font-black text-white truncate">
                      {activeVideo.creator}
                    </span>
                    <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-200 tabular-nums whitespace-nowrap">
                    <span className="text-rose-400 font-extrabold">LIVE</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300 font-bold">
                      {matchingModelTokens} Tokens
                    </span>
                    {hasMultiple && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-white/75">
                          {currentIdx + 1}/{safeStreams.length.toLocaleString()}
                        </span>
                      </>
                    )}
                  </div>
                  </div>
                </div>
              </div>

              {/* Right: Screen Size Stepper (Liitan / Lakihan) + Buy Tokens + Close */}
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Screen Size Stepper ("pwede liitan at pwede lakihan yung screen") */}
                <div className="flex items-center bg-black/55 backdrop-blur-xl border border-white/20 rounded-full p-0.5 shadow-lg">
                  <button
                    type="button"
                    onClick={handleShrinkScreen}
                    disabled={!canShrink}
                    className="h-9 px-2.5 rounded-full hover:bg-white/15 disabled:opacity-35 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    title="Liitan ang Screen"
                    aria-label="Liitan ang Screen"
                  >
                    <Minimize2 className="w-3.5 h-3.5 text-cyan-300" />
                    <span className="hidden md:inline">Liitan</span>
                  </button>
                  <span className="px-1.5 text-[10px] font-bold text-white/80 tabular-nums hidden sm:inline whitespace-nowrap">
                    {SCREEN_SIZE_LABELS[screenSize]}
                  </span>
                  <button
                    type="button"
                    onClick={handleEnlargeScreen}
                    disabled={!canEnlarge}
                    className="h-9 px-2.5 rounded-full hover:bg-white/15 disabled:opacity-35 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                    title="Lakihan ang Screen"
                    aria-label="Lakihan ang Screen"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-pink-400" />
                    <span className="hidden md:inline">Lakihan</span>
                  </button>
                </div>

                {/* Native Fullscreen Toggle */}
                <button
                  type="button"
                  onClick={toggleBrowserFullscreen}
                  className="hidden sm:flex w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-xl border border-white/20 text-white items-center justify-center cursor-pointer shadow-lg transition-colors"
                  title={isBrowserFullscreen ? 'Exit Fullscreen' : 'True Fullscreen'}
                  aria-label={isBrowserFullscreen ? 'Exit Fullscreen' : 'True Fullscreen'}
                >
                  {isBrowserFullscreen ? (
                    <Minimize className="w-4 h-4 text-cyan-300" />
                  ) : (
                    <Maximize className="w-4 h-4 text-white" />
                  )}
                </button>

                {/* User Tokens Button */}
                <button
                  type="button"
                  onClick={onOpenBuyTokens}
                  className="flex items-center gap-1 bg-black/55 hover:bg-black/75 backdrop-blur-xl border border-amber-400/50 text-amber-300 px-2.5 sm:px-3 h-10 rounded-full text-[11px] sm:text-xs font-extrabold cursor-pointer shadow-lg transition-colors tabular-nums whitespace-nowrap"
                  title="Buy Tokens (₱10 GCash each)"
                >
                  <Coins className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{userTokens}</span>
                  <span className="bg-amber-400 text-black text-[9px] font-black px-1.5 py-0.5 rounded-full">
                    + Buy
                  </span>
                </button>

                {/* 15s Free Watch Countdown (Removed automatically once user avails) */}
                {typeof freePreviewSecondsLeft === 'number' && (
                  <button
                    type="button"
                    onClick={onOpenAvailModal}
                    className={`flex items-center gap-1.5 px-2.5 sm:px-3 h-10 rounded-full text-[11px] sm:text-xs font-black border cursor-pointer shadow-lg transition-colors tabular-nums whitespace-nowrap ${
                      freePreviewSecondsLeft <= 5
                        ? 'bg-rose-600/95 hover:bg-rose-500 border-rose-300 text-white animate-pulse'
                        : 'bg-amber-500/95 hover:bg-amber-400 border-amber-200 text-black'
                    }`}
                    title="15s libreng panonood — Mag-avail sa model para matanggal ang oras"
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{freePreviewSecondsLeft}s</span>
                    <span className="hidden md:inline font-bold">· Unlock</span>
                    <Lock className="w-3 h-3 hidden sm:inline shrink-0" />
                  </button>
                )}

                {/* Close */}
                <button
                  type="button"
                  onClick={() => {
                    onCloseGiftDrawer();
                    onClose();
                  }}
                  className="w-10 h-10 rounded-full bg-black/55 hover:bg-red-600 backdrop-blur-xl border border-white/20 text-white flex items-center justify-center cursor-pointer shadow-lg transition-colors"
                  aria-label="Close Live Stream"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* SECONDARY COMPACT TOOLBAR: Sound Toggle + Video Fit/Fill + Zoom (- / +) + Chat + Clear View */}
            <div className="relative z-20 flex items-center justify-end px-3 sm:px-5 pt-2 pointer-events-none">
              <div className="flex items-center gap-1 bg-black/60 backdrop-blur-xl border border-white/15 rounded-full px-1.5 py-1 pointer-events-auto shadow-lg overflow-x-auto scrollbar-none max-w-full">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className={`h-8 px-2.5 rounded-full text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap ${
                    isMuted
                      ? 'bg-pink-600 hover:bg-pink-500 text-white animate-pulse'
                      : 'bg-emerald-500/20 hover:bg-emerald-500/35 text-emerald-300 border border-emerald-400/40'
                  }`}
                  title={isMuted ? 'Tap to turn on live audio' : 'Live audio on (Tap to mute)'}
                  aria-label={isMuted ? 'Tap for Sound' : 'Mute Sound'}
                >
                  {isMuted ? (
                    <>
                      <VolumeX className="w-3.5 h-3.5 shrink-0" />
                      <span>Tap for Sound</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Sound</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setFitMode((m) => (m === 'contain' ? 'cover' : 'contain'))}
                  className={`h-8 px-2.5 rounded-full text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
                    fitMode === 'contain'
                      ? 'bg-cyan-500 text-black'
                      : 'text-white hover:bg-white/15'
                  }`}
                  title="Switch between Kitang-Kita (Fit uncropped) and Fill (Crop to fill)"
                >
                  {fitMode === 'contain' ? 'Fit · Kitang-Kita' : 'Fill · Edge'}
                </button>

                <button
                  type="button"
                  onClick={() => adjustZoom(-0.25)}
                  disabled={videoZoom <= 0.75}
                  className="w-8 h-8 rounded-full hover:bg-white/15 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer shrink-0"
                  title="Zoom Out (-)"
                  aria-label="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold text-white/90 tabular-nums px-1 min-w-[38px] text-center shrink-0">
                  {Math.round(videoZoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.25)}
                  disabled={videoZoom >= 2}
                  className="w-8 h-8 rounded-full hover:bg-white/15 disabled:opacity-35 text-white flex items-center justify-center cursor-pointer shrink-0"
                  title="Zoom In (+)"
                  aria-label="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowChatOverlay((v) => !v)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
                    showChatOverlay ? 'text-cyan-300 bg-white/10' : 'text-white/60 hover:text-white'
                  }`}
                  title={showChatOverlay ? 'Hide Chat' : 'Show Chat'}
                  aria-label={showChatOverlay ? 'Hide Chat' : 'Show Chat'}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsCleanView(true)}
                  className="h-8 px-2.5 rounded-full hover:bg-white/15 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                  title="Hide overlays para kitang-kita ang model"
                >
                  <EyeOff className="w-3.5 h-3.5 text-pink-300" />
                  <span className="hidden sm:inline">Clear View</span>
                </button>
              </div>
            </div>

            {/* RIGHT FLOATING ACTION RAIL + SWIPE UP/DOWN CONTROLS */}
            <div className="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-3">
              {/* Swipe Up (Previous Model) */}
              {hasMultiple && (
                <button
                  type="button"
                  onClick={() => goToModel('prev')}
                  className="w-11 h-11 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-xl border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-90 transition-transform"
                  title="Previous Model (Swipe Down / Arrow Up)"
                  aria-label="Previous Model"
                >
                  <ChevronUp className="w-5 h-5" />
                </button>
              )}

              {/* Swipe Down (Next Model) */}
              {hasMultiple && (
                <button
                  type="button"
                  onClick={() => goToModel('next')}
                  className="w-11 h-11 rounded-full bg-gradient-to-b from-pink-600 to-rose-600 hover:opacity-95 border border-pink-300/60 text-white flex items-center justify-center shadow-lg cursor-pointer active:scale-90 transition-transform"
                  title="Next Model (Swipe Up / Arrow Down)"
                  aria-label="Next Model"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
              )}

              <button
                type="button"
                onClick={onLike}
                className="flex flex-col items-center gap-0.5 group cursor-pointer"
                aria-label="Like Model"
              >
                <div
                  className={`w-11 h-11 rounded-full backdrop-blur-xl border flex items-center justify-center shadow-lg transition-transform group-active:scale-90 ${
                    hasLiked
                      ? 'bg-[#ff007f] border-pink-300 text-white'
                      : 'bg-black/50 border-white/20 text-white hover:bg-black/70'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${hasLiked ? 'fill-white' : ''}`} />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow tabular-nums">
                  {likesCount.toLocaleString()}
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleGiftDrawer}
                className="flex flex-col items-center gap-0.5 group cursor-pointer"
                aria-label="Gift Tokens"
              >
                <div
                  className={`w-11 h-11 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-400 text-black flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 group-active:scale-95 ${
                    isGiftDrawerOpen ? 'ring-2 ring-white' : ''
                  }`}
                >
                  <Gift className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-black text-amber-300 drop-shadow">Gift</span>
              </button>

              <button
                type="button"
                onClick={onShare}
                className="flex flex-col items-center gap-0.5 group cursor-pointer"
                aria-label="Share Stream"
              >
                <div className="w-11 h-11 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-xl border border-white/20 text-white flex items-center justify-center shadow-lg">
                  <Share2 className="w-4 h-4 text-white" />
                </div>
                <span className="text-[10px] font-bold text-white drop-shadow">Share</span>
              </button>
            </div>

            {/* POP-OUT GIFT TOKENS DRAWER */}
            {isGiftDrawerOpen && (
              <div
                data-no-swipe="true"
                className="relative z-30 mx-3 sm:mx-5 mb-2 max-w-lg bg-black/85 backdrop-blur-2xl border border-amber-500/45 rounded-2xl p-3.5 shadow-2xl space-y-2.5 mt-auto"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <Coins className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="text-xs font-black text-white truncate">
                      Gift Tokens to {activeVideo.creator}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-amber-300 font-bold">1 Token = ₱5 Model Value</span>
                    <button
                      type="button"
                      onClick={onCloseGiftDrawer}
                      className="text-slate-400 hover:text-white p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[1, 5, 10, 20, 50].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => onSendTokens(amount, activeVideo.creator)}
                      className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs rounded-xl shadow flex items-center gap-1 cursor-pointer active:scale-95 transition-transform"
                    >
                      <Gift className="w-3.5 h-3.5" />
                      <span>{amount}</span>
                      <span className="text-[9px] opacity-80">(₱{amount * 10})</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={onOpenBuyTokens}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-amber-300 font-bold text-xs rounded-xl border border-amber-400/40 flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Buy Tokens</span>
                  </button>
                </div>
              </div>
            )}

            {/* BOTTOM SWIPE HINT + TIKTOK LIVE CHAT */}
            <div data-no-swipe="true" className="relative z-20 w-full mt-auto">
              {showChatOverlay ? (
                <LiveStreamChat
                  roomName={activeVideo.creator}
                  currentUserName={chatName}
                  currentUserRole={chatRole}
                  isAuthenticated={isAuthenticated}
                  variant="tiktok-overlay"
                  latestGiftEvent={latestGiftEvent}
                  actionBarExtra={
                    <button
                      type="button"
                      onClick={onToggleGiftDrawer}
                      className="h-10 px-3.5 rounded-full bg-gradient-to-r from-amber-500 to-yellow-400 hover:opacity-95 text-black font-black text-xs flex items-center gap-1.5 shadow-xl shrink-0 cursor-pointer"
                    >
                      <Gift className="w-4 h-4" />
                      <span className="hidden sm:inline">Gift</span>
                    </button>
                  }
                />
              ) : (
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <span className="text-xs text-white/80 font-medium">
                    {hasMultiple
                      ? 'Swipe up or down to switch live models'
                      : activeVideo.creator}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowChatOverlay(true)}
                    className="min-h-[40px] px-3.5 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-xl border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Show Chat</span>
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
