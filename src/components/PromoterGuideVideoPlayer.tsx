import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle,
  Copy,
  Globe,
  Maximize2,
  Play,
  Share2,
  Sparkles,
  Video,
  Wallet
} from 'lucide-react';

type GuideLang = 'tl' | 'en';

const PROMOTE_WEBSITE_URL = 'https://chikas.ph.comphil.xyz';

interface GuideStep {
  id: number;
  ratio: number;
  badge: { tl: string; en: string };
  title: { tl: string; en: string };
  description: { tl: string; en: string };
}

const GUIDE_STEPS: GuideStep[] = [
  {
    id: 0,
    ratio: 0,
    badge: { tl: 'Intro · Kita', en: 'Intro · Payouts' },
    title: {
      tl: 'I-promote ang chikas.ph.comphil.xyz',
      en: 'Promote chikas.ph.comphil.xyz'
    },
    description: {
      tl: 'Pumili ng 2 mins (₱360), 6 mins (₱750), o 10 mins (₱1,000) promo video na nagpo-promote sa https://chikas.ph.comphil.xyz.',
      en: 'Choose a 2 mins (₱360), 6 mins (₱750), or 10 mins (₱1,000) promo video promoting https://chikas.ph.comphil.xyz.'
    }
  },
  {
    id: 1,
    ratio: 0.21,
    badge: { tl: '01 · Video', en: '01 · Record' },
    title: {
      tl: 'Gumawa ng Video Para sa Site',
      en: 'Record a Promo Video'
    },
    description: {
      tl: 'Ipakita ang link na https://chikas.ph.comphil.xyz at ipakilala ang verified live models.',
      en: 'Show https://chikas.ph.comphil.xyz in your video and showcase verified live models.'
    }
  },
  {
    id: 2,
    ratio: 0.39,
    badge: { tl: '02 · Models', en: '02 · Models' },
    title: {
      tl: 'I-promote ang Model & Rates',
      en: 'Highlight Models & Rates'
    },
    description: {
      tl: 'Imbitahan sila sa https://chikas.ph.comphil.xyz (1-on-1 Live Video Call: ₱150 / 15m o ₱500 / 1h via GCash QR).',
      en: 'Direct viewers to https://chikas.ph.comphil.xyz (1-on-1 Live Video Call: ₱150 / 15m or ₱500 / 1h via GCash QR).'
    }
  },
  {
    id: 3,
    ratio: 0.62,
    badge: { tl: '03 · Share', en: '03 · Share' },
    title: {
      tl: 'I-post Kasama ang Website Link',
      en: 'Post Socials With the Link'
    },
    description: {
      tl: 'I-post sa TikTok, Facebook Reels, IG, o Telegram at ilagay sa caption/bio ang https://chikas.ph.comphil.xyz.',
      en: 'Share on TikTok, Facebook Reels, IG, or Telegram with https://chikas.ph.comphil.xyz in your caption or bio.'
    }
  },
  {
    id: 4,
    ratio: 0.80,
    badge: { tl: '04 · GCash', en: '04 · Payout' },
    title: {
      tl: 'Mag-upload & Kunin ang GCash',
      en: 'Upload & Receive GCash'
    },
    description: {
      tl: 'Piliin ang rate (2m ₱360 / 6m ₱750 / 10m ₱1,000), ilagay ang GCash Full Name, GCash Number, at video file sa ibaba para makuha ang payout.',
      en: 'Select your tier (2m ₱360 / 6m ₱750 / 10m ₱1,000), enter your GCash Full Name, Mobile Number, and upload your video below to get paid.'
    }
  }
];

