import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle,
  Globe,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Video,
  Volume2,
  VolumeX,
  Wallet
} from 'lucide-react';

type GuideLang = 'en' | 'tl';

interface GuideScene {
  id: number;
  durationSec: number;
  badge: { en: string; tl: string };
  title: { en: string; tl: string };
  highlights: { en: string[]; tl: string[] };
  narration: { en: string; tl: string };
  accentClass: string;
}

const GUIDE_SCENES: GuideScene[] = [
  {
    id: 1,
    durationSec: 12,
    badge: {
      en: 'STEP 1 • CHOOSE PAYOUT LENGTH',
      tl: 'HAKBANG 1 • PUMILI NG VIDEO LENGTH'
    },
    title: {
      en: 'Pick 30 Seconds (₱50) or 1 Minute (₱100)',
      tl: 'Pumili ng 30 Seconds (₱50) o 1 Minute (₱100)'
    },
    highlights: {
      en: [
        'Record a clear, high-energy promo clip (30s or 1m)',
        '30 Seconds Promo Video = ₱50.00 GCash Payout',
        '1 Minute Promo Video = ₱100.00 GCash Payout'
      ],
      tl: [
        'Mag-record ng malinaw at nakaka-engganyong promo video (30s o 1m)',
        '30 Seconds Promo Video = ₱50.00 GCash Payout',
        '1 Minute Promo Video = ₱100.00 GCash Payout'
      ]
    },
    narration: {
      en: 'Welcome to the Promoter Video Guide. First, choose your video duration: earn fifty pesos GCash for a thirty-second promo video, or one hundred pesos GCash for a one-minute promo video.',
      tl: 'Maligayang pagdating sa gabay ng promoter. Una, pumili ng haba ng video: kumita ng singkwenta pesos sa GCash para sa tatlumpung segundong video, o isang daang pesos sa GCash para sa isang minutong promo video.'
    },
    accentClass: 'from-emerald-600/30 via-[#151c2c] to-cyan-600/25'
  },
  {
    id: 2,
    durationSec: 15,
    badge: {
      en: 'STEP 2 • HOW TO PROMOTE MODELS',
      tl: 'HAKBANG 2 • PAANO IPROMOTE ANG MGA MODEL'
    },
    title: {
      en: 'Highlight Live Models & Affordable Rates',
      tl: 'Ipakilala ang Live Models at Abot-Kayang Rates'
    },
    highlights: {
      en: [
        'Tell viewers they can talk 1-on-1 with verified live models',
        'Mention rates: ₱150 for 15 Minutes • ₱500 for 1 Hour Solo',
        'Explain quick GCash QR cash-in so new users join fast'
      ],
      tl: [
        'Sabihin sa viewers na pwede silang makipag-video call 1-on-1 sa verified models',
        'Banggitin ang rates: ₱150 para sa 15 Minutes • ₱500 para sa 1 Hour Solo',
        'Ipaliwanag ang madaling GCash QR cash-in para mabilis makasali ang bagong users'
      ]
    },
    narration: {
      en: 'Next, introduce the live models clearly in your video. Tell viewers they can enjoy one-on-one live video calls starting at one hundred fifty pesos for fifteen minutes, or five hundred pesos for one hour private solo, with fast GCash QR top-up.',
      tl: 'Pangalawa, ipakilala nang maayos ang mga live model sa iyong video. Sabihin sa manonood na pwedeng mag-one-on-one live video call sa halagang isang daan at limampung pesos para sa labinlimang minuto, o limang daang pesos para sa isang oras na private solo gamit ang GCash.'
    },
    accentClass: 'from-pink-600/25 via-[#151c2c] to-purple-600/25'
  },
  {
    id: 3,
    durationSec: 12,
    badge: {
      en: 'STEP 3 • POST & ATTRACT VIEWERS',
      tl: 'HAKBANG 3 • I-POST AT HUMIKAYAT NG VIEWERS'
    },
    title: {
      en: 'Share Your Promo Video on Social Media',
      tl: 'I-share ang Iyong Promo Video sa Social Media'
    },
    highlights: {
      en: [
        'Keep your hook exciting in the first 3 seconds',
        'Post on TikTok, Facebook Reels, Instagram, or Telegram',
        'Follow community guidelines so your video stays live'
      ],
      tl: [
        'Gawing nakaka-hook ang unang tatlong segundo ng video',
        'I-post sa TikTok, Facebook Reels, Instagram, o Telegram',
        'Panatilihing malinis at sumusunod sa community rules ang content'
      ]
    },
    narration: {
      en: 'Grab attention in the first three seconds, keep your content clean and engaging, and share your video on TikTok, Facebook Reels, Instagram, or Telegram to invite more viewers.',
      tl: 'Kunin agad ang atensyon sa unang tatlong segundo, panatilihing maayos ang video, at i-share ito sa TikTok, Facebook Reels, Instagram, o Telegram para makahikayat ng mas maraming manonood.'
    },
    accentClass: 'from-cyan-600/25 via-[#151c2c] to-blue-600/25'
  },
  {
    id: 4,
    durationSec: 13,
    badge: {
      en: 'STEP 4 • UPLOAD & GET PAID',
      tl: 'HAKBANG 4 • MAG-UPLOAD AT KUMITA SA GCASH'
    },
    title: {
      en: 'Submit Below to Receive Your GCash Payout',
      tl: 'I-submit sa Ibaba Para Matanggap ang GCash Payout'
    },
    highlights: {
      en: [
        'Enter your GCash Full Name and GCash Mobile Number',
        'Upload your promotional video file (.mp4 or .mov) below',
        'Admin reviews your upload and sends ₱50 or ₱100 via GCash'
      ],
      tl: [
        'Ilagay ang iyong tamang GCash Full Name at GCash Mobile Number',
        'I-upload ang iyong promotional video file sa form sa ibaba',
        'Susuriin ng Admin at ipapadala ang ₱50 o ₱100 sa iyong GCash'
      ]
    },
    narration: {
      en: 'Finally, enter your registered GCash full name and GCash mobile number in the form below, upload your promotional video, and click submit to receive your fifty or one hundred peso GCash payout after admin verification.',
      tl: 'Panghuli, ilagay ang iyong tamang GCash Full Name at GCash Mobile Number sa form sa ibaba, i-upload ang iyong promotional video, at pindutin ang submit upang matanggap ang singkwenta o isang daang pesos na payout sa GCash pagkatapos ng verification ng Admin.'
    },
    accentClass: 'from-amber-600/25 via-[#151c2c] to-emerald-600/25'
  }
];

