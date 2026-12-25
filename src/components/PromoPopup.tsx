import React from 'react';
import { ArrowDown, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang } from '../data/coachingData';
import type { SiteConfig } from '../store/siteConfig';

interface PromoPopupProps {
  open: boolean;
  lang: Lang;
  promo: SiteConfig['promo'];
  onClose: () => void;
  onViewPackages: () => void;
}

export const PromoPopup: React.FC<PromoPopupProps> = ({
  open,
  lang,
  promo,
  onClose,
  onViewPackages,
}) => {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-[#111315]/82 backdrop-blur-md flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 18 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 18 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[440px] rounded-2xl overflow-hidden border border-[#D6FF3F]/60 bg-[#111315] shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              aria-label={lang === 'ar' ? 'إغلاق العرض' : 'Close offer'}
              className="absolute top-3.5 end-3.5 z-20 w-9 h-9 rounded-full bg-[#111315]/80 backdrop-blur-md border border-white/20 text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Full Offer Banner Image */}
            <div className="relative w-full aspect-[4/4.6] bg-[#191C1F] overflow-hidden">
              <img
                src={promo.imageUrl || '/images/FOUAD-DyDnEgYI.png'}
                alt={lang === 'ar' ? 'عرض خصم خاص' : 'Special Discount Offer'}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Bottom CTA Button */}
            <button
              onClick={onViewPackages}
              className="w-full py-4 px-5 bg-[#D6FF3F] text-[#111315] font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 hover:bg-[#e4ff75] transition-colors cursor-pointer"
            >
              <span>
                {lang === 'ar'
                  ? promo.buttonLabelAr.replace('↓', '').trim() || 'عرض الباقات'
                  : promo.buttonLabelEn.replace('↓', '').trim() || 'View Packages'}
              </span>
              <ArrowDown className="w-4 h-4" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
