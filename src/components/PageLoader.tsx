import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PageLoaderProps {
  imageUrls: string[];
  onFinish: () => void;
}

// High safety cap solely to prevent getting stuck forever if an image host is unreachable
const SAFETY_TIMEOUT_MS = 30000;

export const PageLoader: React.FC<PageLoaderProps> = ({ imageUrls, onFinish }) => {
  const [done, setDone] = useState(false);
  const [visible, setVisible] = useState(true);
  const [logoLoaded, setLogoLoaded] = useState(false);

  const uniqueUrls = Array.from(new Set(imageUrls.filter(Boolean)));
  const total = uniqueUrls.length;

  useEffect(() => {
    let cancelled = false;
    let finished = false;
    const counted = new Set<string>();

    // Lock body scroll while preloading
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finish = () => {
      if (cancelled || finished) return;
      finished = true;
      window.clearTimeout(safetyTimer);
      setDone(true);
      // Small grace frame so the filled bar renders cleanly before fading out
      window.setTimeout(() => {
        if (cancelled) return;
        setVisible(false);
        document.body.style.overflow = prevOverflow;
        window.setTimeout(() => {
          if (!cancelled) onFinish();
        }, 380);
      }, 180);
    };

    if (total === 0) {
      finish();
      return () => {
        cancelled = true;
        document.body.style.overflow = prevOverflow;
      };
    }

    const safetyTimer = window.setTimeout(finish, SAFETY_TIMEOUT_MS);

    const markDone = (src: string) => {
      if (cancelled || finished || counted.has(src)) return;
      counted.add(src);
      if (counted.size >= total) {
        finish();
      }
    };

    // Wait for BOTH network download AND full bitmap decode (prevents top-down tearing on mobile)
    uniqueUrls.forEach((src) => {
      const img = new Image();
      img.decoding = 'sync';
      img.src = src;

      const waitDecode = () => {
        if (typeof img.decode === 'function') {
          img
            .decode()
            .catch(() => {})
            .finally(() => markDone(src));
        } else {
          markDone(src);
        }
      };

      if (img.complete && img.naturalWidth > 0) {
        waitDecode();
      } else {
        img.onload = waitDecode;
        img.onerror = () => markDone(src);
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrls, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="fouadfit-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.38, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] bg-[#111315] flex flex-col items-center justify-center px-6"
          aria-live="polite"
          aria-label="Loading Fouadfit"
        >
          {/* Ambient Breathing Lime Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[340px] h-[340px] rounded-full bg-[#D6FF3F]/[0.14] blur-[110px] animate-[loaderHalo_2.4s_ease-in-out_infinite]"
          />

          <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-xs">
            {/* Logo / Spinner placeholder while LOGO.webp downloads */}
            <div className="relative flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24">
              {!logoLoaded && (
                <div
                  aria-hidden="true"
                  className="absolute inset-2 rounded-full border-2 border-[#D6FF3F]/20 border-t-[#D6FF3F] shadow-[0_0_24px_rgba(214,255,63,0.25)] animate-spin"
                />
              )}
              <img
                src="/images/LOGO.webp"
                alt="Fouadfit Logo"
                decoding="sync"
                onLoad={() => setLogoLoaded(true)}
                className={`w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_0_24px_rgba(214,255,63,0.35)] transition-opacity duration-300 ${
                  logoLoaded ? 'opacity-100 animate-[loaderFloat_2.2s_ease-in-out_infinite]' : 'opacity-0'
                }`}
              />
            </div>

            {/* Wordmark */}
            <div
              dir="ltr"
              className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[#F5F3EF] animate-[loaderPulseText_2.2s_ease-in-out_infinite]"
            >
              Fouad<span className="text-[#D6FF3F]">fit</span>
            </div>

            {/* Live Animated Progress Bar (no static empty bar, no counters) */}
            <div className="w-full space-y-3">
              <div
                dir="ltr"
                className="relative h-1.5 w-full rounded-full bg-[#292D30] overflow-hidden border border-white/5"
              >
                {done ? (
                  <div className="h-full w-full rounded-full bg-[#D6FF3F] shadow-[0_0_18px_rgba(214,255,63,0.85)] transition-all duration-200 ease-out" />
                ) : (
                  <div className="absolute top-0 bottom-0 w-2/5 rounded-full bg-gradient-to-r from-transparent via-[#D6FF3F] to-transparent shadow-[0_0_18px_rgba(214,255,63,0.85)] animate-[loaderSweep_1.25s_ease-in-out_infinite]" />
                )}
              </div>
              <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#999D9F]">
                <span className="font-sans font-semibold">جاري تجهيز التجربة</span>
                <span className="inline-flex items-center gap-1" aria-hidden="true">
                  <span className="w-1 h-1 rounded-full bg-[#D6FF3F] animate-[loaderDot_1.2s_ease-in-out_infinite]" />
                  <span className="w-1 h-1 rounded-full bg-[#D6FF3F] animate-[loaderDot_1.2s_ease-in-out_0.2s_infinite]" />
                  <span className="w-1 h-1 rounded-full bg-[#D6FF3F] animate-[loaderDot_1.2s_ease-in-out_0.4s_infinite]" />
                </span>
              </div>
            </div>
          </div>

          <style>{`
            @keyframes loaderFloat {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
            @keyframes loaderSweep {
              0% { left: -45%; }
              50% { left: 105%; }
              100% { left: -45%; }
            }
            @keyframes loaderHalo {
              0%, 100% { transform: scale(0.95); opacity: 0.7; }
              50% { transform: scale(1.12); opacity: 1; }
            }
            @keyframes loaderPulseText {
              0%, 100% { opacity: 0.88; }
              50% { opacity: 1; }
            }
            @keyframes loaderDot {
              0%, 80%, 100% { transform: translateY(0); opacity: 0.35; }
              40% { transform: translateY(-3px); opacity: 1; }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
