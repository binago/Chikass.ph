import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Lock,
  Play,
  Shuffle,
  User,
  Video,
} from 'lucide-react';
import { isLowEndDevice, isAndroidDevice } from '../utils/deviceInfo';
import { SiteDesignTheme, ThemeCardAspect } from '../themes/siteThemes';

export interface CatalogModelItem {
  id: string;
  stageName: string;
  realName: string;
  profilePic?: string;
  streamUrl?: string;
  country?: string;
  countryCode?: string;
  isOnline: boolean;
  isPrivate?: boolean;
  isExternalApi?: boolean;
  viewersCount?: number;
  tags?: string[];
}

interface NetflixHorizontalRowProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  models: CatalogModelItem[];
  cardAspect: ThemeCardAspect;
  rankedTop10?: boolean;
  emptyText?: string;
  isAdminLoggedIn: boolean;
  loggedInModelId: string | null;
  hasAvailVideoCall: boolean;
  isTrialLocked: boolean;
  isModelsOffline?: boolean;
  fallbackImage: string;
  onSelectModel: (model: CatalogModelItem) => void;
  onViewProfile?: (model: CatalogModelItem) => void;
}

const getAspectClass = (aspect: ThemeCardAspect) => {
  if (aspect === 'poster') return 'aspect-[4/5]';
  if (aspect === 'square') return 'aspect-square';
  return 'aspect-video';
};

const getDisplayViewers = (m: CatalogModelItem) =>
  typeof m.viewersCount === 'number' && m.viewersCount > 0
    ? m.viewersCount
    : ((m.id.charCodeAt(0) * 137 + m.stageName.length * 43) % 1500) + 320;

