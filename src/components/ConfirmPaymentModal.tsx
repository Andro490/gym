import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MessageCircle,
  Upload,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { PLANS, type DurationKey, type Lang } from '../data/coachingData';
import {
  formatWhatsAppDigits,
  getEffectivePlanPrice,
  safeExternalUrl,
  type SiteConfig,
} from '../store/siteConfig';

export type ModalStep = 'method' | 'confirm';

interface SelectedPayment {
  id: 'instapay' | 'vodafone1' | 'vodafone2';
  labelAr: string;
  labelEn: string;
  value: string;
  isLink?: boolean;
}

interface ConfirmPaymentModalProps {
  open: boolean;
  initialStep?: ModalStep;
  lang: Lang;
  siteConfig: SiteConfig;
  duration: DurationKey;
  selectedPlan?: { name: string; price: string } | null;
  onClose: () => void;
}

export const ConfirmPaymentModal: React.FC<ConfirmPaymentModalProps> = ({
  open,
  initialStep = 'method',
  lang,
  siteConfig,
  duration,
  selectedPlan,
  onClose,
}) => {
  const [step, setStep] = useState<ModalStep>(initialStep);
  const [selectedPayment, setSelectedPayment] = useState<SelectedPayment>({
    id: 'instapay',
    labelAr: 'إنستاباي (InstaPay)',
    labelEn: 'InstaPay',
    value: siteConfig.payments.instapay,
    isLink: true,
  });
  const [copiedVal, setCopiedVal] = useState<string | null>(null);

  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [planName, setPlanName] = useState('');
  const [planPrice, setPlanPrice] = useState('');
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [copyNotice, setCopyNotice] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const planOptions = PLANS.map((p) => {
    const eff = getEffectivePlanPrice(siteConfig, p.id, duration);
    const currency = lang === 'ar' ? 'جنيه' : 'EGP';
    return {
      id: p.id,
      name: p.name[lang],
      price: `${eff.displayPrice} ${currency}`,
      durationLabel: p.pricing[duration].durationText[lang],
    };
  });

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setCopiedVal(null);
      if (selectedPlan) {
        setPlanName(selectedPlan.name);
        setPlanPrice(selectedPlan.price);
      } else {
        const fallback = planOptions[1] ?? planOptions[0];
        setPlanName(fallback.name);
        setPlanPrice(fallback.price);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialStep, selectedPlan, duration, lang]);

  const copyValue = (val: string) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedVal(val);
    setTimeout(() => setCopiedVal(null), 1600);
  };

  const openInstaPayLink = () => {
    const safe = safeExternalUrl(siteConfig.payments.instapayLink);
    if (safe) {
      window.open(safe, '_blank', 'noopener,noreferrer');
    }
  };

  const handleChoosePayment = (pay: SelectedPayment) => {
    setSelectedPayment(pay);
    if (pay.isLink) {
      openInstaPayLink();
    }
    setStep('confirm');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setFileName(file.name);
    setCopyNotice(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const copyImageToClipboard = async (file: File): Promise<boolean> => {
    try {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        return false;
      }
      const imgUrl = URL.createObjectURL(file);
      const img = new Image();
      img.src = imgUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('load failed'));
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(imgUrl);
        return false;
      }
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(imgUrl);

      const pngBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png')
      );
      if (!pngBlob) return false;

      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': pngBlob }),
      ]);
      return true;
    } catch {
      return false;
    }
  };

  const canSubmit = firstName.trim().length > 0 && lastName.trim().length > 0;

  const handleSendWhatsApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    let imageCopied = false;
    if (selectedFile) {
      imageCopied = await copyImageToClipboard(selectedFile);
      if (imageCopied) {
        setCopyNotice(
          lang === 'ar'
            ? 'تم نسخ صورة الإيصال للحافظة — اضغط Ctrl+V داخل واتساب للصقها فوراً!'
            : 'Receipt screenshot copied — press Ctrl+V inside WhatsApp to paste it!'
        );
      }
    }

    const fullName = [firstName.trim(), middleName.trim(), lastName.trim()]
      .filter(Boolean)
      .join(' ');
    const digits = formatWhatsAppDigits(siteConfig.payments.whatsapp);
    const finalPlan = planName || selectedPlan?.name || planOptions[0].name;
    const finalPrice = planPrice || selectedPlan?.price || planOptions[0].price;

    const message =
      lang === 'ar'
        ? [
            'مرحباً كابتن فؤاد، أريد تأكيد الدفع والاشتراك:',
            `الاسم: ${fullName}`,
            `الباقة: ${finalPlan}`,
            `السعر: ${finalPrice}`,
            `طريقة الدفع: ${selectedPayment.labelAr} (${selectedPayment.value})`,
            fileName
              ? `إيصال التحويل: ${fileName} (سأرفق الصورة الآن)`
              : 'إيصال التحويل: سأرفق الصورة الآن',
          ].join('\n')
        : [
            'Hello Coach Fouad, I want to confirm my payment:',
            `Name: ${fullName}`,
            `Plan: ${finalPlan}`,
            `Price: ${finalPrice}`,
            `Payment Method: ${selectedPayment.labelEn} (${selectedPayment.value})`,
            fileName
              ? `Receipt: ${fileName} (attaching screenshot now)`
              : 'Receipt: attaching screenshot now',
          ].join('\n');

    const url = `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
    if (imageCopied) {
      setTimeout(() => {
        window.open(url, '_blank', 'noopener,noreferrer');
        onClose();
      }, 650);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
      onClose();
    }
  };

  const BackIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  const methodList: SelectedPayment[] = [
    {
      id: 'instapay',
      labelAr: 'إنستاباي (InstaPay)',
      labelEn: 'InstaPay',
      value: siteConfig.payments.instapay,
      isLink: true,
    },
    {
      id: 'vodafone1',
      labelAr: 'فودافون كاش',
      labelEn: 'Vodafone Cash',
      value: siteConfig.payments.vodafone1,
    },
    ...(siteConfig.payments.vodafone2
      ? [
          {
            id: 'vodafone2' as const,
            labelAr: 'فودافون كاش (احتياطي)',
            labelEn: 'Vodafone Cash (Backup)',
            value: siteConfig.payments.vodafone2,
          },
        ]
      : []),
  ];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[75] bg-[#111315]/88 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[480px] rounded-2xl bg-[#191C1F] border border-[#D6FF3F]/45 p-6 sm:p-7 shadow-[0_30px_100px_rgba(0,0,0,0.9)] my-auto"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
              className="absolute top-4 end-4 w-9 h-9 rounded-lg bg-[#111315] border border-white/15 text-[#999D9F] hover:text-[#F5F3EF] hover:border-[#D6FF3F]/60 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {step === 'method' ? (
              /* STEP 1: Choose Payment Method */
              <div className="space-y-5">
                <div className="space-y-1.5 pe-10">
                  <p className="text-xs font-bold text-[#999D9F]">
                    {lang === 'ar' ? 'أنت الآن تبدأ' : "YOU'RE STARTING"}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-black text-[#F5F3EF] leading-tight">
                    {planName}
                  </h3>
                  <div className="inline-flex items-baseline gap-1.5 px-3 py-1 rounded-lg bg-[#111315] border border-[#D6FF3F]/35">
                    <span className="font-mono-tech text-xl font-extrabold text-[#D6FF3F]" dir="ltr">
                      {planPrice}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#999D9F] pt-1">
                    {lang === 'ar'
                      ? 'اختر طريقة الدفع المناسبة لك للمتابعة:'
                      : 'Choose your payment method to continue:'}
                  </p>
                </div>

                <div className="space-y-3">
                  {methodList.map((m) => {
                    const isCopied = copiedVal === m.value;
                    if (m.isLink) {
                      return (
                        <div
                          key={m.id}
                          className="rounded-xl bg-[#D6FF3F] text-[#111315] p-3.5 space-y-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => handleChoosePayment(m)}
                            className="w-full flex items-center justify-between font-extrabold text-sm sm:text-base cursor-pointer"
                          >
                            <span>{lang === 'ar' ? m.labelAr : m.labelEn}</span>
                            <ExternalLink className="w-4 h-4 shrink-0" />
                          </button>
                          <div className="flex items-center justify-between gap-2 bg-[#111315]/12 rounded-lg px-3 py-2">
                            <span className="font-mono-tech text-xs sm:text-sm font-bold truncate" dir="ltr">
                              {m.value}
                            </span>
                            <button
                              type="button"
                              onClick={() => copyValue(m.value)}
                              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#111315] text-[#D6FF3F] text-xs font-bold cursor-pointer"
                            >
                              {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                              <span>{isCopied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : (lang === 'ar' ? 'نسخ' : 'Copy')}</span>
                            </button>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={m.id}
                        className="rounded-xl bg-[#111315] border border-white/15 hover:border-[#D6FF3F]/60 p-3.5 transition-colors space-y-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleChoosePayment(m)}
                          className="w-full flex items-center justify-between font-extrabold text-sm text-[#F5F3EF] cursor-pointer"
                        >
                          <span>{lang === 'ar' ? m.labelAr : m.labelEn}</span>
                          <span className="text-[11px] font-bold text-[#D6FF3F]">
                            {lang === 'ar' ? 'اختيار ←' : 'Select →'}
                          </span>
                        </button>
                        <div className="flex items-center justify-between gap-2 bg-[#191C1F] border border-white/10 rounded-lg px-3 py-2">
                          <span className="font-mono-tech text-sm sm:text-base font-bold text-[#D6FF3F]" dir="ltr">
                            {m.value}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyValue(m.value)}
                            className={`shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                              isCopied
                                ? 'bg-[#D6FF3F] text-[#111315]'
                                : 'bg-[#292D30] text-[#F5F3EF] hover:bg-white/15'
                            }`}
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{isCopied ? (lang === 'ar' ? 'تم النسخ' : 'Copied') : (lang === 'ar' ? 'نسخ' : 'Copy')}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setStep('confirm')}
                  className="w-full py-3 rounded-xl border border-white/10 bg-[#292D30]/60 text-xs font-bold text-[#F5F3EF] hover:border-[#D6FF3F]/50 transition-colors cursor-pointer"
                >
                  {lang === 'ar'
                    ? 'حوّلت المبلغ بالفعل — متابعة لتأكيد الدفع'
                    : 'I already paid — Continue to confirm'}
                </button>
              </div>
            ) : (
              /* STEP 2: Confirm Payment Form & Send to WhatsApp */
              <div>
                <div className="space-y-1.5 mb-4 pe-10">
                  <button
                    type="button"
                    onClick={() => setStep('method')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#999D9F] hover:text-[#D6FF3F] mb-1 cursor-pointer"
                  >
                    <BackIcon className="w-3.5 h-3.5" />
                    <span>{lang === 'ar' ? 'تغيير طريقة الدفع' : 'Change payment method'}</span>
                  </button>
                  <p className="text-xs font-bold text-[#999D9F]">
                    {lang === 'ar' ? 'خطوة أخيرة' : 'ALMOST DONE'}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-black text-[#F5F3EF]">
                    {lang === 'ar' ? 'تأكيد الدفع والاشتراك' : 'CONFIRM YOUR PAYMENT'}
                  </h3>
                </div>

                {/* Prominent Selected Payment Number Box with Copy Button */}
                <div className="mb-4 rounded-xl bg-[#111315] border border-[#D6FF3F]/50 p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-[#999D9F]">
                      {lang === 'ar' ? selectedPayment.labelAr : selectedPayment.labelEn}
                    </span>
                    <span className="font-mono-tech font-bold text-[#D6FF3F]" dir="ltr">
                      {planPrice}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 bg-[#191C1F] border border-white/10 rounded-lg px-3 py-2.5">
                    <span className="font-mono-tech text-sm sm:text-base font-extrabold text-[#F5F3EF] truncate" dir="ltr">
                      {selectedPayment.value}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyValue(selectedPayment.value)}
                      className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                        copiedVal === selectedPayment.value
                          ? 'bg-[#D6FF3F] text-[#111315]'
                          : 'bg-[#D6FF3F]/15 text-[#D6FF3F] border border-[#D6FF3F]/35 hover:bg-[#D6FF3F] hover:text-[#111315]'
                      }`}
                    >
                      {copiedVal === selectedPayment.value ? (
                        <Check className="w-3.5 h-3.5" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {copiedVal === selectedPayment.value
                          ? lang === 'ar' ? 'تم النسخ' : 'Copied'
                          : lang === 'ar' ? 'نسخ' : 'Copy'}
                      </span>
                    </button>
                  </div>
                </div>

                <form onSubmit={handleSendWhatsApp} className="space-y-3">
                  {/* Plan Selector */}
                  <select
                    value={planName}
                    onChange={(e) => {
                      const found = planOptions.find((o) => o.name === e.target.value);
                      if (found) {
                        setPlanName(found.name);
                        setPlanPrice(found.price);
                      }
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-[#111315] border border-white/15 text-sm font-bold text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                  >
                    {planOptions.map((o) => (
                      <option key={o.id} value={o.name}>
                        {o.name} — {o.price} ({o.durationLabel})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم الأول' : 'First name'}
                    className="w-full px-4 py-3 rounded-xl bg-[#111315] border border-white/10 text-sm text-[#F5F3EF] placeholder:text-[#999D9F]/60 focus:outline-none focus:border-[#D6FF3F]"
                  />

                  <input
                    type="text"
                    value={middleName}
                    onChange={(e) => setMiddleName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم الأوسط (اختياري)' : 'Middle name'}
                    className="w-full px-4 py-3 rounded-xl bg-[#111315] border border-white/10 text-sm text-[#F5F3EF] placeholder:text-[#999D9F]/60 focus:outline-none focus:border-[#D6FF3F]"
                  />

                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={lang === 'ar' ? 'الاسم الأخير' : 'Last name'}
                    className="w-full px-4 py-3 rounded-xl bg-[#111315] border border-white/10 text-sm text-[#F5F3EF] placeholder:text-[#999D9F]/60 focus:outline-none focus:border-[#D6FF3F]"
                  />

                  {/* Upload Screenshot */}
                  <div className="pt-1 space-y-2">
                    <label className="block text-xs font-bold text-[#999D9F]">
                      {lang === 'ar' ? 'ارفع صورة إيصال التحويل' : 'Upload payment screenshot'}
                    </label>
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="w-full rounded-xl border border-dashed border-white/20 bg-[#111315] hover:border-[#D6FF3F]/60 p-4 flex flex-col items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      {previewUrl ? (
                        <div className="flex items-center gap-3 w-full">
                          <img
                            src={previewUrl}
                            alt="Receipt preview"
                            className="w-11 h-11 rounded-lg object-cover border border-white/10 shrink-0"
                          />
                          <div className="min-w-0 flex-1 text-start">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#D6FF3F]">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>{lang === 'ar' ? 'تم اختيار الصورة' : 'Screenshot selected'}</span>
                            </div>
                            <p className="text-[11px] text-[#999D9F] truncate mt-0.5">
                              {fileName}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-5 h-5 text-[#999D9F]" />
                          <span className="text-xs font-semibold text-[#999D9F]">
                            {lang === 'ar'
                              ? 'اضغط لرفع صورة إيصال التحويل'
                              : 'Tap to upload your payment screenshot'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>

                  {copyNotice && (
                    <div className="rounded-xl bg-[#D6FF3F]/15 border border-[#D6FF3F]/45 px-3.5 py-2.5 text-xs font-bold text-[#D6FF3F] text-center">
                      {copyNotice}
                    </div>
                  )}

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className={`w-full py-4 mt-1 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all ${
                      canSubmit
                        ? 'bg-[#D6FF3F] text-[#111315] hover:bg-[#e4ff75] cursor-pointer shadow-[0_0_25px_rgba(214,255,63,0.22)]'
                        : 'bg-[#292D30] text-[#999D9F] cursor-not-allowed'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>
                      {lang === 'ar'
                        ? 'إرسال على واتساب كابتن فؤاد'
                        : "SEND TO FOUAD'S WHATSAPP"}
                    </span>
                  </button>

                  <p className="text-[11px] text-[#999D9F] text-center leading-relaxed pt-1">
                    {lang === 'ar'
                      ? 'عند الضغط يتم نسخ صورة الإيصال تلقائياً وفتح واتساب — اضغط Ctrl+V (لصق) داخل المحادثة ثم أرسل.'
                      : 'Pressing send copies your receipt automatically and opens WhatsApp — press Ctrl+V (paste) inside the chat and hit send.'}
                  </p>
                </form>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
