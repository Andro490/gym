import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { Lang } from '../data/coachingData';

interface HowToStartStripProps {
  lang: Lang;
}

const STEPS = [
  {
    num: '1',
    text: {
      ar: 'اختر باقتك المناسبة وابدأ الآن',
      en: 'Pick your plan & start below',
    },
  },
  {
    num: '2',
    text: {
      ar: 'ادفع بإنستاباي أو فودافون كاش',
      en: 'Pay via InstaPay or Vodafone Cash',
    },
  },
  {
    num: '3',
    text: {
      ar: 'ابعت تأكيد الدفع على واتساب',
      en: 'Send payment proof on WhatsApp',
    },
  },
  {
    num: '4',
    text: {
      ar: 'استلم خطتك وابدأ خلال 24–48 ساعة',
      en: 'Get your plan & start within 24–48h',
    },
  },
];

export const HowToStartStrip: React.FC<HowToStartStripProps> = ({ lang }) => {
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <section className="py-10 sm:py-14 bg-[#111315]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="rounded-xl bg-[#191C1F] border border-white/10 p-6 sm:p-8">
          <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#F5F3EF] mb-6">
            {lang === 'ar' ? 'إزاي تبدأ' : 'How to Start'}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-4 items-center">
            {STEPS.map((step, idx) => (
              <div key={step.num} className="flex items-center gap-3.5">
                <span className="shrink-0 w-9 h-9 rounded-md border border-[#D6FF3F]/65 bg-[#111315] text-[#D6FF3F] font-mono-tech text-sm font-bold flex items-center justify-center">
                  {step.num}
                </span>
                <p className="text-xs sm:text-sm font-semibold text-[#F5F3EF]/90 leading-snug flex-1">
                  {step.text[lang]}
                </p>
                {idx < STEPS.length - 1 && (
                  <ArrowIcon
                    aria-hidden="true"
                    className="hidden lg:block w-4 h-4 text-[#D6FF3F]/70 shrink-0"
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
