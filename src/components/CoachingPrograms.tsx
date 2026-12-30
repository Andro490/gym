import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { PLANS, type DurationKey, type Lang } from '../data/coachingData';
import { getEffectivePlanPrice, type SiteConfig } from '../store/siteConfig';

interface CoachingProgramsProps {
  lang: Lang;
  duration: DurationKey;
  siteConfig: SiteConfig;
  onChangeDuration: (d: DurationKey) => void;
  onSelectPlan: (planName: string, price: string) => void;
}

const DURATION_TABS: {
  id: DurationKey;
  label: { ar: string; en: string };
  badge: { ar: string; en: string };
}[] = [
  { id: '3m', label: { ar: '٣ شهور', en: '3 Months' }, badge: { ar: 'التأسيس', en: 'Foundation' } },
  { id: '6m', label: { ar: '٦ شهور', en: '6 Months' }, badge: { ar: 'الأكثر طلباً', en: 'Popular' } },
  { id: '12m', label: { ar: '١٢ شهر', en: '12 Months' }, badge: { ar: 'أفضل توفير', en: 'Best Value' } },
];

export const CoachingPrograms: React.FC<CoachingProgramsProps> = ({
  lang,
  duration,
  siteConfig,
  onChangeDuration,
  onSelectPlan,
}) => {
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;
  const [impactActive, setImpactActive] = useState(false);

  useEffect(() => {
    let clearTimer: number | undefined;
    const onImpact = () => {
      setImpactActive(false);
      window.requestAnimationFrame(() => {
        setImpactActive(true);
        if (clearTimer) window.clearTimeout(clearTimer);
        clearTimer = window.setTimeout(() => setImpactActive(false), 1250);
      });
    };
    window.addEventListener('fouad:plans-impact', onImpact);
    return () => {
      window.removeEventListener('fouad:plans-impact', onImpact);
      if (clearTimer) window.clearTimeout(clearTimer);
    };
  }, []);

  return (
    <section id="programs" className="py-20 sm:py-28 bg-[#111315] relative overflow-hidden">
      {/* Surprise Shockwave Burst when Flying Arrow Lands */}
      {impactActive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 z-0 flex items-center justify-center"
        >
          <span className="w-40 h-40 rounded-full border-2 border-[#D6FF3F]/80 shadow-[0_0_60px_rgba(214,255,63,0.55)] animate-[plansShockwave_950ms_ease-out_forwards]" />
          <span className="absolute w-72 h-72 rounded-full bg-[#D6FF3F]/20 blur-[70px] animate-[plansFlash_950ms_ease-out_forwards]" />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4 mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-[#191C1F] text-xs font-bold text-[#999D9F]">
            {lang === 'ar' ? 'الخطط والباقات' : 'Plans & Packages'}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-[#F5F3EF]">
            {lang === 'ar' ? (
              <>
                اختر الباقة الأنسب لأهدافك<span className="text-[#D6FF3F]">.</span>
              </>
            ) : (
              <>
                Choose the Right Plan for You<span className="text-[#D6FF3F]">.</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#999D9F] leading-relaxed">
            {lang === 'ar'
              ? 'حدد مدة الالتزام المناسبة لك. تتضمن جميع الباقات خطط تدريب وتغذية مصممة خصيصاً لهدفك مع متابعة مستمرة.'
              : 'Pick the commitment horizon that fits your goal. Every plan includes custom training, nutrition, and continuous follow-up.'}
          </p>
        </div>

        {/* Duration Selector Pill */}
        <div className="flex justify-center mb-14">
          <div
            className="inline-flex flex-wrap justify-center items-center gap-1.5 p-1.5 rounded-full bg-[#191C1F] border border-white/10"
            role="tablist"
            aria-label="Duration selector"
          >
            {DURATION_TABS.map((tab) => {
              const active = duration === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeDuration(tab.id)}
                  className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer ${
                    active ? 'text-[#111315]' : 'text-[#999D9F] hover:text-[#F5F3EF]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="duration-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#D6FF3F]"
                    />
                  )}
                  <span className="relative z-10">{tab.label[lang]}</span>
                  <span
                    className={`relative z-10 text-[10px] px-2 py-0.5 rounded-full ${
                      active
                        ? 'bg-[#111315] text-[#D6FF3F]'
                        : 'bg-[#292D30] text-[#999D9F]'
                    }`}
                  >
                    {tab.badge[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7 items-stretch">
          {PLANS.map((plan, cardIdx) => {
            const p = plan.pricing[duration];
            const eff = getEffectivePlanPrice(siteConfig, plan.id, duration);
            const txt = siteConfig.planTexts?.[plan.id];
            const isRec = Boolean(plan.recommended);
            const showDiscount = eff.showDiscount;
            const badgeText = txt
              ? lang === 'ar'
                ? txt.badgeAr
                : txt.badgeEn
              : plan.badge?.[lang] ?? '';
            const subtitleText = txt
              ? lang === 'ar'
                ? txt.subtitleAr
                : txt.subtitleEn
              : plan.subtitle[lang];
            const nameText = txt
              ? lang === 'ar'
                ? txt.nameAr
                : txt.nameEn
              : plan.name[lang];
            const descText = txt
              ? lang === 'ar'
                ? txt.descAr
                : txt.descEn
              : plan.desc[lang];
            const noteText = txt
              ? lang === 'ar'
                ? txt.noteAr
                : txt.noteEn
              : plan.note[lang];
            const ctaText = txt
              ? lang === 'ar'
                ? txt.ctaAr
                : txt.ctaEn
              : plan.cta[lang];
            const featureList =
              txt?.features ??
              plan.features.map((f) => ({
                textAr: f.text.ar,
                textEn: f.text.en,
                highlighted: f.highlighted,
              }));

            return (
              <div
                key={plan.id}
                style={
                  impactActive
                    ? {
                        animation: `plansCardImpact 780ms cubic-bezier(0.22, 1, 0.36, 1) ${cardIdx * 95}ms both`,
                      }
                    : undefined
                }
                className={`relative rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 ${
                  isRec
                    ? 'bg-[#191C1F] border-2 border-[#D6FF3F] shadow-[0_24px_80px_rgba(214,255,63,0.10)]'
                    : 'bg-[#191C1F] border border-white/10'
                }`}
              >
                {badgeText.trim() && (
                  <div
                    className={`absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-4 py-1 rounded-full text-[11px] font-bold ${
                      isRec
                        ? 'bg-[#D6FF3F] text-[#111315]'
                        : 'bg-[#292D30] text-[#F5F3EF] border border-white/15'
                    }`}
                  >
                    {badgeText}
                  </div>
                )}

                <div>
                  {/* Top Info */}
                  <div className="text-center space-y-2 pt-3 pb-6 mb-6 border-b border-white/10">
                    <span className="text-xs font-bold text-[#999D9F] block">
                      {subtitleText}
                    </span>
                    <h3 className="font-display text-2xl font-black text-[#F5F3EF]">
                      {nameText}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#999D9F]">{descText}</p>

                    <div className="pt-4 flex items-baseline justify-center gap-2">
                      <span className="font-mono-tech text-4xl sm:text-5xl font-extrabold text-[#F5F3EF]">
                        {eff.displayPrice}
                      </span>
                      <span className="text-sm font-bold text-[#999D9F]">
                        {lang === 'ar' ? 'جنيه' : 'EGP'}
                      </span>
                      <span className="text-xs text-[#999D9F]">{p.periodLabel[lang]}</span>
                    </div>

                    {showDiscount && (
                      <div className="pt-2 flex items-center justify-center gap-2.5">
                        <span className="text-xs font-mono-tech text-[#999D9F] line-through">
                          {eff.oldPrice} {lang === 'ar' ? 'جنيه' : 'EGP'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#D6FF3F]/15 border border-[#D6FF3F]/35 text-[#D6FF3F] text-[11px] font-bold">
                          {lang === 'ar'
                            ? `خصم ${eff.discountPercent}%`
                            : `${eff.discountPercent}% OFF`}
                        </span>
                      </div>
                    )}

                    <p className="text-xs font-bold text-[#999D9F] pt-1">{noteText}</p>
                  </div>

                  {/* Feature List */}
                  <ul className="space-y-3 mb-8">
                    {featureList.map((feat, idx) => (
                      <li
                        key={idx}
                        className={`flex items-start gap-2.5 text-sm ${
                          feat.highlighted
                            ? 'p-3 rounded-xl bg-[#292D30]/80 border border-white/10 text-[#F5F3EF] font-bold'
                            : 'text-[#999D9F] px-1'
                        }`}
                      >
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            feat.highlighted || isRec ? 'text-[#D6FF3F]' : 'text-[#999D9F]'
                          }`}
                        />
                        <span>{lang === 'ar' ? feat.textAr : feat.textEn}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA Button */}
                <button
                  onClick={() => onSelectPlan(nameText, `${eff.displayPrice} ${lang === 'ar' ? 'جنيه' : 'EGP'}`)}
                  className={`w-full py-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all duration-300 cursor-pointer ${
                    isRec
                      ? 'bg-[#D6FF3F] text-[#111315] hover:bg-[#e4ff75] shadow-[0_0_25px_rgba(214,255,63,0.2)]'
                      : 'bg-[#292D30] text-[#F5F3EF] border border-white/10 hover:border-[#D6FF3F]/60 hover:text-[#D6FF3F]'
                  }`}
                >
                  <span>{ctaText}</span>
                  <ArrowIcon className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes plansShockwave {
          0% { transform: scale(0.35); opacity: 1; }
          100% { transform: scale(6.5); opacity: 0; }
        }
        @keyframes plansFlash {
          0% { transform: scale(0.4); opacity: 0.9; }
          100% { transform: scale(3.2); opacity: 0; }
        }
        @keyframes plansCardImpact {
          0% { transform: translateY(22px) scale(0.96); box-shadow: 0 0 0 rgba(214,255,63,0); }
          45% { transform: translateY(-6px) scale(1.025); box-shadow: 0 0 42px rgba(214,255,63,0.38); }
          100% { transform: translateY(0) scale(1); }
        }
      `}</style>
    </section>
  );
};
