import React, { memo, useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Volume2, VolumeX } from 'lucide-react';
import { isLowEndDevice } from '../utils/deviceInfo';
import { getNetworkQuality } from '../utils/safeFetch';

interface HlsLivePlayerProps {
  streamUrl?: string;
  fallbackImage: string;
  alt: string;
  className?: string;
  showAudioToggle?: boolean;
  fitMode?: 'contain' | 'cover';
  muted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  videoStyle?: React.CSSProperties;
  audioButtonClassName?: string;
  compactAudioButton?: boolean;
  onVideoRef?: (el: HTMLVideoElement | null) => void;
}

const HlsLivePlayerInner: React.FC<HlsLivePlayerProps> = ({
  streamUrl,
  fallbackImage,
  alt,
  className = 'w-full h-full',
  showAudioToggle = true,
  fitMode = 'cover',
  muted: controlledMuted,
  onMutedChange,
  videoStyle,
  audioButtonClassName,
  compactAudioButton = false,
  onVideoRef,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [internalMuted, setInternalMuted] = useState(false);
  const [streamReady, setStreamReady] = useState(false);
  const [streamBuffering, setStreamBuffering] = useState(false);
  const [streamFailed, setStreamFailed] = useState(false);

  const isMuted = typeof controlledMuted === 'boolean' ? controlledMuted : internalMuted;
  const desiredMutedRef = useRef<boolean>(isMuted);
  desiredMutedRef.current = isMuted;

  useEffect(() => {
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.volume = 1;
      videoEl.muted = isMuted;
      if (!isMuted && streamReady) {
        videoEl.play().catch(() => {
          if (!videoEl.muted) {
            videoEl.muted = true;
            if (typeof controlledMuted !== 'boolean') {
              setInternalMuted(true);
            }
            onMutedChange?.(true);
            videoEl.play().catch(() => {});
          }
        });
      }
    }
  }, [isMuted, streamReady]);

  useEffect(() => {
    setStreamReady(false);
    setStreamBuffering(false);
    setStreamFailed(false);

    const videoEl = videoRef.current;
    if (!streamUrl || !videoEl) return;

    let hls: Hls | null = null;
    let isDisposed = false;
    let recoveryAttempts = 0;

    const netQuality = getNetworkQuality();
    const lowEndAndroid = isLowEndDevice() || netQuality.isSlow;

    const onWaiting = () => {
      if (!isDisposed) setStreamBuffering(true);
    };
    const onPlaying = () => {
      if (!isDisposed) {
        setStreamReady(true);
        setStreamBuffering(false);
      }
    };
    videoEl.addEventListener('waiting', onWaiting);
    videoEl.addEventListener('playing', onPlaying);

    const startPlayback = () => {
      if (isDisposed) return;
      try {
        videoEl.volume = 1;
        videoEl.muted = desiredMutedRef.current;
        videoEl.play().catch(() => {
          if (isDisposed) return;
          if (!videoEl.muted) {
            videoEl.muted = true;
            if (typeof controlledMuted !== 'boolean') {
              setInternalMuted(true);
            }
            onMutedChange?.(true);
            videoEl.play().catch(() => {});
          }
        });
      } catch {}
    };

    try {
      if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: typeof Worker !== 'undefined',
          lowLatencyMode: !lowEndAndroid,
          capLevelToPlayerSize: true,
          startLevel: lowEndAndroid ? 0 : -1,
          abrEwmaDefaultEstimate: lowEndAndroid ? 220000 : 400000,
          maxBufferLength: lowEndAndroid ? 6 : 10,
          maxMaxBufferLength: lowEndAndroid ? 12 : 20,
          maxBufferSize: lowEndAndroid ? 12 * 1000 * 1000 : 35 * 1000 * 1000,
          backBufferLength: lowEndAndroid ? 4 : 12,
          manifestLoadingTimeOut: lowEndAndroid ? 9000 : 8000,
          manifestLoadingMaxRetry: 3,
          levelLoadingTimeOut: lowEndAndroid ? 9000 : 8000,
          levelLoadingMaxRetry: 3,
          fragLoadingTimeOut: lowEndAndroid ? 12000 : 10000,
          fragLoadingMaxRetry: 3,
        });
        hls.loadSource(streamUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
          if (isDisposed) return;
          // On low-end Android / slow data, cap max resolution <= 480p so video never lags or drops frames
          if (lowEndAndroid && hls && Array.isArray(data?.levels) && data.levels.length > 1) {
            let capIdx = 0;
            for (let i = 0; i < data.levels.length; i++) {
              const h = data.levels[i]?.height || 0;
              if (h > 0 && h <= 480) capIdx = i;
            }
            hls.autoLevelCapping = capIdx;
          }
          setStreamReady(true);
          startPlayback();
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (isDisposed || !data.fatal) return;
          recoveryAttempts += 1;
          if (recoveryAttempts <= 3 && hls) {
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              try {
                hls.startLoad();
                return;
              } catch {}
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              try {
                hls.recoverMediaError();
                return;
              } catch {}
            }
          }
          setStreamFailed(true);
          try {
            hls?.destroy();
          } catch {}
        });
      } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
        videoEl.src = streamUrl;
        const onLoaded = () => {
          if (isDisposed) return;
          setStreamReady(true);
          startPlayback();
        };
        const onErr = () => {
          if (!isDisposed) setStreamFailed(true);
        };
        videoEl.addEventListener('loadedmetadata', onLoaded);
        videoEl.addEventListener('error', onErr);
        return () => {
          isDisposed = true;
          videoEl.removeEventListener('waiting', onWaiting);
          videoEl.removeEventListener('playing', onPlaying);
          videoEl.removeEventListener('loadedmetadata', onLoaded);
          videoEl.removeEventListener('error', onErr);
          try {
            videoEl.pause();
            videoEl.removeAttribute('src');
            videoEl.load();
          } catch {}
        };
      } else {
        setStreamFailed(true);
      }
    } catch {
      setStreamFailed(true);
    }

    return () => {
      isDisposed = true;
      videoEl.removeEventListener('waiting', onWaiting);
      videoEl.removeEventListener('playing', onPlaying);
      if (hls) {
        try {
          hls.destroy();
        } catch {}
      }
      // Immediately release Android hardware media decoder so switching models never hangs
      try {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
      } catch {}
    };
  }, [streamUrl]);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isMuted;
    if (typeof controlledMuted !== 'boolean') {
      setInternalMuted(nextMuted);
    }
    onMutedChange?.(nextMuted);
    if (videoRef.current) {
      videoRef.current.volume = 1;
      videoRef.current.muted = nextMuted;
      if (!nextMuted) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const objectFitClass = fitMode === 'contain' ? 'object-contain object-center' : 'object-cover object-top';
  const mediaClassName = `${className} ${objectFitClass}`;

  if (!streamUrl || streamFailed) {
    return (
      <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
        <img
          src={fallbackImage}
          alt={alt}
          style={videoStyle}
          className={`${mediaClassName} transition-transform duration-150 ease-out`}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black overflow-hidden flex items-center justify-center">
      {!streamReady && (
        <img
          src={fallbackImage}
          alt={alt}
          style={videoStyle}
          className={`absolute inset-0 ${mediaClassName} transition-transform duration-150 ease-out`}
          referrerPolicy="no-referrer"
        />
      )}
      <video
        ref={(el) => {
          videoRef.current = el;
          onVideoRef?.(el);
        }}
        autoPlay
        muted={isMuted}
        playsInline
        preload="none"
        style={videoStyle}
        className={`${mediaClassName} ${streamReady ? 'opacity-100' : 'opacity-0'} transition-opacity duration-200 ease-out`}
      />
      {streamBuffering && streamReady && (
        <div className="pointer-events-none absolute top-3 right-3 z-20 px-2.5 py-1 rounded-full bg-black/75 border border-white/15 text-[10px] font-bold text-slate-200 flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          <span>Smooth Sync...</span>
        </div>
      )}
      {showAudioToggle && (
        <button
          type="button"
          onClick={toggleMute}
          className={
            audioButtonClassName ||
            `absolute top-3 left-3 z-30 flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border text-white text-[11px] font-bold shadow-lg cursor-pointer transition-colors ${
              isMuted
                ? 'bg-pink-600/90 hover:bg-pink-500 border-pink-300/70'
                : 'bg-black/75 hover:bg-black/90 border-emerald-400/50'
            }`
          }
          title={isMuted ? 'Unmute Live Audio' : 'Mute Live Audio'}
          aria-label={isMuted ? 'Unmute Live Audio' : 'Mute Live Audio'}
        >
          {isMuted ? (
            <VolumeX className="w-3.5 h-3.5 text-white shrink-0" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          )}
          {!compactAudioButton && <span>{isMuted ? 'Tap for Sound' : 'Sound On'}</span>}
        </button>
      )}
    </div>
  );
};

export const HlsLivePlayer = memo(HlsLivePlayerInner);
