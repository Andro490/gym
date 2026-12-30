import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowLeft, ArrowRight, ChevronDown, Play } from 'lucide-react';
import type { Lang } from '../data/coachingData';

const HERO_FRAMES: { src: string; scale: number }[] = [
  { src: '/images/MAN.webp', scale: 1.0 },
  { src: '/images/MAN1.webp', scale: 0.97 },
  { src: '/images/MAN2.webp', scale: 0.98 },
  { src: '/images/MAN3.webp', scale: 1.0 },
];

const FRAME_DURATION_MS = 5500;

interface HeroProps {
  lang: Lang;
}

export const Hero: React.FC<HeroProps> = ({ lang }) => {
  const heroRef = useRef<HTMLElement>(null);
  const [activeFrame, setActiveFrame] = useState(0);
  const [flying, setFlying] = useState(false);
  const readyFramesRef = useRef<Set<number>>(new Set([0]));

  // Silently preload & decode the remaining hero frames in the background
  useEffect(() => {
    let cancelled = false;
    HERO_FRAMES.slice(1).forEach((frame, offsetIdx) => {
      const frameIdx = offsetIdx + 1;
      const img = new Image();
      img.decoding = 'sync';
      img.src = frame.src;
      const markReady = () => {
        if (!cancelled) readyFramesRef.current.add(frameIdx);
      };
      const waitDecode = () => {
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).finally(markReady);
        } else {
          markReady();
        }
      };
      if (img.complete && img.naturalWidth > 0) {
        waitDecode();
      } else {
        img.onload = waitDecode;
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Only transition to the next frame once it is fully downloaded & decoded
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveFrame((prev) => {
        const next = (prev + 1) % HERO_FRAMES.length;
        return readyFramesRef.current.has(next) ? next : prev;
      });
    }, FRAME_DURATION_MS);
    return () => window.clearInterval(timer);
  }, []);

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
      className="relative min-h-[100svh] w-full flex flex-col justify-end overflow-hidden bg-[#111315] pt-24"
    >
      {/* Subtle diagonal edge accents (matches luxury athletic studio aesthetic) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, #D6FF3F 0%, transparent 55%)',
        }}
      />

      {/* Ambient volumetric backlight emanating from the Fouadfit wordmark behind MAN.webp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[920px] h-[340px] sm:h-[460px] rounded-full bg-[#D6FF3F]/[0.18] blur-[110px] sm:blur-[140px] z-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[36%] -translate-x-1/2 -translate-y-1/2 w-[60vw] max-w-[540px] h-[220px] sm:h-[300px] rounded-full bg-[#D6FF3F]/[0.24] blur-[80px] z-0"
      />

      {/* LAYER 1 (z-10): Giant Backlit "Fouadfit" Wordmark — Light Source BEHIND the Athlete */}
      <div
        aria-hidden="true"
        dir="ltr"
        className="hero-glow-word pointer-events-none select-none absolute inset-x-0 top-[14%] sm:top-[16%] lg:top-[17%] z-10 flex flex-col items-center justify-center px-2"
      >
        <span
          className="font-display font-black tracking-[-0.04em] leading-[0.88] text-center whitespace-nowrap text-[clamp(4.4rem,18vw,14.5rem)]"
          style={{
            color: '#F5F3EF',
            textShadow:
              '0 0 28px rgba(214,255,63,0.65), 0 0 70px rgba(214,255,63,0.42), 0 0 130px rgba(214,255,63,0.28)',
          }}
        >
          Fouad<span style={{ color: '#D6FF3F' }}>fit</span>
        </span>
      </div>

      {/* LAYER 2 (z-20): Cinematic Film Reel of Athlete Cutouts (MAN, MAN1, MAN2, MAN3) */}
      <div className="hero-man pointer-events-none relative z-20 mx-auto w-full max-w-[620px] sm:max-w-[720px] lg:max-w-[780px] flex justify-center items-end mt-auto mb-24 sm:mb-0 px-2 sm:px-0">
        <div className="relative w-full h-[62svh] sm:h-[82svh] max-h-[78svh] sm:max-h-[84svh]">
          {HERO_FRAMES.map((frame, idx) => {
            const isActive = idx === activeFrame;
            const targetScale = isActive ? frame.scale * 1.035 : frame.scale;
            return (
              <img
                key={frame.src}
                src={frame.src}
                alt={`Fouadfit Athlete ${idx + 1}`}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="sync"
                style={{
                  transform: `scale(${targetScale})`,
                }}
                className={`absolute inset-0 w-full h-full object-contain object-bottom origin-bottom drop-shadow-[0_0_38px_rgba(214,255,63,0.16)] brightness-[1.03] contrast-[1.08] transition-[opacity,transform] ease-in-out will-change-transform ${
                  isActive
                    ? 'opacity-100 duration-[1200ms]'
                    : 'opacity-0 duration-[1000ms]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Smooth dark bottom blend so the foreground CTAs stay ultra crisp */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] sm:h-[40%] bg-gradient-to-t from-[#111315] via-[#111315]/82 to-transparent z-[25]"
      />

      {/* LAYER 3 (z-30): Minimal Centered Foreground Overlay */}
      <div className="absolute inset-x-0 bottom-0 z-30 pb-6 sm:pb-10 px-5 sm:px-8">
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center gap-4">
          <p className="hero-ui text-sm sm:text-base text-[#F5F3EF]/85 max-w-lg leading-relaxed font-medium">
            {isAr
              ? 'برامج تدريب وتغذية مخصصة بالكامل لأسلوب حياتك، مع متابعة شخصية دقيقة.'
              : 'Custom training & nutrition built around your lifestyle with direct coaching.'}
          </p>

          <div className="hero-ui flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-10 sm:gap-3.5 pt-7 sm:pt-0 w-full sm:w-auto">
            {/* Primary Focal CTA — Electric Lime with pulse halo, light shimmer & curved attention arrows */}
            <div className="relative group w-full sm:w-auto">
              {/* Upper / side curved attention arrow */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 54"
                fill="none"
                className={`pointer-events-none absolute -top-9 sm:top-1.5 w-12 h-8 sm:w-16 sm:h-11 text-[#D6FF3F] drop-shadow-[0_0_10px_rgba(214,255,63,0.45)] animate-[arrowNudge_2.2s_ease-in-out_infinite] ${
                  isAr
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

              {/* Lower curved arrow pointing up to CTA */}
              <svg
                aria-hidden="true"
                viewBox="0 0 80 54"
                fill="none"
                className={`pointer-events-none absolute -bottom-9 sm:-bottom-10 w-12 h-8 sm:w-16 sm:h-11 text-[#D6FF3F]/85 drop-shadow-[0_0_10px_rgba(214,255,63,0.3)] animate-[arrowNudge_2.2s_ease-in-out_0.6s_infinite] ${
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

          <a
            href="#results"
            aria-label={isAr ? 'انزل للأسفل' : 'Scroll down'}
            className="hero-ui mt-6 w-8 h-8 rounded-full border border-white/15 bg-[#191C1F]/70 hidden sm:flex items-center justify-center text-[#999D9F] hover:text-[#D6FF3F] hover:border-[#D6FF3F]/60 transition-colors animate-bounce"
          >
            <ChevronDown className="w-4 h-4" />
          </a>
        </div>
      </div>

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
