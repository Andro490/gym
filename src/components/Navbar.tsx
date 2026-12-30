import React, { useEffect, useState } from 'react';
import { Globe } from 'lucide-react';
import type { Lang } from '../data/coachingData';

interface NavbarProps {
  lang: Lang;
  onToggleLang: () => void;
  showTestimonials?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  showTestimonials = true,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#111315]/92 backdrop-blur-xl border-b border-white/10 py-3.5'
          : 'bg-gradient-to-b from-[#111315]/85 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
        {/* Brand Identity */}
        <a
          href="#hero"
          className="flex items-center gap-2.5 group focus:outline-none"
          aria-label="Fouadfit Home"
        >
          <img
            src="/images/LOGO.webp"
            alt="Fouadfit Logo"
            className="w-10 h-10 sm:w-11 sm:h-11 object-contain drop-shadow-[0_0_12px_rgba(214,255,63,0.3)] transition-transform duration-300 group-hover:scale-110"
          />
          <span className="font-display text-xl sm:text-2xl font-black tracking-tight text-[#F5F3EF]" dir="ltr">
            Fouad<span className="text-[#D6FF3F]">fit</span>
          </span>
        </a>

        {/* Minimal Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs sm:text-sm font-semibold text-[#999D9F]">
          <a href="#results" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'النتائج' : 'Results'}
          </a>
          <a href="#programs" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'الباقات والأسعار' : 'Plans & Pricing'}
          </a>
          <a href="#calculators" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'الحاسبات' : 'Calculators'}
          </a>
          <a href="#comparison" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'المقارنة' : 'Compare'}
          </a>
          {showTestimonials && (
            <a href="#testimonials" className="hover:text-[#F5F3EF] transition-colors">
              {lang === 'ar' ? 'آراء العملاء' : 'Testimonials'}
            </a>
          )}
          <a href="#payment" className="hover:text-[#F5F3EF] transition-colors">
            {lang === 'ar' ? 'طريقة الاشتراك' : 'How to Join'}
          </a>
        </nav>

        {/* Language Toggle Pill */}
        <button
          onClick={onToggleLang}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-[#191C1F]/85 text-[#F5F3EF] text-xs font-bold tracking-wider uppercase hover:border-[#D6FF3F]/60 transition-colors cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5 text-[#D6FF3F]" />
          {lang === 'ar' ? 'ENGLISH' : 'عربي'}
        </button>
      </div>
    </header>
  );
};
