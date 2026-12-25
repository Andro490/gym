import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, X, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang } from '../data/coachingData';
import type { WhatsappReview } from '../store/siteConfig';

interface TestimonialsProps {
  lang: Lang;
  screenshots: WhatsappReview[];
}

export const Testimonials: React.FC<TestimonialsProps> = ({ lang, screenshots }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [zoomImg, setZoomImg] = useState<string | null>(null);

  const scrollByDir = (dir: -1 | 1) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section id="testimonials" className="py-20 sm:py-28 bg-[#111315]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 bg-[#191C1F] text-xs font-bold text-[#999D9F]">
            <MessageCircle className="w-3.5 h-3.5 text-[#D6FF3F]" />
            {lang === 'ar' ? 'اسكرينات واتساب حقيقية' : 'Real WhatsApp Screenshots'}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-[#F5F3EF]">
            {lang === 'ar' ? (
              <>
                تجارب حقيقية ورأي المشتركين<span className="text-[#D6FF3F]">.</span>
              </>
            ) : (
              <>
                Real Stories &amp; Client Reviews<span className="text-[#D6FF3F]">.</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#999D9F]">
            {lang === 'ar'
              ? 'رسائل واسكرينات حقيقية من محادثات المتدربين على واتساب — اضغط على أي صورة لتكبيرها.'
              : 'Authentic screenshots directly from our clients on WhatsApp — tap any image to zoom in.'}
          </p>
        </div>

        {screenshots.length === 0 ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-dashed border-white/15 bg-[#191C1F]/60 p-10 text-center space-y-2">
            <MessageCircle className="w-8 h-8 text-[#D6FF3F]/70 mx-auto" />
            <p className="text-sm font-bold text-[#F5F3EF]">
              {lang === 'ar'
                ? 'لم يتم رفع اسكرينات واتساب بعد'
                : 'No WhatsApp screenshots uploaded yet'}
            </p>
            <p className="text-xs text-[#999D9F]">
              {lang === 'ar'
                ? 'يمكنك رفع اسكرينات المحادثات مباشرة من لوحة الأدمن (#/admin)'
                : 'Upload chat screenshots directly from the Admin Panel (#/admin)'}
            </p>
          </div>
        ) : (
          <div className="relative">
            {/* Horizontal Scrollable WhatsApp Screenshot Strip */}
            <div
              ref={scrollRef}
              className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-3"
            >
              {screenshots.map((shot) => (
                <button
                  key={shot.id}
                  type="button"
                  onClick={() => setZoomImg(shot.imageUrl)}
                  className="group relative shrink-0 w-[230px] sm:w-[270px] aspect-[9/16] snap-start rounded-2xl overflow-hidden border border-white/10 bg-[#191C1F] hover:border-[#D6FF3F]/70 transition-all duration-300 cursor-zoom-in shadow-[0_18px_50px_rgba(0,0,0,0.6)]"
                >
                  <img
                    src={shot.imageUrl}
                    alt={lang === 'ar' ? 'رأي عميل على واتساب' : 'WhatsApp client review'}
                    className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-[#111315]/0 group-hover:bg-[#111315]/35 transition-colors flex items-center justify-center">
                    <span className="opacity-0 group-hover:opacity-100 transition-opacity w-10 h-10 rounded-full bg-[#D6FF3F] text-[#111315] flex items-center justify-center shadow-lg">
                      <ZoomIn className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {/* Scroll Arrows */}
            {screenshots.length > 2 && (
              <div className="flex items-center justify-center gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => scrollByDir(-1)}
                  aria-label="Previous screenshot"
                  className="w-10 h-10 rounded-full border border-white/10 bg-[#191C1F] text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollByDir(1)}
                  aria-label="Next screenshot"
                  className="w-10 h-10 rounded-full border border-white/10 bg-[#191C1F] text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lightbox Zoom Modal */}
      <AnimatePresence>
        {zoomImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomImg(null)}
            className="fixed inset-0 z-[80] bg-[#111315]/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              type="button"
              onClick={() => setZoomImg(null)}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="absolute top-4 end-4 w-10 h-10 rounded-full bg-[#191C1F] border border-white/20 text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <motion.img
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              src={zoomImg}
              alt={lang === 'ar' ? 'تكبير اسكرين واتساب' : 'Zoomed WhatsApp screenshot'}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[92vw] rounded-2xl border border-white/15 shadow-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
