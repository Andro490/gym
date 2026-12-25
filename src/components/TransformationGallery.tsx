import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Lang } from '../data/coachingData';
import type { EditableTransformation } from '../store/siteConfig';

interface TransformationGalleryProps {
  lang: Lang;
  items: EditableTransformation[];
}

export const TransformationGallery: React.FC<TransformationGalleryProps> = ({
  lang,
  items,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollByDir = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 400, behavior: 'smooth' });
  };

  return (
    <section id="results" className="py-20 sm:py-28 bg-[#111315] relative">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-[#191C1F] text-xs font-bold text-[#999D9F]">
            {lang === 'ar' ? 'نتائج حقيقية موثقة' : 'Verified Client Results'}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-[#F5F3EF]">
            {lang === 'ar' ? (
              <>
                النتائج تتحدث عن نفسها<span className="text-[#D6FF3F]">.</span>
              </>
            ) : (
              <>
                Results Speak for Themselves<span className="text-[#D6FF3F]">.</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#999D9F] leading-relaxed">
            {lang === 'ar'
              ? 'خلف كل تحول رياضي، تدريب علمي مدروس يهتم بأدق تفاصيل يومك ونمط حياتك مع متابعة مستمرة ودعم لا يتوقف.'
              : 'Behind every physique transformation is science-backed programming tailored to your schedule with relentless follow-up.'}
          </p>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => scrollByDir(-1)}
              className="w-10 h-10 rounded-full border border-white/10 bg-[#191C1F] text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Previous"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollByDir(1)}
              className="w-10 h-10 rounded-full border border-white/10 bg-[#191C1F] text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Next"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Side-by-side Before/After Cards */}
        <div
          ref={scrollRef}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl bg-[#191C1F] border border-white/10 overflow-hidden flex flex-col justify-between hover:border-white/25 transition-colors"
            >
              {/* Top Header */}
              <div className="p-4 flex items-center justify-between border-b border-white/10 bg-[#111315]/60">
                <span className="font-mono-tech text-xs text-[#999D9F]">
                  FOUAD COACHING
                </span>
                <span className="px-3 py-1 rounded-full bg-[#292D30] text-[#D6FF3F] text-xs font-bold">
                  {lang === 'ar' ? item.durationAr : item.durationEn || item.durationAr}
                </span>
              </div>

              {/* Dual Before / After Photos */}
              <div className="grid grid-cols-2 gap-1.5 p-3 bg-[#111315]">
                <div className="relative rounded-xl overflow-hidden aspect-[3/4]">
                  <img
                    src={item.beforeImg}
                    alt={`${lang === 'ar' ? item.nameAr : item.nameEn} before`}
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded bg-[#111315]/85 text-[10px] font-mono-tech font-bold text-[#999D9F]">
                    BEFORE
                  </span>
                </div>
                <div className="relative rounded-xl overflow-hidden aspect-[3/4]">
                  <img
                    src={item.afterImg}
                    alt={`${lang === 'ar' ? item.nameAr : item.nameEn} after`}
                    className="w-full h-full object-cover object-top"
                    loading="lazy"
                  />
                  <span className="absolute top-2 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded bg-[#D6FF3F] text-[10px] font-mono-tech font-extrabold text-[#111315]">
                    AFTER
                  </span>
                </div>
              </div>

              {/* Story Body */}
              <div className="p-6 text-center space-y-2.5 flex-1 flex flex-col justify-center">
                <h3 className="font-display text-xl font-extrabold text-[#F5F3EF]">
                  {lang === 'ar' ? item.nameAr : item.nameEn || item.nameAr}
                </h3>
                <p className="text-xs font-bold text-[#D6FF3F]">
                  {lang === 'ar' ? item.statsAr : item.statsEn || item.statsAr}
                </p>
                <p className="text-xs sm:text-sm text-[#999D9F] leading-relaxed pt-1">
                  {lang === 'ar' ? item.storyAr : item.storyEn || item.storyAr}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
