import React, { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle } from 'lucide-react';
import { PAYMENT_METHODS, type Lang } from '../data/coachingData';
import { safeExternalUrl, type SiteConfig } from '../store/siteConfig';

interface PaymentStepsProps {
  lang: Lang;
  siteConfig: SiteConfig;
  selectedPlan?: { name: string; price: string } | null;
  onOpenConfirm: () => void;
}

const STEPS = [
  {
    num: '1',
    title: { ar: 'اختر باقتك وحوّل المبلغ', en: 'Choose Plan & Transfer' },
    desc: {
      ar: 'حوّل قيمة الباقة المختارة عبر إنستاباي أو فودافون كاش الموضحة بالأسفل.',
      en: 'Transfer your selected plan amount via InstaPay or Vodafone Cash below.',
    },
  },
  {
    num: '2',
    title: { ar: 'احتفظ بإيصال التحويل', en: 'Save Your Receipt' },
    desc: {
      ar: 'صوّر شاشة إشعار التحويل الناجح (لقطة شاشة واضحة) لتأكيد عملية الدفع.',
      en: 'Take a clear screenshot of the successful transfer confirmation.',
    },
  },
  {
    num: '3',
    title: { ar: 'أكّد الاشتراك عبر واتساب', en: 'Confirm via WhatsApp' },
    desc: {
      ar: 'أرسل صورة الإيصال عبر واتساب لتستلم استمارة التقييم فوراً وتبدأ في إعداد خطتك.',
      en: 'Send the receipt on WhatsApp to immediately receive your onboarding assessment.',
    },
  },
];

