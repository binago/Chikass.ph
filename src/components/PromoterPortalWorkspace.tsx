import React from 'react';
import { ArrowLeft, CheckCircle2, Copy, Globe, Upload, Video, Wallet, X } from 'lucide-react';
import { PromoterGuideVideoPlayer } from './PromoterGuideVideoPlayer';

export interface PromoterSubmissionItem {
  id: string;
  promoterName: string;
  gcashNumber: string;
  duration: '2m' | '6m' | '10m' | '30s' | '1m';
  reward: number;
  videoUrl: string;
  videoFileName?: string;
  status: 'Pending GCash Payout' | 'Paid';
  date: string;
}

export interface PromoterFormState {
  promoterName: string;
  gcashNumber: string;
  duration: '2m' | '6m' | '10m';
  videoUrl: string;
  videoFileName: string;
}

interface PromoterPortalWorkspaceProps {
  mode: 'standalone' | 'modal';
  promoterForm: PromoterFormState;
  setPromoterForm: React.Dispatch<React.SetStateAction<PromoterFormState>>;
  handlePromoterSubmit: (e: React.FormEvent) => void;
  promoterShareLink: string;
  promoterSubmissions: PromoterSubmissionItem[];
  getPromoterRewardAmount: (dur: string) => number;
  getPromoterDurationLabel: (dur: string) => string;
  onCopyShareLink: () => void;
  onBack?: () => void;
  onClose?: () => void;
}

const PAYOUT_TIERS: {
  id: '2m' | '6m' | '10m';
  title: string;
  amountLabel: string;
  note: string;
}[] = [
  {
    id: '2m',
    title: '2 Minutes Video',
    amountLabel: '₱360.00',
    note: 'Standard Promo Clip'
  },
  {
    id: '6m',
    title: '6 Minutes Video',
    amountLabel: '₱750.00',
    note: 'Extended Showcase'
  },
  {
    id: '10m',
    title: '10 Minutes Video',
    amountLabel: '₱1,000.00',
    note: 'Full Feature Review'
  }
];

