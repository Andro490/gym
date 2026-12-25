import React from 'react';
import type { Lang } from '../data/coachingData';

interface MarqueeStripProps {
  lang: Lang;
}

const ITEMS_AR = [
  { text: 'بلا تنازلات', outlined: false },
  { text: 'استمرارية', outlined: true },
  { text: 'قوة حقيقية', outlined: false },
  { text: 'نظام ذكي', outlined: true },
  { text: 'تطوير مستمر', outlined: false },
  { text: 'تركيز كامل', outlined: true },
];

const ITEMS_EN = [
  { text: 'NO COMPROMISE', outlined: false },
  { text: 'CONSISTENCY', outlined: true },
  { text: 'REAL STRENGTH', outlined: false },
  { text: 'SMART SYSTEM', outlined: true },
  { text: 'RELENTLESS PROGRESS', outlined: false },
  { text: 'PURE FOCUS', outlined: true },
];

export const MarqueeStrip: React.FC<MarqueeStripProps> = ({ lang }) => {
  const items = lang === 'ar' ? ITEMS_AR : ITEMS_EN;

  return (
    <div
      dir="ltr"
      className="relative w-full overflow-hidden bg-[#191C1F] border-y border-white/10 py-4 select-none"
    >
      <div className="flex w-max items-center animate-[calibreMarquee_26s_linear_infinite] hover:[animation-play-state:paused]">
        {[0, 1, 2, 3].map((copy) => (
          <div key={copy} className="flex items-center gap-8 sm:gap-12 pe-8 sm:pe-12">
            {items.map((item, idx) => (
              <React.Fragment key={`${copy}-${idx}`}>
                <span
                  className={`font-display text-lg sm:text-2xl font-extrabold tracking-tight whitespace-nowrap ${
                    item.outlined
                      ? 'text-transparent'
                      : 'text-[#F5F3EF]'
                  }`}
                  style={
                    item.outlined
                      ? { WebkitTextStroke: '1px rgba(245,243,239,0.42)' }
                      : undefined
                  }
                >
                  {item.text}
                </span>
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rotate-45 bg-[#D6FF3F] shrink-0"
                />
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes calibreMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};