const TOTAL_GUIDE_SECONDS = GUIDE_SCENES.reduce((acc, s) => acc + s.durationSec, 0);

function formatSec(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export const PromoterGuideVideoPlayer: React.FC = () => {
  const [lang, setLang] = useState<GuideLang>('tl');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [elapsedInScene, setElapsedInScene] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechIdRef = useRef(0);

  const currentScene = GUIDE_SCENES[sceneIdx] || GUIDE_SCENES[0];

  const elapsedBeforeScene = GUIDE_SCENES.slice(0, sceneIdx).reduce(
    (sum, s) => sum + s.durationSec,
    0
  );
  const totalElapsed = Math.min(TOTAL_GUIDE_SECONDS, elapsedBeforeScene + elapsedInScene);
  const progressPercent = Math.min(100, (totalElapsed / TOTAL_GUIDE_SECONDS) * 100);

  const stopSpeech = () => {
    speechIdRef.current += 1;
    setIsSpeaking(false);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  };

  const pickVoice = (targetLang: GuideLang): SpeechSynthesisVoice | null => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return null;

    if (targetLang === 'tl') {
      return (
        voices.find(v => /^(fil|tl)(-|$)/i.test(v.lang)) ||
        voices.find(v => /filipino|tagalog/i.test(v.name)) ||
        voices.find(v => /en-ph/i.test(v.lang)) ||
        null
      );
    }

    return (
      voices.find(v => /^en-PH/i.test(v.lang)) ||
      voices.find(v => /^en-US/i.test(v.lang)) ||
      voices.find(v => /^en/i.test(v.lang)) ||
      null
    );
  };

  const speakScene = (idx: number, targetLang: GuideLang) => {
    stopSpeech();
    if (isMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const scene = GUIDE_SCENES[idx];
    if (!scene) return;

    const currentToken = ++speechIdRef.current;

    try {
      const utterance = new SpeechSynthesisUtterance(scene.narration[targetLang]);
      utterance.lang = targetLang === 'tl' ? 'fil-PH' : 'en-US';
      utterance.rate = targetLang === 'tl' ? 0.96 : 1.0;
      utterance.pitch = 1.0;

      const matchedVoice = pickVoice(targetLang);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        if (speechIdRef.current === currentToken) {
          setIsSpeaking(true);
        }
      };

      utterance.onend = () => {
        if (speechIdRef.current !== currentToken) return;
        setIsSpeaking(false);
      };

      utterance.onerror = () => {
        if (speechIdRef.current === currentToken) {
          setIsSpeaking(false);
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch {
      setIsSpeaking(false);
    }
  };

  // Preload voices when available and clean up speech on unmount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {}
    }
    return () => {
      stopSpeech();
    };
  }, []);

  // Playback timer & automatic scene progression
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setElapsedInScene(prev => {
        const next = prev + 0.25;
        if (next >= currentScene.durationSec) {
          if (sceneIdx < GUIDE_SCENES.length - 1) {
            const nextIdx = sceneIdx + 1;
            setSceneIdx(nextIdx);
            speakScene(nextIdx, lang);
            return 0;
          } else {
            setIsPlaying(false);
            stopSpeech();
            return currentScene.durationSec;
          }
        }
        return next;
      });
    }, 250);

    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, sceneIdx, lang, isMuted]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeech();
      return;
    }

    let startIdx = sceneIdx;
    if (sceneIdx === GUIDE_SCENES.length - 1 && elapsedInScene >= currentScene.durationSec) {
      startIdx = 0;
      setSceneIdx(0);
      setElapsedInScene(0);
    }
    setIsPlaying(true);
    speakScene(startIdx, lang);
  };

  const handleRestart = () => {
    setSceneIdx(0);
    setElapsedInScene(0);
    setIsPlaying(true);
    speakScene(0, lang);
  };

  const handleSelectScene = (idx: number) => {
    setSceneIdx(idx);
    setElapsedInScene(0);
    if (isPlaying) {
      speakScene(idx, lang);
    } else {
      setIsPlaying(true);
      speakScene(idx, lang);
    }
  };

  const handleChangeLanguage = (nextLang: GuideLang) => {
    setLang(nextLang);
    if (isPlaying) {
      speakScene(sceneIdx, nextLang);
    } else {
      // Auto-start voice guide when switching language so promoter immediately hears the chosen language
      setIsPlaying(true);
      setElapsedInScene(0);
      speakScene(sceneIdx, nextLang);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (nextMuted) {
      stopSpeech();
    } else if (isPlaying) {
      // Speak current scene with unmuted state applied cleanly
      speechIdRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(currentScene.narration[lang]);
          utterance.lang = lang === 'tl' ? 'fil-PH' : 'en-US';
          utterance.rate = lang === 'tl' ? 0.96 : 1.0;
          const v = pickVoice(lang);
          if (v) utterance.voice = v;
          utterance.onstart = () => setIsSpeaking(true);
          utterance.onend = () => setIsSpeaking(false);
          utterance.onerror = () => setIsSpeaking(false);
          window.speechSynthesis.speak(utterance);
        } catch {}
      }
    }
  };

  const renderSceneIcon = () => {
    if (sceneIdx === 0) return <Video className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-300" />;
    if (sceneIdx === 1) return <Sparkles className="w-7 h-7 sm:w-8 sm:h-8 text-pink-300" />;
    if (sceneIdx === 2) return <Share2 className="w-7 h-7 sm:w-8 sm:h-8 text-cyan-300" />;
    return <Wallet className="w-7 h-7 sm:w-8 sm:h-8 text-amber-300" />;
  };

  return (
    <div className="bg-[#0e131d] border border-emerald-500/40 rounded-2xl overflow-hidden shadow-xl">
      {/* Header + Language Toggle (English / Tagalog) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 bg-[#151c2b] border-b border-[#242e44]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
            <Video className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-black text-white truncate">
              {lang === 'tl'
                ? 'Video Guide: Paano I-promote ang mga Model'
                : 'Video Guide: How to Promote Models'}
            </h3>
            <p className="text-[10px] sm:text-[11px] text-slate-400 truncate">
              {lang === 'tl'
                ? 'Pakinggan at panoorin ang step-by-step na gabay (Tagalog / English)'
                : 'Watch and listen to the step-by-step promoter audio & video guide'}
            </p>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-[#0c1018] p-1 rounded-xl border border-[#28344d] shrink-0 self-start sm:self-auto">
          <Globe className="w-3.5 h-3.5 text-cyan-400 ml-1.5 shrink-0" />
          <button
            type="button"
            onClick={() => handleChangeLanguage('en')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
              lang === 'en'
                ? 'bg-cyan-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-[#1a2234]'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => handleChangeLanguage('tl')}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
              lang === 'tl'
                ? 'bg-emerald-600 text-white shadow'
                : 'text-slate-300 hover:text-white hover:bg-[#1a2234]'
            }`}
          >
            Tagalog
          </button>
        </div>
      </div>

      {/* Video Player Viewport */}
      <div
        className={`relative bg-gradient-to-br ${currentScene.accentClass} p-4 sm:p-5 min-h-[245px] sm:min-h-[260px] flex flex-col justify-between gap-4 transition-colors duration-500`}
      >
        {/* Top Overlay: Step Badge + Audio Status */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="px-2.5 py-1 rounded-lg bg-black/55 border border-white/15 text-[10px] font-black tracking-wider text-emerald-300 uppercase">
            {currentScene.badge[lang]}
          </span>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-black/55 border border-white/10 text-[10px] font-bold text-slate-200">
            {isPlaying && !isMuted ? (
              <>
                <span className="flex items-end gap-0.5 h-3">
                  <span className={`w-0.5 bg-emerald-400 rounded-full ${isSpeaking ? 'animate-pulse h-3' : 'h-1.5'}`} />
                  <span className={`w-0.5 bg-cyan-400 rounded-full ${isSpeaking ? 'animate-bounce h-2.5' : 'h-2'}`} />
                  <span className={`w-0.5 bg-pink-400 rounded-full ${isSpeaking ? 'animate-pulse h-3' : 'h-1.5'}`} />
                </span>
                <span className="text-emerald-300">
                  {lang === 'tl' ? 'Pinapakinggan: Tagalog Audio' : 'Listening: English Audio'}
                </span>
              </>
            ) : (
              <span className="text-slate-400">
                {isMuted
                  ? lang === 'tl'
                    ? 'Naka-mute ang Audio'
                    : 'Audio Muted'
                  : lang === 'tl'
                    ? 'Pindutin ang Play para mapakinggan'
                    : 'Press Play to listen'}
              </span>
            )}
          </div>
        </div>

        {/* Center Scene Slide Content */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3.5 sm:gap-4 my-auto">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause Video Guide' : 'Play Video Guide'}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-black/50 hover:bg-black/70 border border-white/20 flex items-center justify-center shrink-0 shadow-lg transition-transform hover:scale-105 cursor-pointer"
          >
            {isPlaying ? (
              renderSceneIcon()
            ) : (
              <Play className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-400 fill-emerald-400 ml-0.5" />
            )}
          </button>

          <div className="space-y-2 min-w-0 flex-1">
            <h4 className="text-base sm:text-lg font-black text-white leading-snug">
              {currentScene.title[lang]}
            </h4>
            <ul className="space-y-1.5">
              {currentScene.highlights[lang].map((line, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Closed-Caption Subtitle Bar */}
        <div className="bg-black/75 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 leading-relaxed">
          <span className="text-[10px] font-black uppercase text-cyan-400 mr-1.5">
            {lang === 'tl' ? '[Tagalog Voice]:' : '[English Voice]:'}
          </span>
          <span>{currentScene.narration[lang]}</span>
        </div>
      </div>

      {/* Video Player Controls & Timeline */}
      <div className="bg-[#0b0f17] px-4 py-3 space-y-2.5 border-t border-[#212b40]">
        {/* Progress Bar */}
        <div className="w-full h-1.5 bg-[#1e273a] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-cyan-400 to-pink-500 transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Play/Pause, Restart, Mute, Timer */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow transition-colors"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              <span>
                {isPlaying
                  ? lang === 'tl'
                    ? 'I-pause'
                    : 'Pause'
                  : lang === 'tl'
                    ? 'Panoorin & Pakinggan'
                    : 'Play Guide'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-lg bg-[#182030] hover:bg-[#232f46] text-slate-300 hover:text-white border border-[#2a3650]"
              title={lang === 'tl' ? 'Ulitin mula simula' : 'Restart Video Guide'}
              aria-label="Restart Video Guide"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleMute}
              className={`p-1.5 rounded-lg border transition-colors ${
                isMuted
                  ? 'bg-red-500/20 border-red-500/40 text-red-300'
                  : 'bg-[#182030] hover:bg-[#232f46] border-[#2a3650] text-cyan-300'
              }`}
              title={isMuted ? 'Unmute Voice' : 'Mute Voice'}
              aria-label={isMuted ? 'Unmute Voice' : 'Mute Voice'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            <span className="text-[11px] font-mono text-slate-400 pl-1">
              {formatSec(totalElapsed)} / {formatSec(TOTAL_GUIDE_SECONDS)}
            </span>
          </div>

          {/* Step Jump Buttons */}
          <div className="flex items-center gap-1">
            {GUIDE_SCENES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => handleSelectScene(idx)}
                className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors ${
                  idx === sceneIdx
                    ? 'bg-cyan-600 text-white'
                    : 'bg-[#171e2d] text-slate-400 hover:text-white hover:bg-[#222c42]'
                }`}
              >
                {lang === 'tl' ? `Step ${s.id}` : `Step ${s.id}`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
