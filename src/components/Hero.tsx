import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ChevronDown, Play } from 'lucide-react';
import type { Lang } from '../data/coachingData';

const HERO_IMAGE = '/images/MAN5.jpeg';

interface HeroProps {
  lang: Lang;
}

export const Hero: React.FC<HeroProps> = ({ lang }) => {
  const heroRef = useRef<HTMLElement>(null);
  const [flying, setFlying] = useState(false);

  const handleGoToPlans = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (flying) return;

    setFlying(true);
    const target = document.getElementById('programs');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('fouad:plans-impact'));
    }, 650);

    window.setTimeout(() => {
      setFlying(false);
    }, 950);
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-glow-word', {
        scale: 0.94,
        opacity: 0,
        duration: 1.0,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.hero-man', {
        y: 42,
        opacity: 0,
        duration: 1.05,
        delay: 0.12,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      gsap.from('.hero-ui', {
        y: 22,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        delay: 0.25,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  return (
    <section
      id="hero"
      ref={heroRef}
      className="relative min-h-[100svh] w-full flex items-center overflow-hidden bg-[#111315] pt-24 pb-12 sm:pt-28 sm:pb-16"
    >
      {/* Ambient volumetric lime glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 start-1/4 w-[520px] h-[520px] rounded-full bg-[#D6FF3F]/[0.12] blur-[140px] z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 end-0 w-[420px] h-[420px] rounded-full bg-[#D6FF3F]/[0.08] blur-[130px] z-0"
      />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* TEXT & CTA SIDE */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-start gap-6 order-2 lg:order-1">
          <div className="hero-glow-word" dir="ltr">
            <h1
              className="font-display font-black tracking-[-0.04em] leading-[0.9] text-[clamp(3.8rem,10vw,7.5rem)]"
              style={{
                color: '#F5F3EF',
                textShadow:
                  '0 0 28px rgba(214,255,63,0.45), 0 0 80px rgba(214,255,63,0.22)',
              }}
            >
              Fouad<span style={{ color: '#D6FF3F' }}>fit</span>
            </h1>
          </div>

          <p className="hero-ui text-base sm:text-lg text-[#F5F3EF]/85 max-w-md leading-relaxed font-medium">
            {isAr
              ? 'برامج تدريب وتغذية مخصصة بالكامل لأسلوب حياتك، مع متابعة شخصية دقيقة.'
              : 'Custom training & nutrition built around your lifestyle with direct coaching.'}
          </p>

          <div className="hero-ui flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-10 sm:gap-4 pt-6 sm:pt-3 w-full sm:w-auto">
            {/* Primary Focal CTA — Electric Lime with pulse halo, light shimmer & curved attention arrows */}
            <div className="relative group w-full sm:w-auto">
              {/* Upper / side curved attention arrow */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 54"
                fill="none"
                className={`pointer-events-none absolute -top-9 sm:top-1.5 w-12 h-8 sm:w-14 sm:h-10 text-[#D6FF3F] drop-shadow-[0_0_10px_rgba(214,255,63,0.45)] animate-[arrowNudge_2.2s_ease-in-out_infinite] ${
                  isAr
                    ? 'left-1 -rotate-90 sm:left-auto sm:rotate-0 sm:-right-14'
                    : 'right-1 rotate-90 sm:right-auto sm:rotate-0 sm:-left-14 sm:-scale-x-100'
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

              {/* Lower curved arrow pointing up to CTA */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 54"
                fill="none"
                className={`pointer-events-none absolute -bottom-9 sm:-bottom-10 w-12 h-8 sm:w-14 sm:h-10 text-[#D6FF3F]/85 drop-shadow-[0_0_10px_rgba(214,255,63,0.3)] animate-[arrowNudge_2.2s_ease-in-out_0.6s_infinite] ${
                  isAr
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

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1 rounded-full bg-[#D6FF3F]/35 blur-md animate-[ctaPulse_2.6s_ease-in-out_infinite]"
              />
              <a
                href="#programs"
                onClick={handleGoToPlans}
                className="relative overflow-hidden w-full sm:w-auto inline-flex items-center justify-center gap-3 px-9 sm:px-11 py-4 sm:py-[18px] rounded-full bg-[#D6FF3F] text-[#111315] font-black text-sm sm:text-base tracking-wide hover:bg-[#e5ff7a] hover:scale-[1.03] active:scale-[0.98] transition-all duration-300 shadow-[0_0_45px_rgba(214,255,63,0.48),0_12px_32px_rgba(0,0,0,0.45)]"
              >
                {/* Diagonal light sheen sweep */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/55 to-transparent animate-[ctaShimmer_3.2s_ease-in-out_infinite]"
                />
                <span className="relative z-10">
                  {isAr ? 'عرض الباقات والأسعار' : 'View Plans & Pricing'}
                </span>
                <span className="relative z-10 w-7 h-7 rounded-full bg-[#111315] text-[#D6FF3F] flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                  <ArrowIcon className="w-4 h-4" />
                </span>
              </a>
            </div>

            <a
              href="#results"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full border border-white/15 bg-[#191C1F]/65 backdrop-blur-md text-[#999D9F] font-semibold text-xs sm:text-sm hover:border-white/35 hover:text-[#F5F3EF] transition-all duration-300"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{isAr ? 'قصص التحول' : 'Results'}</span>
            </a>
          </div>
        </div>

        {/* REAL ATHLETE PORTRAIT CARD (MAN5.jpeg) */}
        <div className="hero-man lg:col-span-6 flex justify-center lg:justify-end order-1 lg:order-2">
          <div className="relative w-full max-w-[360px] sm:max-w-[430px] lg:max-w-[470px]">
            {/* Soft lime rim halo behind the portrait */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-[36px] bg-gradient-to-tr from-[#D6FF3F]/25 via-transparent to-[#D6FF3F]/15 blur-2xl"
            />
            <div className="relative rounded-[28px] overflow-hidden border border-[#D6FF3F]/30 bg-[#0b0d0e] shadow-[0_30px_90px_rgba(0,0,0,0.8)] aspect-[4/5]">
              <img
                src={HERO_IMAGE}
                alt="Coach Fouad — Fouadfit"
                loading="eager"
                decoding="sync"
                className="w-full h-full object-cover object-[50%_22%] scale-[1.06] contrast-[1.06] brightness-[1.02]"
              />
              {/* Subtle vignette to blend edges & hide bottom crop cleanly */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111315]/75 via-transparent to-[#111315]/30"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Down Cue (Desktop) */}
      <a
        href="#results"
        aria-label={isAr ? 'انزل للأسفل' : 'Scroll down'}
        className="hero-ui absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-8 h-8 rounded-full border border-white/15 bg-[#191C1F]/70 hidden lg:flex items-center justify-center text-[#999D9F] hover:text-[#D6FF3F] hover:border-[#D6FF3F]/60 transition-colors animate-bounce"
      >
        <ChevronDown className="w-4 h-4" />
      </a>

      {/* Clean Straight Flying Lime Arrow (launches downward with smooth scroll) */}
      {flying && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[80] flex justify-center overflow-hidden"
        >
          <div className="relative flex flex-col items-center animate-[straightArrowDrop_820ms_cubic-bezier(0.22,0.85,0.28,1)_forwards]">
            {/* Glowing energy tail */}
            <div className="w-[4px] h-28 sm:h-40 rounded-full bg-gradient-to-b from-transparent via-[#D6FF3F]/75 to-[#D6FF3F] shadow-[0_0_22px_rgba(214,255,63,0.9)]" />
            {/* Crisp downward arrowhead */}
            <div className="-mt-2 w-11 h-11 rounded-full bg-[#D6FF3F] text-[#111315] flex items-center justify-center shadow-[0_0_38px_rgba(214,255,63,0.95),0_0_75px_rgba(214,255,63,0.5)]">
              <ChevronDown className="w-7 h-7 stroke-[3]" />
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes ctaShimmer {
          0%, 55% { transform: translateX(-120%) skewX(-20deg); }
          100% { transform: translateX(220%) skewX(-20deg); }
        }
        @keyframes ctaPulse {
          0%, 100% { opacity: 0.45; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.04); }
        }
        @keyframes arrowNudge {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes straightArrowDrop {
          0% { transform: translateY(35vh) scale(0.7); opacity: 0; }
          18% { transform: translateY(42vh) scale(1.05); opacity: 1; }
          78% { transform: translateY(84vh) scale(1.1); opacity: 1; }
          100% { transform: translateY(102vh) scale(0.55); opacity: 0; }
        }
      `}</style>
    </section>
  );
};
