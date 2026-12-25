import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import type { Lang } from '../data/coachingData';

interface HeroProps {
  lang: Lang;
}

export const Hero: React.FC<HeroProps> = ({ lang }) => {
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-anim', {
        y: 28,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[92vh] sm:min-h-screen flex items-center justify-center overflow-hidden bg-[#111315] pt-24 pb-16"
    >
      {/* Full-bleed Coach Portrait Background: FOUAD-DyDnEgYI.png */}
      <img
        src="/images/FOUAD-DyDnEgYI.png"
        alt="Fouad Coaching"
        className="absolute inset-0 w-full h-full object-cover object-[center_28%] brightness-[1.08] contrast-[1.05]"
      />

      {/* Light cinematic overlays so the portrait stays vivid while text remains crisp */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#111315]/22"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#111315]/95 via-[#111315]/25 to-[#111315]/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(17,19,21,0.65)_100%)]"
      />

      {/* Centered Editorial Content (Inspired by reference) */}
      <div className="relative z-10 max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-6 mt-24 sm:mt-36">
        <h1 className="hero-anim font-display text-4xl sm:text-6xl lg:text-7xl font-black leading-[1.12] tracking-tight text-[#F5F3EF] drop-shadow-[0_10px_40px_rgba(0,0,0,0.85)]">
          {lang === 'ar' ? (
            <>
              مش مجرد مدرب عادي<span className="text-[#D6FF3F]">.</span>
            </>
          ) : (
            <>
              NOT JUST AN ORDINARY COACH<span className="text-[#D6FF3F]">.</span>
            </>
          )}
        </h1>

        <p className="hero-anim text-base sm:text-xl text-[#F5F3EF]/80 max-w-2xl mx-auto leading-relaxed font-medium">
          {lang === 'ar'
            ? 'برامج تدريب وتغذية مخصصة بالكامل لأسلوب حياتك، مع متابعة شخصية دقيقة تضمن وصولك لأفضل نسخة من جسمك.'
            : 'Fully personalized training and nutrition programs built around your lifestyle, with precise 1-on-1 accountability to unlock your strongest physique.'}
        </p>

        {/* Primary & Secondary Buttons */}
        <div className="hero-anim flex flex-col sm:flex-row items-center justify-center gap-10 sm:gap-4 pt-9 sm:pt-4">
          <div className="relative w-full sm:w-auto">
            {/* Upper curved attention arrow (top-left edge on mobile, side edge on desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 54"
              fill="none"
              className={`pointer-events-none absolute -top-9 sm:top-0 w-12 h-8 sm:w-16 sm:h-11 text-[#D6FF3F] drop-shadow-[0_0_10px_rgba(214,255,63,0.45)] animate-[arrowNudge_2.2s_ease-in-out_infinite] ${
                lang === 'ar'
                  ? 'left-1 -rotate-90 sm:left-auto sm:rotate-0 sm:-right-16'
                  : 'right-1 rotate-90 sm:right-auto sm:rotate-0 sm:-left-16 sm:-scale-x-100'
              }`}
            >
              <path
                d="M72 10 C 66 28, 44 36, 16 34"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              <path
                d="M25 25 L 13 34 L 25 43"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* Lower curved arrow (bottom-right edge on mobile, balanced on desktop) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 80 54"
              fill="none"
              className={`pointer-events-none absolute -bottom-9 sm:-bottom-10 w-12 h-8 sm:w-16 sm:h-11 text-[#D6FF3F]/85 drop-shadow-[0_0_10px_rgba(214,255,63,0.3)] animate-[arrowNudge_2.2s_ease-in-out_0.6s_infinite] ${
                lang === 'ar'
                  ? 'right-1 sm:right-auto sm:left-1/2 sm:-translate-x-1/2'
                  : 'left-1 -scale-x-100 sm:left-1/2 sm:-translate-x-1/2'
              }`}
            >
              <path
                d="M66 44 C 52 48, 34 38, 28 14"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <path
                d="M20 22 L 28 11 L 38 20"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            <a
              href="#programs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-[#D6FF3F] text-[#111315] font-extrabold text-sm sm:text-base hover:bg-[#e4ff75] transition-all duration-300 shadow-[0_0_32px_rgba(214,255,63,0.28)]"
            >
              <span>{lang === 'ar' ? 'عرض الباقات والأسعار' : 'View Plans & Pricing'}</span>
              <ArrowIcon className="w-4 h-4" />
            </a>
          </div>

          <a
            href="#results"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-xl border border-white/15 bg-[#191C1F]/80 backdrop-blur-md text-[#F5F3EF] font-bold text-sm sm:text-base hover:border-white/35 hover:bg-[#292D30]/80 transition-all duration-300"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{lang === 'ar' ? 'شاهد قصص التحول' : 'Watch Transformations'}</span>
          </a>
        </div>
      </div>

      <style>{`
        @keyframes arrowNudge {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </section>
  );
};
