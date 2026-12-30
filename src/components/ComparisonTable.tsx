import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { PLANS, type DurationKey, type Lang } from '../data/coachingData';
import { getEffectivePlanPrice, type SiteConfig } from '../store/siteConfig';

interface ComparisonTableProps {
  lang: Lang;
  duration: DurationKey;
  siteConfig: SiteConfig;
  onSelectPlan: (planName: string, price: string) => void;
}

interface DynamicComparisonRow {
  label: { ar: string; en: string };
  standard: boolean;
  advanced: boolean;
  vip: boolean;
  highlighted: boolean;
}

const normalizeFeatureKey = (text: string) =>
  text
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  lang,
  duration,
  siteConfig,
  onSelectPlan,
}) => {
  const ArrowIcon = lang === 'ar' ? ArrowLeft : ArrowRight;

  // Build comparison rows dynamically from siteConfig.planTexts so any edit/add/delete
  // in Admin Panel updates both the pricing cards AND this comparison table automatically.
  const rows = useMemo<DynamicComparisonRow[]>(() => {
    const planIds = ['standard', 'advanced', 'vip'] as const;
    const map = new Map<string, DynamicComparisonRow>();

    planIds.forEach((planId) => {
      const features = siteConfig.planTexts?.[planId]?.features ?? [];
      features.forEach((feat) => {
        const cleanAr = feat.textAr.trim();
        if (!cleanAr) return;
        const key = normalizeFeatureKey(cleanAr);
        const existing = map.get(key);
        if (existing) {
          existing[planId] = true;
          if (feat.highlighted) existing.highlighted = true;
          if (!existing.label.en && feat.textEn.trim()) {
            existing.label.en = feat.textEn.trim();
          }
        } else {
          map.set(key, {
            label: { ar: cleanAr, en: feat.textEn.trim() || cleanAr },
            standard: planId === 'standard',
            advanced: planId === 'advanced',
            vip: planId === 'vip',
            highlighted: Boolean(feat.highlighted),
          });
        }
      });
    });

    return Array.from(map.values());
  }, [siteConfig.planTexts]);

  const getPlanName = (planId: 'standard' | 'advanced' | 'vip') => {
    const txt = siteConfig.planTexts?.[planId];
    if (txt) return (lang === 'ar' ? txt.nameAr : txt.nameEn) || txt.nameAr;
    return PLANS.find((p) => p.id === planId)?.name[lang] ?? planId;
  };

  const getShortLabel = (planId: 'standard' | 'advanced' | 'vip') => {
    const full = getPlanName(planId);
    // Keep table headers crisp and compact
    if (full.length <= 16) return full;
    return planId === 'standard'
      ? lang === 'ar' ? 'الأساسية' : 'Standard'
      : planId === 'advanced'
      ? lang === 'ar' ? 'المتقدمة' : 'Advanced'
      : 'VIP';
  };

  const renderCell = (val: boolean) =>
    val ? (
      <span className="inline-flex w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-[#292D30] text-[#D6FF3F] items-center justify-center">
        <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </span>
    ) : (
      <span className="inline-flex w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/5 text-[#999D9F]/50 items-center justify-center">
        <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </span>
    );

  return (
    <section id="comparison" className="py-20 sm:py-24 bg-[#191C1F] border-y border-white/10">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-[#111315] text-xs font-bold text-[#999D9F]">
            {lang === 'ar' ? 'مقارنة شاملة' : 'Full Comparison'}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-[#F5F3EF]">
            {lang === 'ar' ? (
              <>
                جدول مقارنة ميزات الباقات<span className="text-[#D6FF3F]">.</span>
              </>
            ) : (
              <>
                Compare Every Plan Feature<span className="text-[#D6FF3F]">.</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#999D9F]">
            {lang === 'ar'
              ? 'مقارنة واضحة وشفافة لجميع ميزات الباقات لتختار الخطة الأنسب لأهدافك.'
              : 'Transparent side-by-side breakdown so you pick the exact tier for your goals.'}
          </p>
        </div>

        {/* Mobile View: Clean Stacked Feature Cards (Zero Horizontal Overflow) */}
        <div className="md:hidden space-y-3">
          {rows.map((row, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-white/10 bg-[#111315] p-4 space-y-3"
            >
              <div className="text-sm font-bold text-[#F5F3EF] leading-snug">
                {row.label[lang]}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-[#999D9F]">
                    {getShortLabel('standard')}
                  </div>
                  <div className="flex justify-center">{renderCell(row.standard)}</div>
                </div>
                <div className="space-y-1.5 border-x border-white/10 px-1">
                  <div className="text-[10px] font-bold text-[#D6FF3F]">
                    {getShortLabel('advanced')}
                  </div>
                  <div className="flex justify-center">{renderCell(row.advanced)}</div>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-[#F5F3EF]">
                    {getShortLabel('vip')}
                  </div>
                  <div className="flex justify-center">{renderCell(row.vip)}</div>
                </div>
              </div>
            </div>
          ))}

          {/* Mobile Quick Subscribe Buttons for Each Plan */}
          <div className="pt-4 space-y-2.5">
            {PLANS.map((plan) => {
              const eff = getEffectivePlanPrice(siteConfig, plan.id, duration);
              const isRec = Boolean(plan.recommended);
              const planName = getPlanName(plan.id);
              return (
                <button
                  key={plan.id}
                  onClick={() =>
                    onSelectPlan(
                      planName,
                      `${eff.displayPrice} ${lang === 'ar' ? 'جنيه' : 'EGP'}`
                    )
                  }
                  className={`w-full py-3.5 px-4 rounded-xl font-extrabold text-sm flex items-center justify-between transition-all cursor-pointer ${
                    isRec
                      ? 'bg-[#D6FF3F] text-[#111315] hover:bg-[#e4ff75]'
                      : 'bg-[#111315] text-[#F5F3EF] border border-white/15 hover:border-[#D6FF3F]/60'
                  }`}
                >
                  <span>
                    {lang === 'ar' ? `اشترك في ${getShortLabel(plan.id)}` : `Join ${getShortLabel(plan.id)}`}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs">
                    {eff.displayPrice} {lang === 'ar' ? 'جنيه' : 'EGP'}
                    <ArrowIcon className="w-3.5 h-3.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop View: Crisp Table with Subscribe Row */}
        <div className="hidden md:block rounded-2xl border border-white/10 bg-[#111315] overflow-hidden shadow-2xl">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-[#191C1F]/60 text-sm font-extrabold text-[#F5F3EF]">
                <th className="py-5 px-6 text-start w-[37%]">
                  {lang === 'ar' ? 'الميزات' : 'Feature'}
                </th>
                <th className="py-5 px-4 text-center w-[21%]">
                  {getShortLabel('standard')}
                </th>
                <th className="py-5 px-4 text-center w-[21%] text-[#D6FF3F]">
                  {getShortLabel('advanced')}
                </th>
                <th className="py-5 px-4 text-center w-[21%]">
                  {getShortLabel('vip')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#191C1F]/50 transition-colors">
                  <td className="py-4 px-6 text-sm font-semibold text-[#F5F3EF]">
                    {row.label[lang]}
                  </td>
                  <td className="py-4 px-4 text-center">{renderCell(row.standard)}</td>
                  <td className="py-4 px-4 text-center">{renderCell(row.advanced)}</td>
                  <td className="py-4 px-4 text-center">{renderCell(row.vip)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-white/10 bg-[#191C1F]/50">
                <td className="py-5 px-6 text-sm font-bold text-[#999D9F]">
                  {lang === 'ar' ? 'جاهز تبدأ رحلتك؟' : 'Ready to start?'}
                </td>
                {PLANS.map((plan) => {
                  const eff = getEffectivePlanPrice(siteConfig, plan.id, duration);
                  const isRec = Boolean(plan.recommended);
                  const planName = getPlanName(plan.id);
                  return (
                    <td key={plan.id} className="py-5 px-3 text-center">
                      <button
                        onClick={() =>
                          onSelectPlan(
                            planName,
                            `${eff.displayPrice} ${lang === 'ar' ? 'جنيه' : 'EGP'}`
                          )
                        }
                        className={`w-full py-3 px-3 rounded-xl font-extrabold text-xs inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          isRec
                            ? 'bg-[#D6FF3F] text-[#111315] hover:bg-[#e4ff75] shadow-[0_0_20px_rgba(214,255,63,0.18)]'
                            : 'bg-[#292D30] text-[#F5F3EF] border border-white/10 hover:border-[#D6FF3F]/60 hover:text-[#D6FF3F]'
                        }`}
                      >
                        <span>
                          {lang === 'ar' ? 'اشترك الآن' : 'Join Now'} ({eff.displayPrice})
                        </span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </section>
  );
};
