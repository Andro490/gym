import React from 'react';
import type { Lang } from '../data/coachingData';

interface FooterProps {
  lang: Lang;
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  return (
    <footer className="bg-[#111315] border-t border-white/10 py-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#999D9F]">
        <div className="font-display text-lg font-extrabold text-[#F5F3EF]">
          {lang === 'ar' ? 'فؤاد' : 'FOUAD'}{' '}
          <span className="text-[#D6FF3F]">{lang === 'ar' ? 'كوتشينج' : 'COACHING'}</span>
        </div>

        <p className="font-mono-tech text-center">
          © {new Date().getFullYear()} FOUAD COACHING. ALL RIGHTS RESERVED.
        </p>

        <div className="flex items-center gap-5">
          <a href="#programs" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'الباقات' : 'Plans'}
          </a>
          <a href="#results" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'النتائج' : 'Results'}
          </a>
          <a href="#payment" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'طرق الدفع' : 'Payment'}
          </a>
        </div>
      </div>
    </footer>
  );
};
