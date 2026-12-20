import React from 'react';
import { Lock, User } from 'lucide-react';

export interface LiveGridModel {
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

interface LiveModelCardProps {
  model: LiveGridModel;
  cardAspectClass: string;
  isOwnModelAccount: boolean;
  isObmOfflineMode: boolean;
  hasFullFreeAccess: boolean;
  isAdminLoggedIn: boolean;
  isObmFreeUser: boolean;
  isPrivateHidden: boolean;
  isTrialCardLocked: boolean;
  hasAvailVideoCall: boolean;
  loggedInModelId: string | null;
  onSelect: (model: LiveGridModel) => void;
  onViewProfile?: (model: LiveGridModel) => void;
}

export const LiveModelCard = React.memo<LiveModelCardProps>(
  ({
    model,
    cardAspectClass,
    isOwnModelAccount,
    isObmOfflineMode,
    hasFullFreeAccess,
    isAdminLoggedIn,
    isObmFreeUser,
    isPrivateHidden,
    isTrialCardLocked,
    hasAvailVideoCall,
    loggedInModelId,
    onSelect,
    onViewProfile,
  }) => {
    const displayViewers =
      typeof model.viewersCount === 'number' && model.viewersCount > 0
        ? model.viewersCount
        : ((model.id.charCodeAt(0) * 137 + model.stageName.length * 43) % 1500) + 320;

    return (
      <div
        onClick={() => onSelect(model)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(model);
          }
        }}
        className="theme-card group rounded-xl overflow-hidden border shadow-md flex flex-col cursor-pointer min-w-0 select-none"
      >
        {/* Clean Model Photo Frame */}
        <div
          className={`relative ${cardAspectClass} bg-[#0b0e17] overflow-hidden flex items-center justify-center`}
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
            <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center">
              <User className="w-8 h-8 theme-accent-text mb-1" />
              <span className="text-[9px] text-slate-400">No Photo Yet</span>
            </div>
          )}
        </div>

        {/* Card Details & Action Button Placed Cleanly Below Model Photo */}
        <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2 min-w-0">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-1 text-[9px] sm:text-[10px]">
              <div className="flex items-center gap-1 min-w-0">
                <span
                  className={`inline-flex items-center gap-1 text-white font-bold px-1.5 py-0.5 rounded shrink-0 ${
                    isObmOfflineMode
                      ? 'bg-slate-700 text-rose-200 border border-rose-500/40'
                      : model.isOnline
                      ? 'bg-red-600'
                      : 'bg-slate-700'
                  }`}
                >
                  {!isObmOfflineMode && model.isOnline && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shrink-0" />
                  )}
                  <span>
                    {isObmOfflineMode ? 'OFFLINE' : model.isOnline ? 'ONLINE' : 'AVAIL'}
                  </span>
                </span>
                <span
                  className={`font-extrabold px-1.5 py-0.5 rounded truncate ${
                    isObmOfflineMode
                      ? 'bg-rose-950/90 text-rose-300 border border-rose-500/40'
                      : isPrivateHidden
                      ? 'bg-purple-900/95 text-purple-200 border border-purple-400/50'
                      : isTrialCardLocked
                      ? 'bg-rose-900/95 text-amber-200 border border-amber-400/50'
                      : model.isPrivate
                      ? 'bg-purple-900/95 text-purple-200 border border-purple-500/40'
                      : 'bg-yellow-500/20 text-yellow-300 border border-yellow-400/45'
                  }`}
                >
                  {isObmOfflineMode
                    ? 'Offline'
                    : isAdminLoggedIn
                    ? 'Admin Free'
                    : isObmFreeUser
                    ? 'OBM Free'
                    : isPrivateHidden
                    ? 'VIP'
                    : isTrialCardLocked
                    ? 'Locked'
                    : model.isPrivate
                    ? 'Private'
                    : 'Free Live'}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0 theme-muted font-bold tabular-nums">
                {model.countryCode && (
                  <span className="uppercase text-[9px]">{model.countryCode}</span>
                )}
                <span className="theme-accent-text">{displayViewers.toLocaleString()}</span>
              </div>
            </div>

            <div className="min-w-0">
              <h4 className="font-bold text-xs sm:text-sm truncate">{model.stageName}</h4>
              <span className="theme-card-sub text-[10px] block truncate">
                {isObmOfflineMode
                  ? 'Naka-offline muna ang live'
                  : isAdminLoggedIn
                  ? 'Admin Free Watch · Walang Bayad'
                  : isObmFreeUser
                  ? 'OBM Free Watch · Naka-Unlock'
                  : model.isPrivate
                  ? 'Register & Avail · 15M/₱150 · 1H/₱500'
                  : isTrialCardLocked
                  ? 'Register & Avail muna bago manood'
                  : hasAvailVideoCall && !loggedInModelId
                  ? '1-Day Free Live Active'
                  : 'Register & Avail to Watch'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            {onViewProfile && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewProfile(model);
                }}
                className="theme-surface border px-2 py-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 shrink-0 cursor-pointer hover:opacity-90 whitespace-nowrap"
                title={`View ${model.stageName} Profile & Account Info`}
              >
                <User className="w-3 h-3 theme-accent-text shrink-0" />
                <span>Profile</span>
              </button>
            )}

            {isOwnModelAccount ? (
              <button
                type="button"
                className="theme-cta flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] font-black truncate whitespace-nowrap"
              >
                My Account
              </button>
            ) : isObmOfflineMode ? (
              <button
                type="button"
                className="flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] font-black bg-slate-800/90 border border-rose-500/40 text-rose-300 flex items-center justify-center gap-1 shadow truncate whitespace-nowrap"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>Offline</span>
              </button>
            ) : hasFullFreeAccess ? (
              <button
                type="button"
                className="theme-cta flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] font-black shadow truncate whitespace-nowrap"
              >
                {isAdminLoggedIn || isObmFreeUser
                  ? 'Watch Free'
                  : model.isPrivate
                  ? 'Watch VIP'
                  : 'Watch Live'}
              </button>
            ) : model.isPrivate ? (
              <button
                type="button"
                className={`flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] font-black shadow truncate whitespace-nowrap ${
                  hasAvailVideoCall
                    ? 'theme-cta'
                    : 'bg-pink-600 hover:bg-pink-500 text-white'
                }`}
              >
                {hasAvailVideoCall ? 'Watch VIP' : 'Avail VIP'}
              </button>
            ) : isTrialCardLocked ? (
              <button
                type="button"
                className="theme-cta flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] font-black shadow flex items-center justify-center gap-1 truncate whitespace-nowrap"
              >
                <Lock className="w-3 h-3 shrink-0" />
                <span>Avail</span>
              </button>
            ) : (
              <button
                type="button"
                className="theme-cta flex-1 min-w-0 px-2 py-1.5 rounded-lg text-[11px] font-black shadow flex items-center justify-center gap-1 truncate whitespace-nowrap"
              >
                Watch Live
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }
);

LiveModelCard.displayName = 'LiveModelCard';