export const PromoterGuideVideoPlayer: React.FC = () => {
  const [lang, setLang] = useState<GuideLang>('tl');
  const [activeStep, setActiveStep] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const videoSrc =
    lang === 'tl' ? '/videos/promoter-guide-tl.mp4' : '/videos/promoter-guide-en.mp4';

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.load();
    setActiveStep(0);
    setIsPlaying(false);
  }, [lang]);

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    const progress = vid.currentTime / vid.duration;
    let matched = 0;
    for (let i = GUIDE_STEPS.length - 1; i >= 0; i--) {
      if (progress >= GUIDE_STEPS[i].ratio - 0.02) {
        matched = i;
        break;
      }
    }
    setActiveStep(matched);
  };

  const handleSwitchLang = (nextLang: GuideLang) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    setTimeout(() => {
      const vid = videoRef.current;
      if (vid) {
        vid.play().catch(() => {});
      }
    }, 120);
  };

  const handleJumpStep = (idx: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    const totalDur = vid.duration || duration || 95;
    vid.currentTime = totalDur * GUIDE_STEPS[idx].ratio;
    setActiveStep(idx);
    vid.play().catch(() => {});
  };

  const handleCopyPromoteUrl = () => {
    navigator.clipboard?.writeText(PROMOTE_WEBSITE_URL);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const handleFullscreen = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.requestFullscreen) {
      vid.requestFullscreen().catch(() => {});
    }
  };

  const renderStepIcon = (idx: number, active: boolean) => {
    const cls = active ? 'w-4 h-4 text-[#E5C158] shrink-0' : 'w-4 h-4 text-[#9CA3AF] shrink-0';
    if (idx === 0) return <Sparkles className={cls} />;
    if (idx === 1) return <Video className={cls} />;
    if (idx === 2) return <CheckCircle className={cls} />;
    if (idx === 3) return <Share2 className={cls} />;
    return <Wallet className={cls} />;
  };

  return (
    <section
      aria-label="Promoter Video Tutorial Stage"
      className="bg-[#1A1D23] border border-[#D4AF37]/35 rounded-2xl overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.55)]"
    >
      {/* Top Cinema Control Bar (Gold & Charcoal Gray) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-gradient-to-r from-[#1D2027] via-[#22262E] to-[#1A1D23] border-b border-[#323741]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D4AF37]/25 to-[#8C6D1F]/15 border border-[#D4AF37]/50 flex items-center justify-center shrink-0">
            <Video className="w-5 h-5 text-[#E5C158]" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#F5F6F8] tracking-tight truncate">
              {lang === 'tl'
                ? 'Promoter Video Guide — Paano Mag-promote & Kumita'
                : 'Promoter Video Guide — How to Promote & Earn'}
            </h3>
            <p className="text-xs text-[#A3AAB7] truncate">
              {lang === 'tl'
                ? 'Malinaw na step-by-step tutorial sa Tagalog o English'
                : 'Step-by-step video tutorial in Tagalog or English'}
            </p>
          </div>
        </div>

        {/* Audio Language Switcher + Fullscreen */}
        <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
          <div className="flex items-center gap-1 bg-[#121418] p-1 rounded-xl border border-[#343944]">
            <Globe className="w-3.5 h-3.5 text-[#D4AF37] ml-2 mr-1 shrink-0" />
            <button
              type="button"
              onClick={() => handleSwitchLang('tl')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                lang === 'tl'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B58B1E] text-[#111317] shadow-md'
                  : 'text-[#B5BCC9] hover:text-white hover:bg-[#232730]'
              }`}
            >
              Tagalog
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLang('en')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#B58B1E] text-[#111317] shadow-md'
                  : 'text-[#B5BCC9] hover:text-white hover:bg-[#232730]'
              }`}
            >
              English
            </button>
          </div>

          <button
            type="button"
            onClick={handleFullscreen}
            title={lang === 'tl' ? 'Palakihin ang Video' : 'Fullscreen Video'}
            className="p-2.5 rounded-xl bg-[#121418] hover:bg-[#262A33] border border-[#343944] hover:border-[#D4AF37]/60 text-[#E5C158] transition-colors cursor-pointer shrink-0"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Large Cinema Video Viewport + Official Promote Link Bar */}
      <div className="p-4 sm:p-6 bg-[#13151A] space-y-4">
        {/* Large Widescreen Cinema Frame */}
        <div className="relative w-full aspect-video min-h-[240px] sm:min-h-[380px] lg:min-h-[500px] rounded-xl overflow-hidden bg-black border border-[#D4AF37]/40 shadow-[0_16px_48px_rgba(0,0,0,0.7)]">
          <video
            ref={videoRef}
            key={lang}
            src={videoSrc}
            poster={
              lang === 'tl'
                ? '/videos/promoter-guide-poster.jpg'
                : '/videos/promoter-guide-en-poster.jpg'
            }
            controls
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={handleTimeUpdate}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            className="w-full h-full object-contain bg-black"
          />

          {!isPlaying && (
            <button
              type="button"
              onClick={() => videoRef.current?.play().catch(() => {})}
              className="absolute top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E5C158] via-[#D4AF37] to-[#B58B1E] hover:brightness-105 text-[#111317] text-xs font-extrabold shadow-xl transition-transform hover:scale-[1.03] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-[#111317]" />
              <span>{lang === 'tl' ? 'I-play ang Video' : 'Play Video Guide'}</span>
            </button>
          )}
        </div>

        {/* Official Website Link Strip */}
        <div className="bg-[#1C1F26] border border-[#343944] rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 min-w-0">
            <span className="text-xs font-semibold text-[#A3AAB7] shrink-0">
              {lang === 'tl' ? 'Official Website na Ipopromote:' : 'Official Website to Promote:'}
            </span>
            <span className="text-sm font-bold text-[#E5C158] break-all font-mono">
              {PROMOTE_WEBSITE_URL}
            </span>
          </div>
          <button
            type="button"
            onClick={handleCopyPromoteUrl}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#272B34] hover:bg-[#323743] border border-[#D4AF37]/45 text-[#F3D77E] text-xs font-bold shrink-0 cursor-pointer transition-colors whitespace-nowrap"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5 text-[#E5C158]" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedUrl ? (lang === 'tl' ? 'Na-copy na!' : 'Copied!') : 'Copy Website Link'}</span>
          </button>
        </div>

        {/* Interactive 5-Chapter Step Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {GUIDE_STEPS.map((step, idx) => {
            const isCurrent = activeStep === idx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleJumpStep(idx)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-gradient-to-b from-[#2A2518] to-[#1D1E22] border-[#D4AF37] shadow-[0_6px_20px_rgba(212,175,55,0.16)]'
                    : 'bg-[#1A1D24] border-[#2E333D] hover:border-[#D4AF37]/50'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {renderStepIcon(idx, isCurrent)}
                  <span
                    className={`text-[11px] font-bold tracking-tight ${
                      isCurrent ? 'text-[#E5C158]' : 'text-[#9CA3AF]'
                    }`}
                  >
                    {step.badge[lang]}
                  </span>
                </div>
                <p className="text-xs font-bold text-[#F3F4F6] leading-snug line-clamp-2">
                  {step.title[lang]}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Step Detailed Caption */}
        <div className="bg-[#1A1D24] border border-[#2E333D] rounded-xl px-4 py-3 flex items-start gap-3">
          {renderStepIcon(activeStep, true)}
          <div className="text-xs sm:text-sm text-[#D1D5DB] leading-relaxed break-words">
            <span className="font-bold text-[#E5C158] mr-2">
              {GUIDE_STEPS[activeStep].badge[lang]} — {GUIDE_STEPS[activeStep].title[lang]}:
            </span>
            <span>{GUIDE_STEPS[activeStep].description[lang]}</span>
          </div>
        </div>
      </div>
    </section>
  );
};
