import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle,
  Copy,
  Globe,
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
    badge: { tl: 'Intro & Kita', en: 'Intro & Payouts' },
    title: {
      tl: 'I-promote ang https://chikas.ph.comphil.xyz',
      en: 'Promote https://chikas.ph.comphil.xyz'
    },
    description: {
      tl: 'Pumili ng 30s (₱50) o 1m (₱100) promo video na nagpo-promote sa https://chikas.ph.comphil.xyz.',
      en: 'Choose a 30s (₱50) or 1m (₱100) promo video promoting https://chikas.ph.comphil.xyz.'
    }
  },
  {
    id: 1,
    ratio: 0.21,
    badge: { tl: 'Step 1', en: 'Step 1' },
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
    badge: { tl: 'Step 2', en: 'Step 2' },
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
    badge: { tl: 'Step 3', en: 'Step 3' },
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
    badge: { tl: 'Step 4', en: 'Step 4' },
    title: {
      tl: 'Mag-upload & Kunin ang GCash',
      en: 'Upload & Receive GCash'
    },
    description: {
      tl: 'Ilagay ang GCash Full Name, GCash Number, at video file sa ibaba para matanggap ang payout.',
      en: 'Enter your GCash Full Name, GCash Mobile Number, and upload your video below to get paid.'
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
    const totalDur = vid.duration || duration || 45;
    vid.currentTime = totalDur * GUIDE_STEPS[idx].ratio;
    setActiveStep(idx);
    vid.play().catch(() => {});
  };

  const handleCopyPromoteUrl = () => {
    navigator.clipboard?.writeText(PROMOTE_WEBSITE_URL);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  const renderStepIcon = (idx: number) => {
    if (idx === 0) return <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    if (idx === 1) return <Video className="w-3.5 h-3.5 text-pink-400 shrink-0" />;
    if (idx === 2) return <CheckCircle className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    if (idx === 3) return <Share2 className="w-3.5 h-3.5 text-violet-400 shrink-0" />;
    return <Wallet className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
  };

  return (
    <div className="bg-[#0e131d] border border-emerald-500/45 rounded-2xl overflow-hidden shadow-xl">
      {/* Header + Language Toggle (Tagalog / English) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 bg-[#151c2b] border-b border-[#242e44]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
            <Video className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-white truncate">
              {lang === 'tl'
                ? 'Video Guide: Paano I-promote ang Model & Kumita'
                : 'Video Guide: How to Promote Models & Earn'}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-slate-300 truncate">
              {lang === 'tl'
                ? 'Panoorin at pakinggan ang step-by-step na gabay sa Tagalog o English'
                : 'Watch and listen to the step-by-step promoter video guide'}
            </p>
          </div>
        </div>

        {/* Language Toggle Buttons */}
        <div className="flex items-center gap-1 bg-[#0b0f18] p-1 rounded-xl border border-[#28344d] shrink-0 self-start sm:self-auto">
          <Globe className="w-3.5 h-3.5 text-cyan-400 ml-1.5 mr-0.5 shrink-0" />
          <button
            type="button"
            onClick={() => handleSwitchLang('tl')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
              lang === 'tl'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-[#1a2234]'
            }`}
          >
            Tagalog
          </button>
          <button
            type="button"
            onClick={() => handleSwitchLang('en')}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition-all cursor-pointer ${
              lang === 'en'
                ? 'bg-cyan-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-[#1a2234]'
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* Real HTML5 Video Player + Website Link to Promote */}
      <div className="p-3 sm:p-4 bg-[#090d14] space-y-3">
        {/* Official Website Link to Promote */}
        <div className="bg-[#111928] border border-cyan-500/40 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[10px] font-black uppercase tracking-wider text-cyan-400 block">
              {lang === 'tl'
                ? 'Official Website Link na Ipopromote:'
                : 'Official Website Link to Promote:'}
            </span>
            <p className="text-xs sm:text-sm font-black text-white break-all">{PROMOTE_WEBSITE_URL}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyPromoteUrl}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold shrink-0 cursor-pointer transition-colors"
          >
            {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>
              {copiedUrl
                ? lang === 'tl'
                  ? 'Na-copy na!'
                  : 'Copied!'
                : lang === 'tl'
                  ? 'Copy Website Link'
                  : 'Copy Website Link'}
            </span>
          </button>
        </div>

        <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-black border border-[#28344d] shadow-2xl">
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
              className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/95 hover:bg-emerald-500 text-white text-[11px] font-extrabold shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              <span>{lang === 'tl' ? 'I-play ang Video' : 'Play Video Guide'}</span>
            </button>
          )}
        </div>

        {/* Interactive Step-by-Step Chapters */}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
          {GUIDE_STEPS.map((step, idx) => {
            const isCurrent = activeStep === idx;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleJumpStep(idx)}
                className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                  isCurrent
                    ? 'bg-emerald-950/60 border-emerald-400 shadow-md'
                    : 'bg-[#121826] border-[#232d42] hover:border-cyan-400/60'
                }`}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  {renderStepIcon(idx)}
                  <span
                    className={`text-[10px] font-black uppercase tracking-wide ${
                      isCurrent ? 'text-emerald-300' : 'text-cyan-300'
                    }`}
                  >
                    {step.badge[lang]}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-white leading-snug line-clamp-2">
                  {step.title[lang]}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Step Detailed Explanation */}
        <div className="bg-[#121826] border border-[#232d42] rounded-xl px-3.5 py-2.5 flex items-start gap-2.5">
          {renderStepIcon(activeStep)}
          <div className="text-xs text-slate-200 leading-relaxed break-words">
            <span className="font-black text-white mr-1.5">
              {GUIDE_STEPS[activeStep].badge[lang]} — {GUIDE_STEPS[activeStep].title[lang]}:
            </span>
            <span className="text-slate-300">{GUIDE_STEPS[activeStep].description[lang]}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
