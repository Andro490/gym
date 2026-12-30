import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { Lang } from '../data/coachingData';

interface IntroVideoProps {
  lang: Lang;
}

const VIDEO_SRC = '/images/VEDIO.mp4';

export const IntroVideo: React.FC<IntroVideoProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const userMutedRef = useRef(false);
  const isInViewRef = useRef(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState('00:00');
  const [duration, setDuration] = useState('00:00');

  const formatTime = (sec: number) => {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  useEffect(() => {
    const vid = videoRef.current;
    const section = sectionRef.current;
    if (!vid || !section) return;

    const tryAutoUnmute = async () => {
      if (userMutedRef.current || !isInViewRef.current) return;
      try {
        vid.muted = false;
        await vid.play();
        setMuted(false);
        setPlaying(true);
      } catch {
        // Browser blocked unmuted autoplay (no prior user gesture yet); stay muted & playing
        vid.muted = true;
        setMuted(true);
        vid.play().catch(() => setPlaying(false));
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          void tryAutoUnmute();
        } else {
          // Automatically mute when scrolled away so sound doesn't bleed into other sections
          vid.muted = true;
          setMuted(true);
        }
      },
      { threshold: 0.45 }
    );

    observer.observe(section);

    // If visitor taps/clicks anywhere while video is visible, unlock audio immediately
    const unlockOnGesture = () => {
      if (isInViewRef.current && !userMutedRef.current && vid.muted) {
        void tryAutoUnmute();
      }
    };
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true });
    window.addEventListener('keydown', unlockOnGesture, { passive: true });

    // Start muted playback safely on mount
    vid.muted = true;
    vid.play().catch(() => setPlaying(false));

    return () => {
      observer.disconnect();
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
    };
  }, []);

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    const nextMuted = !muted;
    userMutedRef.current = nextMuted;
    vid.muted = nextMuted;
    setMuted(nextMuted);
    if (!nextMuted && vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    }
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const handleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.requestFullscreen) {
      vid.requestFullscreen().catch(() => {});
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    vid.currentTime = ratio * vid.duration;
  };

  return (
    <section ref={sectionRef} className="py-16 sm:py-24 bg-[#111315] relative">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div
          onClick={togglePlay}
          className="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#D6FF3F]/40 bg-[#191C1F] shadow-[0_25px_90px_rgba(0,0,0,0.85)] cursor-pointer group"
        >
          {/* Ambient blurred backdrop so vertical video fills widescreen laptops cleanly */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(214,255,63,0.12)_0%,#191C1F_52%,#111315_100%)]"
          />

          <video
            ref={videoRef}
            src={VIDEO_SRC}
            autoPlay
            muted={muted}
            loop
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              setDuration(formatTime(e.currentTarget.duration));
            }}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              setCurrentTime(formatTime(v.currentTime));
              if (v.duration > 0) setProgress((v.currentTime / v.duration) * 100);
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="relative z-10 w-full h-full object-contain object-center"
          />

          {/* Subtle bottom gradient for controls readability */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-28 bg-gradient-to-t from-[#111315]/90 via-[#111315]/40 to-transparent"
          />

          {/* Floating Unmute / Mute Pill Button */}
          <button
            type="button"
            onClick={toggleMute}
            className="absolute top-2.5 end-2.5 sm:top-4 sm:end-4 z-20 inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-[#111315]/85 backdrop-blur-md border border-[#D6FF3F]/60 text-[#F5F3EF] text-[11px] sm:text-sm font-bold hover:bg-[#D6FF3F] hover:text-[#111315] transition-all duration-200 cursor-pointer shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#D6FF3F]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {muted
                ? isAr ? 'تشغيل الصوت' : 'Unmute'
                : isAr ? 'كتم الصوت' : 'Mute'}
            </span>
          </button>

          {/* Center Play Indicator when paused */}
          {!playing && (
            <div className="pointer-events-none absolute z-20 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-[#D6FF3F] text-[#111315] flex items-center justify-center shadow-[0_0_40px_rgba(214,255,63,0.45)]">
              <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-current ms-1" />
            </div>
          )}

          {/* Bottom Controls Bar */}
          <div
            dir="ltr"
            onClick={(e) => e.stopPropagation()}
            className="absolute bottom-0 inset-x-0 z-20 px-3 sm:px-6 pb-2.5 sm:pb-4 pt-2 space-y-1.5 sm:space-y-2"
          >
            {/* Interactive Seek Bar */}
            <div
              onClick={handleSeek}
              className="h-1.5 w-full rounded-full bg-white/20 overflow-hidden cursor-pointer hover:h-2 transition-all"
            >
              <div
                className="h-full bg-[#D6FF3F] rounded-full transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs font-mono-tech text-[#F5F3EF]/90">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="p-1 rounded hover:text-[#D6FF3F] transition-colors cursor-pointer"
                >
                  {playing ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 fill-current" />
                  )}
                </button>
                <span>
                  {currentTime} / {duration}
                </span>
              </div>

              <button
                type="button"
                onClick={handleFullscreen}
                aria-label="Fullscreen"
                className="p-1 rounded hover:text-[#D6FF3F] transition-colors cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