export const NetflixHorizontalRow: React.FC<NetflixHorizontalRowProps> = React.memo(({
  title,
  subtitle,
  badgeText,
  models,
  cardAspect,
  rankedTop10 = false,
  emptyText,
  isAdminLoggedIn,
  loggedInModelId,
  hasAvailVideoCall,
  isTrialLocked,
  isModelsOffline = false,
  fallbackImage,
  onSelectModel,
  onViewProfile,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSetRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<number>(0);
  const singleSetWidthRef = useRef<number>(0);
  const isHoveredRef = useRef<boolean>(false);
  const isDraggingRef = useRef<boolean>(false);
  const didDragRef = useRef<boolean>(false);
  const dragStartXRef = useRef<number>(0);
  const dragStartOffsetRef = useRef<number>(0);
  const nudgeRemainingRef = useRef<number>(0);
  const [canLoop, setCanLoop] = useState<boolean>(false);
  const useNativeLightScroll = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return isLowEndDevice() || isAndroidDevice() || window.innerWidth < 768;
  }, []);

  useEffect(() => {
    if (useNativeLightScroll) {
      setCanLoop(false);
      return;
    }
    const viewport = viewportRef.current;
    const firstSet = firstSetRef.current;
    if (!viewport || !firstSet) return;

    const measure = () => {
      const vw = viewport.clientWidth;
      const sw = firstSet.scrollWidth;
      const gapPx = vw >= 640 ? 14 : 12;
      const loopWidth = sw + gapPx;
      singleSetWidthRef.current = loopWidth;
      const shouldLoop = models.length >= 4 && sw > vw + 260;
      setCanLoop(shouldLoop);
      if (!shouldLoop) {
        offsetRef.current = 0;
        if (trackRef.current) {
          trackRef.current.style.transform = 'translate3d(0px, 0, 0)';
        }
      }
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(viewport);
    ro.observe(firstSet);
    return () => ro.disconnect();
  }, [models.length, cardAspect, rankedTop10, useNativeLightScroll]);

  const isInViewportRef = useRef<boolean>(true);

  useEffect(() => {
    if (useNativeLightScroll) return;
    const viewport = viewportRef.current;
    if (!viewport || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        isInViewportRef.current = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(viewport);
    return () => io.disconnect();
  }, [models.length, useNativeLightScroll]);

  useEffect(() => {
    if (typeof window === 'undefined' || useNativeLightScroll) return;
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    let rafId = 0;
    let lastTs = performance.now();
    let isVerticalScrolling = false;
    let scrollTimeout: number | null = null;
    const SPEED_PX_PER_SEC = 34;

    const handleVerticalScroll = () => {
      isVerticalScrolling = true;
      if (scrollTimeout !== null) window.clearTimeout(scrollTimeout);
      scrollTimeout = window.setTimeout(() => {
        isVerticalScrolling = false;
      }, 160);
    };
    window.addEventListener('scroll', handleVerticalScroll, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const isPageVisible = typeof document === 'undefined' || !document.hidden;
      const loopWidth = singleSetWidthRef.current;
      const track = trackRef.current;
      const viewport = viewportRef.current;

      if (!isVerticalScrolling && isPageVisible && isInViewportRef.current && track && viewport && loopWidth > 0) {
        if (Math.abs(nudgeRemainingRef.current) > 0.4) {
          const step = nudgeRemainingRef.current * Math.min(1, dt * 11);
          offsetRef.current += step;
          nudgeRemainingRef.current -= step;
        } else {
          nudgeRemainingRef.current = 0;
          if (canLoop && !isHoveredRef.current && !isDraggingRef.current) {
            offsetRef.current += SPEED_PX_PER_SEC * dt;
          }
        }

        if (canLoop) {
          while (offsetRef.current >= loopWidth) offsetRef.current -= loopWidth;
          while (offsetRef.current < 0) offsetRef.current += loopWidth;
        } else {
          const maxScroll = Math.max(0, (firstSetRef.current?.scrollWidth || 0) - viewport.clientWidth);
          if (offsetRef.current < 0) offsetRef.current = 0;
          if (offsetRef.current > maxScroll) offsetRef.current = maxScroll;
        }

        track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleVerticalScroll);
      if (scrollTimeout !== null) window.clearTimeout(scrollTimeout);
    };
  }, [canLoop, useNativeLightScroll]);

  if (models.length === 0 && !emptyText) return null;

  const scrollByAmount = (dir: -1 | 1) => {
    const viewport = viewportRef.current;
    const step = viewport ? Math.max(240, Math.round(viewport.clientWidth * 0.65)) : 320;
    if (useNativeLightScroll && viewport) {
      viewport.scrollBy({ left: dir * step, behavior: 'smooth' });
      return;
    }
    nudgeRemainingRef.current += dir * step;
  };

  const renderModelCardItem = (model: CatalogModelItem, idx: number, keyPrefix: string) => {
    const hasFullFreeAccess = Boolean(loggedInModelId || isAdminLoggedIn);
    const isPrivateHidden = Boolean(
      model.isPrivate && !hasAvailVideoCall && !hasFullFreeAccess
    );
    const isTrialCardLocked = Boolean(
      isTrialLocked && !isPrivateHidden && !hasFullFreeAccess
    );
    const viewers = getDisplayViewers(model);

    return (
      <div
        key={`${keyPrefix}_${title}_${model.id}`}
        onClick={() => {
          if (didDragRef.current) return;
          onSelectModel(model);
        }}
        className={`theme-card group shrink-0 border overflow-hidden cursor-pointer flex flex-col select-none ${
          rankedTop10
            ? 'w-[200px] sm:w-[238px] lg:w-[260px]'
            : cardAspect === 'poster'
            ? 'w-[154px] sm:w-[186px] lg:w-[208px]'
            : 'w-[182px] sm:w-[228px] lg:w-[258px]'
        }`}
      >
        {/* Uncovered Model Photo Frame — ZERO buttons or badges covering the model */}
        <div
          className={`${getAspectClass(
            cardAspect
          )} bg-[#09090b] overflow-hidden flex items-center justify-center`}
        >
          {model.profilePic ? (
            <img
              src={model.profilePic}
              alt={model.stageName}
              loading="lazy"
              decoding="async"
              draggable={false}
              className="theme-card-img w-full h-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-slate-400 p-3">
              <User className="w-8 h-8 theme-accent-text mb-1" />
              <span className="text-[10px]">No Photo</span>
            </div>
          )}
        </div>

        {/* Clean Info + CTA Strip Placed Strictly Below Photo */}
        <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2 min-w-0">
          <div className="flex items-start gap-2 min-w-0">
            {rankedTop10 && (
              <span className="theme-netflix-rank text-2xl sm:text-3xl font-black leading-none tabular-nums shrink-0 -mt-0.5">
                {idx + 1}
              </span>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-1 text-[10px]">
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded font-black text-white shrink-0 ${
                    isModelsOffline
                      ? 'bg-slate-700 text-rose-200 border border-rose-500/40'
                      : model.isOnline
                      ? 'bg-red-600'
                      : 'bg-slate-700'
                  }`}
                >
                  {!isModelsOffline && model.isOnline && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0" />
                  )}
                  <span>{isModelsOffline ? 'OFFLINE' : model.isOnline ? 'ONLINE' : 'AVAIL'}</span>
                </span>
                <span className="theme-muted font-bold tabular-nums truncate">
                  {model.countryCode ? `${model.countryCode.toUpperCase()} · ` : ''}
                  {viewers.toLocaleString()}
                </span>
              </div>
              <h4 className="font-black text-xs sm:text-sm truncate">{model.stageName}</h4>
              <span className="theme-card-sub text-[10px] block truncate">
                {isModelsOffline
                  ? 'Naka-offline muna ang live'
                  : isAdminLoggedIn
                  ? 'Admin Free Watch'
                  : isPrivateHidden
                  ? 'VIP Private · ₱150 / ₱500'
                  : isTrialCardLocked
                  ? 'Avail for 1-Day Live'
                  : model.isPrivate
                  ? 'VIP Unlocked'
                  : 'Free Live · Gift Tokens'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            {onViewProfile && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (didDragRef.current) return;
                  onViewProfile(model);
                }}
                className="theme-surface border px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 shrink-0 cursor-pointer hover:opacity-90 whitespace-nowrap"
                title={`View ${model.stageName} Profile & Info`}
              >
                <User className="w-3 h-3 theme-accent-text shrink-0" />
                <span>Profile</span>
              </button>
            )}
            <button
              type="button"
              className={`flex-1 min-w-0 py-1.5 px-2 rounded-lg text-[11px] font-black flex items-center justify-center gap-1 shadow cursor-pointer truncate whitespace-nowrap ${
                isModelsOffline
                  ? 'bg-slate-800/90 border border-rose-500/40 text-rose-300'
                  : isPrivateHidden || isTrialCardLocked
                  ? 'theme-surface-alt border theme-accent-text'
                  : 'theme-cta'
              }`}
            >
              {isModelsOffline ? (
                <>
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>Offline</span>
                </>
              ) : isPrivateHidden || isTrialCardLocked ? (
                <>
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>{isPrivateHidden ? 'Avail VIP' : 'Unlock'}</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current shrink-0" />
                  <span>{isAdminLoggedIn ? 'Watch Free' : 'Watch'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-2.5 min-w-0">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div className="min-w-0 flex items-baseline gap-2.5 flex-wrap">
          <h3 className="theme-heading text-base sm:text-lg lg:text-xl font-black tracking-tight truncate">
            {title}
          </h3>
          {badgeText && (
            <span
              className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded border shrink-0"
              style={{
                borderColor: 'var(--theme-accent)',
                color: 'var(--theme-accent)',
              }}
            >
              {badgeText}
            </span>
          )}
          {subtitle && (
            <span className="theme-muted text-[11px] hidden sm:inline truncate">{subtitle}</span>
          )}
        </div>

        {models.length > 2 && (
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => scrollByAmount(-1)}
              aria-label={`Scroll ${title} left`}
              className="theme-surface border w-8 h-8 rounded-lg flex items-center justify-center hover:opacity-85 cursor-pointer transition-opacity"
            >
              <ChevronLeft className="w-4 h-4 theme-accent-text" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(1)}
              aria-label={`Scroll ${title} right`}
              className="theme-surface border w-8 h-8 rounded-lg flex items-center justify-center hover:opacity-85 cursor-pointer transition-opacity"
            >
              <ChevronRight className="w-4 h-4 theme-accent-text" />
            </button>
          </div>
        )}
      </div>

      {models.length === 0 ? (
        <div className="theme-surface rounded-xl border p-4 text-xs theme-muted">{emptyText}</div>
      ) : useNativeLightScroll ? (
        <div
          ref={viewportRef}
          className="relative overflow-x-auto scrollbar-none pb-2 min-w-0 w-full [touch-action:pan-x_pan-y]"
        >
          <div className="flex gap-3 shrink-0 w-max">
            {models.map((model, idx) => renderModelCardItem(model, idx, 'mob'))}
          </div>
        </div>
      ) : (
        <div
          ref={viewportRef}
          onMouseEnter={() => {
            isHoveredRef.current = true;
          }}
          onMouseLeave={() => {
            isHoveredRef.current = false;
            isDraggingRef.current = false;
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            isDraggingRef.current = true;
            didDragRef.current = false;
            dragStartXRef.current = e.clientX;
            dragStartOffsetRef.current = offsetRef.current;
            nudgeRemainingRef.current = 0;
          }}
          onPointerMove={(e) => {
            if (!isDraggingRef.current) return;
            const dx = e.clientX - dragStartXRef.current;
            if (Math.abs(dx) > 6) {
              didDragRef.current = true;
            }
            offsetRef.current = dragStartOffsetRef.current - dx;
          }}
          onPointerUp={() => {
            isDraggingRef.current = false;
            setTimeout(() => {
              didDragRef.current = false;
            }, 60);
          }}
          onPointerCancel={() => {
            isDraggingRef.current = false;
            didDragRef.current = false;
          }}
          className="relative overflow-hidden pb-2 min-w-0 w-full touch-pan-y sm:[mask-image:linear-gradient(to_right,transparent,black_14px,black_calc(100%-14px),transparent)]"
        >
          <div
            ref={trackRef}
            className="flex gap-3 sm:gap-3.5 will-change-transform"
          >
            <div ref={firstSetRef} className="flex gap-3 sm:gap-3.5 shrink-0">
              {models.map((model, idx) => renderModelCardItem(model, idx, 'set1'))}
            </div>
            {canLoop && (
              <div className="flex gap-3 sm:gap-3.5 shrink-0" aria-hidden="true">
                {models.map((model, idx) => renderModelCardItem(model, idx, 'set2'))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

interface NetflixHeroBillboardProps {
  leadModel: CatalogModelItem | null;
  switcherModels: CatalogModelItem[];
  theme: SiteDesignTheme;
  isAdminLoggedIn: boolean;
  hasAvailVideoCall: boolean;
  isModelsOffline?: boolean;
  fallbackImage: string;
  onWatchModel: (model: CatalogModelItem) => void;
  onViewProfile?: (model: CatalogModelItem) => void;
  onAvailVideoCall: (model?: CatalogModelItem) => void;
  onOpenRandomCall: () => void;
}

export const NetflixHeroBillboard: React.FC<NetflixHeroBillboardProps> = React.memo(({
  leadModel,
  switcherModels,
  theme,
  isAdminLoggedIn,
  hasAvailVideoCall,
  isModelsOffline = false,
  fallbackImage,
  onWatchModel,
  onViewProfile,
  onAvailVideoCall,
  onOpenRandomCall,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedId(null);
  }, [leadModel?.id]);

  const activeFeature = useMemo(() => {
    if (selectedId) {
      const found = switcherModels.find((m) => m.id === selectedId);
      if (found) return found;
    }
    return leadModel || switcherModels[0] || null;
  }, [leadModel, selectedId, switcherModels]);

  if (!activeFeature) return null;

  const viewers = getDisplayViewers(activeFeature);

  return (
    <section className="theme-banner rounded-2xl border overflow-hidden shadow-2xl">
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left/Main Widescreen Spotlight Photo — 100% Uncovered */}
        <div
          onClick={() => onWatchModel(activeFeature)}
          className="lg:col-span-7 bg-[#09090b] overflow-hidden cursor-pointer group flex items-center justify-center"
        >
          <div className="w-full aspect-video lg:h-full lg:min-h-[340px] overflow-hidden">
            <img
              src={activeFeature.profilePic || fallbackImage}
              alt={activeFeature.stageName}
              className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Right Editorial Netflix Info & Control Panel (Zero Overlap on Photo) */}
        <div className="lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-black uppercase tracking-wider">
              <span className="theme-cta px-2 py-0.5 rounded">CHIKAS FEATURED</span>
              <span className="theme-accent-text truncate">
                {isModelsOffline ? 'MODEL OFFLINE' : activeFeature.isOnline ? 'LIVE NOW' : 'AVAILABLE'} · {viewers.toLocaleString()} VIEWING
              </span>
            </div>

            <h2 className="theme-heading text-2xl sm:text-3xl lg:text-4xl font-black leading-tight truncate">
              {activeFeature.stageName}
            </h2>

            <p className="theme-muted text-xs sm:text-sm leading-relaxed [text-wrap:balance]">
              {isModelsOffline
                ? 'Naka-offline muna ang live stream ng model na ito ngayon.'
                : activeFeature.isPrivate
                ? 'Exclusive VIP Private Solo Room • Book 15 Mins (₱150) or 1 Hour (₱500) + 1-Day Free Live Pass.'
                : 'Streaming live in HD with live audio & instant token gifting across CHIKAS.PH.'}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold theme-muted">
              <span>{activeFeature.country || 'Philippines / Global'}</span>
              <span aria-hidden="true">·</span>
              <span>{theme.name}</span>
              <span aria-hidden="true">·</span>
              <span>HD Live + Audio</span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onWatchModel(activeFeature)}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black flex items-center gap-2 shadow-lg cursor-pointer transition-opacity ${
                  isModelsOffline
                    ? 'bg-slate-800 border border-rose-500/40 text-rose-300'
                    : 'theme-cta hover:opacity-95'
                }`}
              >
                {isModelsOffline ? (
                  <>
                    <Lock className="w-4 h-4 shrink-0" />
                    <span>Model Offline</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current shrink-0" />
                    <span>{isAdminLoggedIn ? 'Watch Free Now' : 'Play Live Stream'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onAvailVideoCall(activeFeature)}
                className="theme-surface border px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
              >
                <Crown className="w-4 h-4 theme-accent-text shrink-0" />
                <span>{hasAvailVideoCall || isAdminLoggedIn ? 'VIP Call' : 'Avail 1-Day Pass'}</span>
              </button>

              {onViewProfile && (
                <button
                  type="button"
                  onClick={() => onViewProfile(activeFeature)}
                  className="theme-surface border px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90 whitespace-nowrap"
                >
                  <User className="w-4 h-4 theme-accent-text shrink-0" />
                  <span>View Profile</span>
                </button>
              )}

              <button
                type="button"
                onClick={onOpenRandomCall}
                className="theme-surface-alt border px-3 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:opacity-90"
                title="Random Live Video Call"
              >
                <Shuffle className="w-3.5 h-3.5 theme-accent-text shrink-0" />
                <span className="hidden sm:inline">Random</span>
              </button>
            </div>

            {/* Netflix Billboard Queue Switcher */}
            {switcherModels.length > 1 && (
              <div className="pt-2 border-t space-y-1.5" style={{ borderColor: 'var(--theme-border)' }}>
                <span className="theme-muted text-[10px] font-bold uppercase tracking-wider block">
                  Up Next on Spotlight
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {switcherModels.slice(0, 4).map((item) => {
                    const isActive = item.id === activeFeature.id;
                    return (
                      <button
                        key={`bb_sw_${item.id}`}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className={`rounded-lg overflow-hidden border text-left cursor-pointer transition-all ${
                          isActive ? 'ring-2 ring-yellow-400 border-yellow-400' : 'opacity-75 hover:opacity-100'
                        }`}
                        style={!isActive ? { borderColor: 'var(--theme-border)' } : undefined}
                      >
                        <div className="aspect-video bg-black overflow-hidden">
                          <img
                            src={item.profilePic || fallbackImage}
                            alt={item.stageName}
                            className="w-full h-full object-cover object-top"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="px-1.5 py-1 theme-surface-alt">
                          <span className="text-[9px] font-bold block truncate">{item.stageName}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});

interface NetflixBentoStageProps {
  spotlightLead: CatalogModelItem | null;
  miniFeatures: CatalogModelItem[];
  isAdminLoggedIn: boolean;
  hasAvailVideoCall: boolean;
  isModelsOffline?: boolean;
  fallbackImage: string;
  onSelectModel: (model: CatalogModelItem) => void;
  onViewProfile?: (model: CatalogModelItem) => void;
  onAvailVideoCall: (model?: CatalogModelItem) => void;
}

export const NetflixBentoStage: React.FC<NetflixBentoStageProps> = React.memo(({
  spotlightLead,
  miniFeatures,
  isAdminLoggedIn,
  hasAvailVideoCall,
  isModelsOffline = false,
  fallbackImage,
  onSelectModel,
  onViewProfile,
  onAvailVideoCall,
}) => {
  if (!spotlightLead) return null;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
      <div
        onClick={() => onSelectModel(spotlightLead)}
        className="lg:col-span-6 theme-card border overflow-hidden cursor-pointer group flex flex-col min-w-0"
      >
        <div className="aspect-video bg-black overflow-hidden">
          <img
            src={spotlightLead.profilePic || fallbackImage}
            alt={spotlightLead.stageName}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <span className="theme-accent-text text-[10px] font-black uppercase tracking-wider block">
              Main Bento Live Stage
            </span>
            <h3 className="theme-heading text-lg sm:text-xl font-black truncate">
              {spotlightLead.stageName}
            </h3>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onViewProfile && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewProfile(spotlightLead);
                }}
                className="theme-surface border px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer hover:opacity-90"
              >
                <User className="w-3.5 h-3.5 theme-accent-text" />
                <span>Profile</span>
              </button>
            )}
            <span className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 flex items-center gap-1.5 ${
              isModelsOffline ? 'bg-slate-800 border border-rose-500/40 text-rose-300' : 'theme-cta'
            }`}>
              {isModelsOffline ? <Lock className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isModelsOffline ? 'Model Offline' : isAdminLoggedIn ? 'Watch Free' : 'Watch Live'}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 grid grid-cols-2 lg:grid-cols-1 gap-3 min-w-0">
        {miniFeatures.slice(0, 2).map((item, idx) => (
          <div
            key={`bento_mini_${item.id}`}
            onClick={() => onSelectModel(item)}
            className="theme-card border overflow-hidden cursor-pointer group flex flex-col justify-between min-w-0"
          >
            <div className="aspect-video bg-black overflow-hidden">
              <img
                src={item.profilePic || fallbackImage}
                alt={item.stageName}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-2.5 flex items-center justify-between gap-2 min-w-0">
              <div className="min-w-0">
                <span className="theme-accent-text text-[9px] font-black uppercase block">
                  Pick #{idx + 2}
                </span>
                <span className="text-xs font-black truncate block">{item.stageName}</span>
              </div>
              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black shrink-0 ${
                isModelsOffline ? 'bg-slate-800 border border-rose-500/40 text-rose-300' : 'theme-cta'
              }`}>
                {isModelsOffline ? 'Offline' : 'Play'}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="lg:col-span-3 theme-banner border rounded-2xl p-4 flex flex-col justify-between gap-4 min-w-0">
        <div className="space-y-2 min-w-0">
          <span className="theme-cta px-2 py-0.5 rounded text-[10px] font-black uppercase inline-block">
            VIP Solo Pass
          </span>
          <h3 className="theme-heading text-lg sm:text-xl font-black leading-snug [text-wrap:balance]">
            15 Mins (₱150) or 1 Hour Private Solo (₱500)
          </h3>
          <p className="theme-muted text-xs leading-relaxed">
            Instant 1-Day Free Live across all live &amp; private models with full HD live video &amp; audio.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onAvailVideoCall()}
          className="theme-cta w-full py-2.5 px-4 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 shadow cursor-pointer"
        >
          <Video className="w-4 h-4 shrink-0" />
          <span>{isAdminLoggedIn ? 'Admin Free Watch' : hasAvailVideoCall ? 'Start VIP Call' : 'Avail VIP Now'}</span>
        </button>
      </div>
    </section>
  );
});

interface NetflixEditorialSplitProps {
  spotlights: CatalogModelItem[];
  isModelsOffline?: boolean;
  fallbackImage: string;
  onSelectModel: (model: CatalogModelItem) => void;
  onViewProfile?: (model: CatalogModelItem) => void;
}

export const NetflixEditorialSplit: React.FC<NetflixEditorialSplitProps> = React.memo(({
  spotlights,
  isModelsOffline = false,
  fallbackImage,
  onSelectModel,
  onViewProfile,
}) => {
  if (spotlights.length < 2) return null;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {spotlights.slice(0, 2).map((spot, idx) => (
        <div
          key={`ed_${spot.id}`}
          onClick={() => onSelectModel(spot)}
          className="theme-card overflow-hidden border cursor-pointer group flex flex-col min-w-0"
        >
          <div className="aspect-video bg-black overflow-hidden">
            <img
              src={spot.profilePic || fallbackImage}
              alt={spot.stageName}
              loading="lazy"
              decoding="async"
              className="theme-card-img w-full h-full object-cover object-top"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="p-4 flex flex-wrap items-center justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <span className="theme-accent-text text-[11px] font-black block truncate">
                0{idx + 1}. {isModelsOffline ? 'Model Offline' : 'Magazine Feature'} · {spot.countryCode?.toUpperCase() || 'PH'} ·{' '}
                {getDisplayViewers(spot).toLocaleString()} {isModelsOffline ? 'offline' : 'live'}
              </span>
              <h3 className="theme-heading text-lg sm:text-xl font-black truncate">
                {spot.stageName}
              </h3>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {onViewProfile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewProfile(spot);
                  }}
                  className="theme-surface border px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer hover:opacity-90"
                >
                  <User className="w-3.5 h-3.5 theme-accent-text" />
                  <span>Profile</span>
                </button>
              )}
              <span className={`px-4 py-2 rounded-xl text-xs font-black shrink-0 flex items-center gap-1.5 ${
                isModelsOffline ? 'bg-slate-800 border border-rose-500/40 text-rose-300' : 'theme-cta'
              }`}>
                {isModelsOffline ? <Lock className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                <span>{isModelsOffline ? 'Model Offline' : 'Watch Live'}</span>
              </span>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
});
