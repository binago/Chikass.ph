import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import { Volume2, VolumeX } from 'lucide-react';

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

export const HlsLivePlayer: React.FC<HlsLivePlayerProps> = ({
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
    setStreamFailed(false);

    const videoEl = videoRef.current;
    if (!streamUrl || !videoEl) return;

    let hls: Hls | null = null;
    let isDisposed = false;
    let recoveryAttempts = 0;

    const startPlayback = () => {
      if (isDisposed) return;
      try {
        videoEl.volume = 1;
        videoEl.muted = desiredMutedRef.current;
        videoEl.play().catch(() => {
          // If unmuted autoplay is blocked by browser policy, fall back cleanly to muted playback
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
          enableWorker: true,
          lowLatencyMode: true,
          capLevelToPlayerSize: true,
          startLevel: -1,
          abrEwmaDefaultEstimate: 400000,
          maxBufferLength: 10,
          maxMaxBufferLength: 20,
          backBufferLength: 15,
          manifestLoadingTimeOut: 8000,
          manifestLoadingMaxRetry: 2,
          levelLoadingTimeOut: 8000,
          levelLoadingMaxRetry: 2,
          fragLoadingTimeOut: 10000,
          fragLoadingMaxRetry: 2,
        });
        hls.loadSource(streamUrl);
        hls.attachMedia(videoEl);
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          if (isDisposed) return;
          setStreamReady(true);
          startPlayback();
        });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (isDisposed || !data.fatal) return;
          recoveryAttempts += 1;
          if (recoveryAttempts <= 2 && hls) {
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
          videoEl.removeEventListener('loadedmetadata', onLoaded);
          videoEl.removeEventListener('error', onErr);
        };
      } else {
        setStreamFailed(true);
      }
    } catch {
      setStreamFailed(true);
    }

    return () => {
      isDisposed = true;
      if (hls) {
        try {
          hls.destroy();
        } catch {}
      }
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
        style={videoStyle}
        className={`${mediaClassName} ${streamReady ? 'opacity-100' : 'opacity-0'} transition-[opacity,transform] duration-200 ease-out`}
      />
      {showAudioToggle && (
        <button
          type="button"
          onClick={toggleMute}
          className={
            audioButtonClassName ||
            `absolute top-3 left-3 z-30 flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full backdrop-blur-md border text-white text-[11px] font-bold shadow-lg cursor-pointer transition-colors ${
              isMuted
                ? 'bg-pink-600/90 hover:bg-pink-500 border-pink-300/70 animate-pulse'
                : 'bg-black/65 hover:bg-black/85 border-emerald-400/50'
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
