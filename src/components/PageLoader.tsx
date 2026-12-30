import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PageLoaderProps {
  imageUrls: string[];
  onFinish: () => void;
}

// High safety cap solely to prevent getting stuck forever if an image host is unreachable
const SAFETY_TIMEOUT_MS = 30000;

export const PageLoader: React.FC<PageLoaderProps> = ({ imageUrls, onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const [visible, setVisible] = useState(true);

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
      setProgress(100);
      setLoadedCount(total);
      // Small grace frame so 100% bar renders cleanly before fading out
      window.setTimeout(() => {
        if (cancelled) return;
        setVisible(false);
        document.body.style.overflow = prevOverflow;
        window.setTimeout(() => {
          if (!cancelled) onFinish();
        }, 380);
      }, 150);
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
      const done = counted.size;
      setLoadedCount(done);
      setProgress(Math.min(100, Math.round((done / total) * 100)));
      if (done >= total) {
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
          {/* Ambient Lime Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute w-[320px] h-[320px] rounded-full bg-[#D6FF3F]/[0.12] blur-[110px]"
          />

          <div className="relative z-10 flex flex-col items-center gap-6 w-full max-w-xs">
            {/* Logo */}
            <div className="relative flex items-center justify-center">
              <img
                src="/images/LOGO.png"
                alt="Fouadfit Logo"
                className="w-20 h-20 sm:w-24 sm:h-24 object-contain drop-shadow-[0_0_24px_rgba(214,255,63,0.35)] animate-[loaderFloat_2.2s_ease-in-out_infinite]"
              />
            </div>

            {/* Wordmark */}
            <div
              dir="ltr"
              className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[#F5F3EF]"
            >
              Fouad<span className="text-[#D6FF3F]">fit</span>
            </div>

            {/* Real Preload Progress Bar */}
            <div className="w-full space-y-2.5">
              <div
                dir="ltr"
                className="h-1.5 w-full rounded-full bg-[#292D30] overflow-hidden border border-white/5"
              >
                <div
                  className="h-full rounded-full bg-[#D6FF3F] shadow-[0_0_16px_rgba(214,255,63,0.7)] transition-[width] duration-250 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#999D9F]">
                <span className="font-sans font-semibold">
                  جاري تحميل الصور ({loadedCount}/{total})...
                </span>
                <span className="text-[#D6FF3F] font-bold" dir="ltr">
                  {progress}%
                </span>
              </div>
            </div>
          </div>

          <style>{`
            @keyframes loaderFloat {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-6px); }
            }
          `}</style>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