export const PromoterPortalWorkspace: React.FC<PromoterPortalWorkspaceProps> = ({
  mode,
  promoterForm,
  setPromoterForm,
  handlePromoterSubmit,
  promoterShareLink,
  promoterSubmissions,
  getPromoterRewardAmount,
  getPromoterDurationLabel,
  onCopyShareLink,
  onBack,
  onClose
}) => {
  const selectedReward = getPromoterRewardAmount(promoterForm.duration);

  return (
    <div className="w-full max-w-6xl mx-auto bg-[#16181D] border border-[#D4AF37]/40 rounded-2xl shadow-[0_28px_80px_rgba(0,0,0,0.65)] overflow-hidden text-[#F3F4F6]">
      {/* Studio Top Bar (Clean 3-zone header: Title — Official Link — Back/Close) */}
      <header className="flex items-center justify-between gap-4 px-5 sm:px-7 py-4 bg-gradient-to-r from-[#1B1E25] via-[#20242C] to-[#191C22] border-b border-[#323741]">
        <div className="flex items-center gap-3 min-w-0">
          {mode === 'modal' && onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#252932] hover:bg-[#303540] border border-[#D4AF37]/45 text-[#E5C158] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold tracking-tight text-white truncate">
              <span className="text-[#E5C158]">CHIKAS.PH</span> Promoter Studio
            </h1>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 text-xs text-[#B5BCC9] whitespace-nowrap shrink-0">
          <span>Promote:</span>
          <span className="font-mono font-bold text-[#E5C158]">https://chikas.ph.comphil.xyz</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs text-[#9CA3AF] tabular-nums">
            <span>2m ₱360</span>
            <span aria-hidden="true">·</span>
            <span>6m ₱750</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#E5C158] font-bold">10m ₱1,000</span>
          </div>
          {mode === 'modal' && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Promoter Portal"
              className="p-2 rounded-xl bg-[#252932] hover:bg-[#313642] border border-[#363C48] text-[#D1D5DB] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>

      {/* Main Content Body */}
      <div className="p-4 sm:p-6 lg:p-8 space-y-7 bg-[#14161A]">
        {/* Hero Headline Strip */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#292D36] pb-5">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-bold tracking-wider uppercase text-[#D4AF37]">
              Official Creator &amp; Promoter Payout Portal
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight text-balance">
              Promote <span className="text-[#E5C158]">https://chikas.ph.comphil.xyz</span> &amp; Earn Instant GCash
            </h2>
            <p className="text-xs sm:text-sm text-[#A6AEBC] leading-relaxed">
              Watch the full step-by-step video guide below in Tagalog or English, choose your video length rate, and upload your promotional video with your GCash details.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#B5BCC9] shrink-0">
            <span className="font-semibold text-[#E5C158]">Direct GCash Payouts</span>
            <span aria-hidden="true">·</span>
            <span>Admin Verified</span>
          </div>
        </div>

        {/* 1. ENLARGED CINEMA VIDEO GUIDE STAGE */}
        <PromoterGuideVideoPlayer />

        {/* 2. TWO-COLUMN STUDIO WORKSPACE (LEFT: PAYOUT TIERS & LINK | RIGHT: VIDEO SUBMISSION FORM) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (5 cols): Payout Tiers + Shareable Link + Submitted Ledger */}
          <div className="lg:col-span-5 space-y-5">
            {/* Tier Selection */}
            <div className="bg-[#1B1E25] border border-[#303540] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-[#2B303B] pb-3">
                <div className="flex items-center gap-2">
                  <Wallet className="w-4 h-4 text-[#E5C158]" />
                  <h3 className="text-sm font-bold text-white">Select Video Payout Tier</h3>
                </div>
                <span className="text-xs font-semibold text-[#9CA3AF]">GCash Rate</span>
              </div>

              <div className="space-y-2.5">
                {PAYOUT_TIERS.map(tier => {
                  const active = promoterForm.duration === tier.id;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => setPromoterForm(prev => ({ ...prev, duration: tier.id }))}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#2D2615] via-[#24211A] to-[#1D1F25] border-[#D4AF37] shadow-[0_8px_24px_rgba(212,175,55,0.18)]'
                          : 'bg-[#15171C] border-[#2C313B] hover:border-[#D4AF37]/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{tier.title}</span>
                          {active && <CheckCircle2 className="w-4 h-4 text-[#E5C158] shrink-0" />}
                        </div>
                        <span className="text-xs text-[#9CA3AF] block">{tier.note}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-lg sm:text-xl font-extrabold tabular-nums block ${
                            active ? 'text-[#F3D77E]' : 'text-[#D4AF37]'
                          }`}
                        >
                          {tier.amountLabel}
                        </span>
                        <span className="text-[11px] text-[#9CA3AF] block">
                          {active ? 'Selected' : 'Tap to choose'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Shareable Standalone Promoter Link */}
            <div className="bg-[#1B1E25] border border-[#303540] rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#D4AF37]" />
                <h3 className="text-xs sm:text-sm font-bold text-white">
                  Shareable Promoter Portal Link
                </h3>
              </div>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#13151A] p-2.5 rounded-xl border border-[#2D323C]">
                <input
                  type="text"
                  readOnly
                  value={promoterShareLink}
                  className="bg-transparent text-xs text-[#E5C158] font-mono w-full min-w-0 outline-none px-1.5"
                />
                <button
                  type="button"
                  onClick={onCopyShareLink}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#282C36] hover:bg-[#343946] border border-[#D4AF37]/40 text-[#F3D77E] text-xs font-bold shrink-0 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </button>
              </div>
            </div>

            {/* Submitted Videos Ledger */}
            {promoterSubmissions.length > 0 && (
              <div className="bg-[#1B1E25] border border-[#303540] rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-[#2B303B] pb-2.5">
                  <h4 className="text-xs sm:text-sm font-bold text-white">Submitted Promo Videos</h4>
                  <span className="text-xs font-bold text-[#E5C158] tabular-nums">
                    {promoterSubmissions.length} total
                  </span>
                </div>
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {promoterSubmissions.map(sub => (
                    <div
                      key={sub.id}
                      className="bg-[#14161B] p-3.5 rounded-xl border border-[#2A2F3A] flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-0.5">
                        <p className="font-bold text-white truncate">
                          {sub.promoterName} · {sub.gcashNumber}
                        </p>
                        <p className="text-[11px] text-[#A3AAB7] truncate">
                          {getPromoterDurationLabel(sub.duration)} · {sub.videoFileName || sub.videoUrl}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] font-bold shrink-0 tabular-nums ${
                          sub.status === 'Paid' ? 'text-[#4ADE80]' : 'text-[#E5C158]'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column (7 cols): Upload Video & GCash Submission Form */}
          <form
            onSubmit={handlePromoterSubmit}
            className="lg:col-span-7 bg-[#1B1E25] border border-[#D4AF37]/35 rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#2B303B] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center shrink-0">
                  <Upload className="w-4 h-4 text-[#E5C158]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white">
                    Upload Promotional Video &amp; GCash Info
                  </h3>
                  <p className="text-xs text-[#9CA3AF]">
                    Selected rate: <span className="text-[#E5C158] font-bold tabular-nums">{getPromoterDurationLabel(promoterForm.duration)}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#D1D5DB] block">GCash Full Name *</label>
                <input
                  type="text"
                  required
                  value={promoterForm.promoterName}
                  onChange={(e) => setPromoterForm(prev => ({ ...prev, promoterName: e.target.value }))}
                  placeholder="Enter your registered GCash name"
                  className="w-full bg-[#121418] border border-[#323743] rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#D4AF37] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#D1D5DB] block">GCash Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={promoterForm.gcashNumber}
                  onChange={(e) => setPromoterForm(prev => ({ ...prev, gcashNumber: e.target.value }))}
                  placeholder="0917XXXXXXX"
                  className="w-full bg-[#121418] border border-[#323743] rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-[#6B7280] focus:outline-none focus:border-[#D4AF37] font-mono tabular-nums transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <label className="text-xs font-bold text-[#E5C158] block">
                Upload Promotional Video (.mp4 / .mov) *
              </label>
              <label className="w-full flex flex-col items-center justify-center gap-2.5 bg-[#13151A] hover:bg-[#191C22] border-2 border-dashed border-[#D4AF37]/55 hover:border-[#E5C158] rounded-xl p-7 text-xs sm:text-sm text-[#E5C158] cursor-pointer font-bold transition-all">
                <div className="w-12 h-12 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center">
                  <Video className="w-6 h-6 text-[#E5C158]" />
                </div>
                <span className="text-center text-[#F3F4F6]">
                  {promoterForm.videoFileName
                    ? `Selected Video: ${promoterForm.videoFileName}`
                    : 'Tap or Click to Upload Promotional Video (.mp4 / .mov)'}
                </span>
                <span className="text-xs font-normal text-[#9CA3AF] text-center">
                  Make sure https://chikas.ph.comphil.xyz is shown or mentioned in your video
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
                <div className="bg-black rounded-xl overflow-hidden border border-[#D4AF37]/45 p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs px-1">
                    <span className="text-[#E5C158] font-bold truncate">
                      Video Preview · {promoterForm.videoFileName}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPromoterForm(prev => ({ ...prev, videoUrl: '', videoFileName: '' }))}
                      className="text-[#9CA3AF] hover:text-white text-xs font-semibold cursor-pointer shrink-0 ml-2"
                    >
                      Remove
                    </button>
                  </div>
                  <video src={promoterForm.videoUrl} controls className="w-full max-h-72 rounded-lg bg-black" />
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58B1E] hover:brightness-105 text-[#111317] font-extrabold py-4 rounded-xl text-sm sm:text-base shadow-[0_12px_32px_rgba(212,175,55,0.28)] transition-all hover:scale-[1.005] cursor-pointer tabular-nums"
            >
              Submit Promotional Video · Earn ₱{selectedReward.toLocaleString()} GCash
            </button>
          </form>
        </div>

        {/* Footer Back button when in Modal mode */}
        {mode === 'modal' && onBack && (
          <div className="pt-2 flex justify-end border-t border-[#292D36]">
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#252932] hover:bg-[#313642] border border-[#D4AF37]/45 text-[#E5C158] text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Dashboard</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
