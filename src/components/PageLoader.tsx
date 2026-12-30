import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PageLoaderProps {
  imageUrls: string[];
  onFinish: () => void;
}

const MAX_WAIT_MS = 4000;
const MIN_DISPLAY_MS = 2000;

export const PageLoader: React.FC<PageLoaderProps> = ({ imageUrls, onFinish }) => {
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const startTime = Date.now();
    const uniqueUrls = Array.from(new Set(imageUrls.filter(Boolean)));
    const total = uniqueUrls.length;
    let imagesDone = total === 0;
    let imageRatio = total === 0 ? 1 : 0;

    // Lock body scroll while preloading
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const finish = () => {
      if (cancelled) return;
      setProgress(100);
      window.clearInterval(progressTimer);
      window.clearTimeout(safetyTimer);
      setVisible(false);
      document.body.style.overflow = prevOverflow;
      window.setTimeout(() => {
        if (!cancelled) onFinish();
      }, 420);
    };

    // Smoothly advance visual progress across the 5-second minimum display window
    const progressTimer = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = Date.now() - startTime;
      const timeRatio = Math.min(1, elapsed / MIN_DISPLAY_MS);
      const pct = Math.round(Math.min(timeRatio, Math.max(imageRatio, timeRatio * 0.92)) * 100);
      setProgress(Math.min(100, pct));

      if (elapsed >= MIN_DISPLAY_MS && imagesDone) {
        finish();
      }
    }, 60);

    // Safety cap so slow networks never stall on the loader forever
    const safetyTimer = window.setTimeout(finish, MAX_WAIT_MS);

    const counted = new Set<string>();
    const markOneDone = (src: string) => {
      if (cancelled || counted.has(src)) return;
      counted.add(src);
      imageRatio = total === 0 ? 1 : counted.size / total;
      if (counted.size >= total) {
        imagesDone = true;
      }
    };

    uniqueUrls.forEach((src) => {
      const img = new Image();
      img.onload = () => markOneDone(src);
      img.onerror = () => markOneDone(src);
      img.src = src;
      if (img.complete) {
        markOneDone(src);
      }
    });

    return () => {
      cancelled = true;
      window.clearInterval(progressTimer);
      window.clearTimeout(safetyTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [imageUrls, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="fouadfit-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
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
                  className="h-full rounded-full bg-[#D6FF3F] shadow-[0_0_16px_rgba(214,255,63,0.7)] transition-[width] duration-200 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono-tech text-[#999D9F]">
                <span className="font-sans font-semibold">جاري تجهيز التجربة...</span>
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