export const PaymentSteps: React.FC<PaymentStepsProps> = ({
  lang,
  siteConfig,
  selectedPlan,
  onOpenConfirm,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const dynamicMethods = PAYMENT_METHODS.map((m) => {
    if (m.id === 'instapay') {
      return {
        ...m,
        fields: [{ label: m.fields[0].label, value: siteConfig.payments.instapay }],
      };
    }
    if (m.id === 'vodafone') {
      return {
        ...m,
        fields: [
          { label: m.fields[0].label, value: siteConfig.payments.vodafone1 },
          ...(m.fields[1]
            ? [{ label: m.fields[1].label, value: siteConfig.payments.vodafone2 }]
            : []),
        ],
      };
    }
    return m;
  });

  const handleCopy = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedKey(val);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <section id="payment" className="py-20 sm:py-28 bg-[#191C1F] border-t border-white/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full border border-white/10 bg-[#111315] text-xs font-bold text-[#999D9F]">
            {lang === 'ar' ? 'كيف تبدأ' : 'How to Get Started'}
          </span>
          <h2 className="font-display text-3xl sm:text-5xl font-black text-[#F5F3EF]">
            {lang === 'ar' ? (
              <>
                طريقة الاشتراك والدفع في 3 خطوات<span className="text-[#D6FF3F]">.</span>
              </>
            ) : (
              <>
                Join &amp; Pay in 3 Simple Steps<span className="text-[#D6FF3F]">.</span>
              </>
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#999D9F]">
            {lang === 'ar'
              ? 'أكمل عملية التحويل في 3 خطوات بسيطة لبدء إعداد وتجهيز خطتك التدريبية فوراً.'
              : 'Complete your transfer in 3 quick steps and we start building your custom protocol immediately.'}
          </p>
        </div>

        {/* Selected Plan Banner (when user clicks a plan button) */}
        {selectedPlan && (
          <div className="max-w-3xl mx-auto mb-8 p-4 rounded-xl bg-[#111315] border border-[#D6FF3F]/50 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#F5F3EF]">
              {lang === 'ar' ? 'الباقة المختارة:' : 'Selected Plan:'}{' '}
              <span className="text-[#D6FF3F]">{selectedPlan.name}</span>
            </div>
            <div className="font-mono-tech text-sm font-bold text-[#F5F3EF]">
              {selectedPlan.price}
            </div>
          </div>
        )}

        {/* 3 Steps Container */}
        <div className="rounded-2xl bg-[#111315] border border-white/10 p-6 sm:p-8 mb-10">
          <div className="text-center mb-8">
            <p className="text-xs font-bold text-[#D6FF3F] mb-1">
              {lang === 'ar' ? '3 خطوات بسيطة لتفعيل اشتراكك وبدء رحلتك' : '3 easy steps to activate your coaching'}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-extrabold text-[#F5F3EF]">
              {lang === 'ar' ? 'خطوات تفعيل اشتراكك وبدء رحلتك' : 'Activation Steps'}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STEPS.map((s) => (
              <div
                key={s.num}
                className="rounded-xl bg-[#191C1F] border border-white/10 p-6 text-center space-y-3"
              >
                <div className="w-9 h-9 rounded-full bg-[#D6FF3F] text-[#111315] font-mono-tech font-extrabold text-sm flex items-center justify-center mx-auto">
                  {s.num}
                </div>
                <h4 className="font-display text-base font-extrabold text-[#F5F3EF]">
                  {s.title[lang]}
                </h4>
                <p className="text-xs sm:text-sm text-[#999D9F] leading-relaxed">
                  {s.desc[lang]}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* 2 Payment Method Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {dynamicMethods.map((method) => (
            <div
              key={method.id}
              className="rounded-2xl bg-[#111315] border border-white/10 p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#292D30] text-[#999D9F] border border-white/10">
                    {method.badge[lang]}
                  </span>
                  <span className={`text-xs font-mono-tech font-bold px-3 py-1 rounded-lg border ${method.tagColor}`}>
                    {method.tag}
                  </span>
                </div>

                <div>
                  <h4 className="font-display text-xl font-extrabold text-[#F5F3EF]">
                    {method.title[lang]}
                  </h4>
                  <p className="text-xs sm:text-sm text-[#999D9F] mt-1 leading-relaxed">
                    {method.desc[lang]}
                  </p>
                </div>

                <div className="space-y-3 pt-2">
                  {method.fields.map((f) => {
                    const isCopied = copiedKey === f.value;
                    return (
                      <div key={f.value}>
                        <span className="block text-[11px] text-[#999D9F] mb-1.5">
                          {f.label[lang]}
                        </span>
                        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#191C1F] border border-white/10">
                          <span className="font-mono-tech text-xs sm:text-sm text-[#F5F3EF] truncate dir-ltr" dir="ltr">
                            {f.value}
                          </span>
                          <button
                            onClick={() => handleCopy(f.value)}
                            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              isCopied
                                ? 'bg-[#D6FF3F] text-[#111315]'
                                : 'bg-[#292D30] text-[#F5F3EF] hover:bg-white/15'
                            }`}
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{isCopied ? (lang === 'ar' ? 'تم' : 'Copied') : (lang === 'ar' ? 'نسخ' : 'Copy')}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {method.hasButton && safeExternalUrl(siteConfig.payments.instapayLink) && (
                <a
                  href={safeExternalUrl(siteConfig.payments.instapayLink)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-xl bg-[#D6FF3F] text-[#111315] font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-[#e4ff75] transition-colors"
                >
                  <span>{method.hasButton[lang]}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>
          ))}
        </div>

        {/* WhatsApp Confirmation Button -> Opens ConfirmPaymentModal */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={onOpenConfirm}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-[#25D366] text-[#111315] font-extrabold text-sm hover:bg-[#2ee070] transition-colors shadow-[0_12px_35px_rgba(37,211,102,0.22)] cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
            <span>
              {lang === 'ar'
                ? `تأكيد الدفع وإرسال الإيصال عبر واتساب (${siteConfig.payments.whatsapp})`
                : `Confirm Payment & Send Receipt on WhatsApp (${siteConfig.payments.whatsapp})`}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
