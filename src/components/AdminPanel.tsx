import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  Tag,
  Trash2,
  Wallet,
} from 'lucide-react';
import { type DurationKey } from '../data/coachingData';
import {
  type EditableTransformation,
  type PlanTextConfig,
  type SiteConfig,
  autoTranslateArToEn,
  compressImageFile,
  resetSiteConfig,
  saveSiteConfig,
  saveSiteConfigRemote,
  uploadImageRemote,
} from '../store/siteConfig';
import { PromoPopup } from './PromoPopup';

interface AdminPanelProps {
  config: SiteConfig;
  onUpdateConfig: (next: SiteConfig) => void;
  onBackToSite: () => void;
  onLogout?: () => void;
}

const PLAN_LABELS: { id: 'standard' | 'advanced' | 'vip'; name: string }[] = [
  { id: 'standard', name: 'الباقة الأساسية (Standard)' },
  { id: 'advanced', name: 'الباقة المتقدمة (Advanced)' },
  { id: 'vip', name: 'باقة النخبة (VIP)' },
];

const DURATIONS: { id: DurationKey; label: string }[] = [
  { id: '3m', label: '٣ شهور' },
  { id: '6m', label: '٦ شهور' },
  { id: '12m', label: '١٢ شهر' },
];

export const AdminPanel: React.FC<AdminPanelProps> = ({
  config,
  onUpdateConfig,
  onBackToSite,
  onLogout,
}) => {
  const [draft, setDraft] = useState<SiteConfig>(config);
  const [globalDiscount, setGlobalDiscount] = useState<number>(25);
  const [savedToast, setSavedToast] = useState<'saved' | 'error' | null>(null);
  const [translating, setTranslating] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const applyGlobalDiscount = (pct: number) => {
    const cleanPct = Math.min(90, Math.max(0, Math.round(pct)));
    setGlobalDiscount(cleanPct);

    const parseNum = (s: string) => Number(s.replace(/[^\d.]/g, '')) || 0;
    const formatNum = (n: number) => Math.round(n).toLocaleString('en-US');

    const nextPrices = { ...draft.prices };
    (['standard', 'advanced', 'vip'] as const).forEach((planId) => {
      (['3m', '6m', '12m'] as const).forEach((dur) => {
        const base =
          parseNum(draft.prices[planId][dur].oldPrice) ||
          parseNum(draft.prices[planId][dur].price);
        const discounted = cleanPct > 0 ? base * (1 - cleanPct / 100) : base;
        nextPrices[planId] = {
          ...nextPrices[planId],
          [dur]: {
            oldPrice: formatNum(base),
            price: formatNum(discounted),
            discountPercent: cleanPct,
          },
        };
      });
    });

    persistDraft({
      ...draft,
      discountEnabled: cleanPct > 0,
      prices: nextPrices,
    });
  };

  const updatePrice = (
    planId: 'standard' | 'advanced' | 'vip',
    duration: DurationKey,
    field: 'price' | 'oldPrice' | 'discountPercent',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      prices: {
        ...prev.prices,
        [planId]: {
          ...prev.prices[planId],
          [duration]: {
            ...prev.prices[planId][duration],
            [field]: field === 'discountPercent' ? Number(value) || 0 : value,
          },
        },
      },
    }));
  };

  const updatePlanText = (
    planId: 'standard' | 'advanced' | 'vip',
    field: 'badgeAr' | 'subtitleAr' | 'nameAr' | 'descAr' | 'noteAr' | 'ctaAr',
    value: string
  ) => {
    const mirrorMap: Record<typeof field, keyof PlanTextConfig> = {
      badgeAr: 'badgeEn',
      subtitleAr: 'subtitleEn',
      nameAr: 'nameEn',
      descAr: 'descEn',
      noteAr: 'noteEn',
      ctaAr: 'ctaEn',
    };
    const mirrorField = mirrorMap[field];
    setDraft((prev) => ({
      ...prev,
      planTexts: {
        ...prev.planTexts,
        [planId]: {
          ...prev.planTexts[planId],
          [field]: value,
          [mirrorField]: value,
        },
      },
    }));
  };

  const updatePlanFeature = (
    planId: 'standard' | 'advanced' | 'vip',
    idx: number,
    patch: { textAr?: string; highlighted?: boolean }
  ) => {
    setDraft((prev) => ({
      ...prev,
      planTexts: {
        ...prev.planTexts,
        [planId]: {
          ...prev.planTexts[planId],
          features: prev.planTexts[planId].features.map((f, i) =>
            i === idx
              ? {
                  ...f,
                  ...patch,
                  ...(patch.textAr !== undefined ? { textEn: patch.textAr } : {}),
                }
              : f
          ),
        },
      },
    }));
  };

  const addPlanFeature = (planId: 'standard' | 'advanced' | 'vip') => {
    setDraft((prev) => ({
      ...prev,
      planTexts: {
        ...prev.planTexts,
        [planId]: {
          ...prev.planTexts[planId],
          features: [
            ...prev.planTexts[planId].features,
            { textAr: 'ميزة جديدة', textEn: 'ميزة جديدة', highlighted: false },
          ],
        },
      },
    }));
  };

  const deletePlanFeature = (
    planId: 'standard' | 'advanced' | 'vip',
    idx: number
  ) => {
    setDraft((prev) => ({
      ...prev,
      planTexts: {
        ...prev.planTexts,
        [planId]: {
          ...prev.planTexts[planId],
          features: prev.planTexts[planId].features.filter((_, i) => i !== idx),
        },
      },
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploadedUrl = await uploadImageRemote(file);
      const imageUrl = uploadedUrl || (await compressImageFile(file, 900, 0.8));
      setDraft((prev) => ({
        ...prev,
        promo: { ...prev.promo, imageUrl },
      }));
    } catch {
      // ignore
    }
  };

  const handleSave = async () => {
    setTranslating(true);
    try {
      // Auto-translate Arabic fields to English so the admin never has to type English manually
      const translatedTransforms = await Promise.all(
        draft.transformations.map(async (item) => {
          const [nameEn, durationEn, statsEn, storyEn] = await Promise.all([
            autoTranslateArToEn(item.nameAr),
            autoTranslateArToEn(item.durationAr),
            autoTranslateArToEn(item.statsAr),
            autoTranslateArToEn(item.storyAr),
          ]);
          return {
            ...item,
            nameEn: nameEn || item.nameAr,
            durationEn: durationEn || item.durationAr,
            statsEn: statsEn || item.statsAr,
            storyEn: storyEn || item.storyAr,
          };
        })
      );

      const translatedPlanTextsEntries = await Promise.all(
        (['standard', 'advanced', 'vip'] as const).map(async (planId) => {
          const p = draft.planTexts[planId];
          const [badgeEn, subtitleEn, nameEn, descEn, noteEn, ctaEn, features] =
            await Promise.all([
              p.badgeAr.trim() ? autoTranslateArToEn(p.badgeAr) : Promise.resolve(''),
              autoTranslateArToEn(p.subtitleAr),
              autoTranslateArToEn(p.nameAr),
              autoTranslateArToEn(p.descAr),
              autoTranslateArToEn(p.noteAr),
              autoTranslateArToEn(p.ctaAr),
              Promise.all(
                p.features.map(async (f) => ({
                  ...f,
                  textEn: (await autoTranslateArToEn(f.textAr)) || f.textAr,
                }))
              ),
            ]);
          return [
            planId,
            {
              ...p,
              badgeEn,
              subtitleEn: subtitleEn || p.subtitleAr,
              nameEn: nameEn || p.nameAr,
              descEn: descEn || p.descAr,
              noteEn: noteEn || p.noteAr,
              ctaEn: ctaEn || p.ctaAr,
              features,
            },
          ] as const;
        })
      );

      const finalConfig: SiteConfig = {
        ...draft,
        planTexts: Object.fromEntries(translatedPlanTextsEntries) as SiteConfig['planTexts'],
        transformations: translatedTransforms,
      };
      setDraft(finalConfig);
      const okRemote = await saveSiteConfigRemote(finalConfig);
      const okLocal = saveSiteConfig(finalConfig);
      onUpdateConfig(finalConfig);
      setSavedToast(okRemote || okLocal ? 'saved' : 'error');
    } catch {
      const okRemote = await saveSiteConfigRemote(draft);
      const okLocal = saveSiteConfig(draft);
      onUpdateConfig(draft);
      setSavedToast(okRemote || okLocal ? 'saved' : 'error');
    } finally {
      setTranslating(false);
      setTimeout(() => setSavedToast(null), 2600);
    }
  };

  const handleReset = async () => {
    const fresh = resetSiteConfig();
    setDraft(fresh);
    onUpdateConfig(fresh);
    await saveSiteConfigRemote(fresh);
    setSavedToast('saved');
    setTimeout(() => setSavedToast(null), 2200);
  };

  const persistDraft = (next: SiteConfig) => {
    setDraft(next);
    const okLocal = saveSiteConfig(next);
    onUpdateConfig(next);
    void saveSiteConfigRemote(next).then((okRemote) => {
      setSavedToast(okRemote || okLocal ? 'saved' : 'error');
      setTimeout(() => setSavedToast(null), 2200);
    });
  };

  const handleAddTransformation = () => {
    const newItem: EditableTransformation = {
      id: `t-${Date.now()}`,
      nameAr: 'متدرب جديد',
      nameEn: 'متدرب جديد',
      durationAr: '٣ شهور',
      durationEn: '٣ شهور',
      statsAr: '-10 كجم دهون',
      statsEn: '-10 كجم دهون',
      storyAr: 'تحول حقيقي بالالتزام بالخطة الغذائية والتدريب المستمر.',
      storyEn: 'تحول حقيقي بالالتزام بالخطة الغذائية والتدريب المستمر.',
      beforeImg: '/images/transform-1-before.jpg',
      afterImg: '/images/transform-1-after.jpg',
    };
    const next: SiteConfig = {
      ...draft,
      transformations: [newItem, ...draft.transformations],
    };
    persistDraft(next);
  };

  const handleUpdateTransformation = (
    id: string,
    field: keyof EditableTransformation,
    value: string
  ) => {
    // Sync English fallback immediately so stale default English text never shows
    const mirrorMap: Partial<Record<keyof EditableTransformation, keyof EditableTransformation>> = {
      nameAr: 'nameEn',
      durationAr: 'durationEn',
      statsAr: 'statsEn',
      storyAr: 'storyEn',
    };
    const mirrorField = mirrorMap[field];
    const next: SiteConfig = {
      ...draft,
      transformations: draft.transformations.map((item) =>
        item.id === id
          ? { ...item, [field]: value, ...(mirrorField ? { [mirrorField]: value } : {}) }
          : item
      ),
    };
    persistDraft(next);
  };

  const handleDeleteTransformation = (id: string) => {
    const next: SiteConfig = {
      ...draft,
      transformations: draft.transformations.filter((item) => item.id !== id),
    };
    persistDraft(next);
  };

  const handleUploadTransformImg = async (
    id: string,
    field: 'beforeImg' | 'afterImg',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const uploadedUrl = await uploadImageRemote(file);
      const finalUrl = uploadedUrl || (await compressImageFile(file, 720, 0.78));
      handleUpdateTransformation(id, field, finalUrl);
    } catch {
      // ignore
    }
  };

  const handleUploadWhatsappReviews = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    try {
      const urlList = await Promise.all(
        files.map(async (f) => {
          const uploaded = await uploadImageRemote(f);
          return uploaded || (await compressImageFile(f, 700, 0.76));
        })
      );
      const newShots = urlList.map((imageUrl, idx) => ({
        id: `wa-${Date.now()}-${idx}`,
        imageUrl,
      }));
      persistDraft({
        ...draft,
        whatsappReviews: [...newShots, ...draft.whatsappReviews],
      });
    } catch {
      // ignore
    }
    e.target.value = '';
  };

  const handleDeleteWhatsappReview = (id: string) => {
    persistDraft({
      ...draft,
      whatsappReviews: draft.whatsappReviews.filter((item) => item.id !== id),
    });
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#111315] text-[#F5F3EF] pb-20">
      {/* Top Sticky Admin Bar */}
      <header className="sticky top-0 z-40 bg-[#111315]/92 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#191C1F] border border-white/10 text-xs font-bold text-[#F5F3EF] hover:border-[#D6FF3F]/60 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة للموقع</span>
            </button>
            <div>
              <h1 className="font-display text-lg sm:text-xl font-black text-[#F5F3EF]">
                لوحة التحكم <span className="text-[#D6FF3F]">· الأدمن</span>
              </h1>
              <p className="text-[11px] font-mono-tech text-[#999D9F]">
                رابط مباشر: /#/admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {onLogout && (
              <button
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-bold text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>خروج</span>
              </button>
            )}
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-xs font-bold text-[#999D9F] hover:text-[#F5F3EF] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>إعادة الافتراضي</span>
            </button>
            <button
              onClick={handleSave}
              disabled={translating}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer disabled:opacity-70 ${
                savedToast === 'error'
                  ? 'bg-red-500 text-white'
                  : 'bg-[#D6FF3F] text-[#111315] hover:bg-[#e4ff75]'
              }`}
            >
              {savedToast === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              <span>
                {translating
                  ? 'جاري الترجمة والحفظ...'
                  : savedToast === 'saved'
                  ? 'تم الحفظ والترجمة!'
                  : savedToast === 'error'
                  ? 'حجم الصور كبير جداً'
                  : 'حفظ وترجمة تلقائية'}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-5 sm:px-8 pt-10 space-y-8">
        {/* 1. Discount & Promo Popup Section */}
        <section className="rounded-2xl bg-[#191C1F] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#292D30] text-[#D6FF3F] flex items-center justify-center">
                <Tag className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#F5F3EF]">
                  إعدادات الخصم وبوكس العرض (Popup)
                </h2>
                <p className="text-xs text-[#999D9F]">
                  فعّل الخصم ليظهر تلقائياً على الباقات، وفعّل البوب أب ليظهر مربع الصورة للزوار عند دخول الموقع.
                </p>
              </div>
            </div>

            <button
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111315] border border-[#D6FF3F]/40 text-[#D6FF3F] text-xs font-bold hover:bg-[#D6FF3F]/10 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>معاينة المربع</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Toggle Discount on Plans */}
            <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#111315] border border-white/10 cursor-pointer">
              <div>
                <div className="text-sm font-bold text-[#F5F3EF]">
                  إظهار الخصم على كروت الباقات
                </div>
                <div className="text-xs text-[#999D9F] mt-0.5">
                  يعرض السعر قبل الخصم مشطوباً + نسبة الخصم
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.discountEnabled}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  if (!enabled) {
                    applyGlobalDiscount(0);
                  } else {
                    persistDraft({ ...draft, discountEnabled: true });
                  }
                }}
                className="w-5 h-5 accent-[#D6FF3F] cursor-pointer"
              />
            </label>

            {/* Toggle Promo Popup */}
            <label className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#111315] border border-white/10 cursor-pointer">
              <div>
                <div className="text-sm font-bold text-[#F5F3EF]">
                  إظهار مربع العرض (Popup) للزوار
                </div>
                <div className="text-xs text-[#999D9F] mt-0.5">
                  يظهر عند فتح الموقع مع صورة العرض وزر للباقات
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.promo.enabled}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    promo: { ...p.promo, enabled: e.target.checked },
                  }))
                }
                className="w-5 h-5 accent-[#D6FF3F] cursor-pointer"
              />
            </label>
          </div>

          {/* Global Discount Percentage Control */}
          <div className="rounded-xl bg-[#111315] border border-[#D6FF3F]/30 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#F5F3EF]">
                  تحديد نسبة الخصم على جميع الباقات
                </div>
                <div className="text-xs text-[#999D9F] mt-0.5">
                  اكتب النسبة واضغط تطبيق ليتم حساب الأسعار الجديدة تلقائياً وتفعيل شارة الخصم.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative w-24">
                  <input
                    type="number"
                    min={0}
                    max={90}
                    dir="ltr"
                    value={globalDiscount}
                    onChange={(e) => setGlobalDiscount(Number(e.target.value) || 0)}
                    className="w-full px-3 py-2.5 pe-7 rounded-xl bg-[#191C1F] border border-white/15 text-sm font-mono-tech font-bold text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                  />
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-mono-tech text-[#D6FF3F]">
                    %
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => applyGlobalDiscount(globalDiscount)}
                  className="px-4 py-2.5 rounded-xl bg-[#D6FF3F] text-[#111315] text-xs font-extrabold hover:bg-[#e4ff75] transition-colors cursor-pointer"
                >
                  تطبيق الخصم
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-[#999D9F] me-1">نسب سريعة:</span>
              <button
                type="button"
                onClick={() => applyGlobalDiscount(0)}
                className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  !draft.discountEnabled || globalDiscount === 0
                    ? 'bg-[#D6FF3F] text-[#111315] border-[#D6FF3F]'
                    : 'bg-[#191C1F] text-[#F5F3EF] border-white/10 hover:border-[#D6FF3F]/60'
                }`}
              >
                بدون خصم (السعر الأصلي)
              </button>
              {[10, 20, 25, 30, 40, 50].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => applyGlobalDiscount(pct)}
                  className={`px-3 py-1 rounded-lg font-mono-tech text-xs font-bold border transition-colors cursor-pointer ${
                    globalDiscount === pct && draft.discountEnabled
                      ? 'bg-[#D6FF3F] text-[#111315] border-[#D6FF3F]'
                      : 'bg-[#191C1F] text-[#F5F3EF] border-white/10 hover:border-[#D6FF3F]/60'
                  }`}
                >
                  {pct}%
                </button>
              ))}
            </div>
          </div>

          {/* Image Upload & Button Text */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#111315] aspect-[4/4.2] max-w-[300px]">
                <img
                  src={draft.promo.imageUrl || '/images/FOUAD-DyDnEgYI.png'}
                  alt="معاينة صورة العرض"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#999D9F] mb-2">
                  رفع صورة العرض من جهازك
                </label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#292D30] border border-white/15 text-sm font-bold text-[#F5F3EF] hover:border-[#D6FF3F] hover:text-[#D6FF3F] transition-colors cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>اختر صورة للعرض</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#999D9F] mb-1.5">
                    نص الزرار (عربي)
                  </label>
                  <input
                    type="text"
                    value={draft.promo.buttonLabelAr}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        promo: { ...p.promo, buttonLabelAr: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#111315] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#999D9F] mb-1.5">
                    Button Text (English)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={draft.promo.buttonLabelEn}
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        promo: { ...p.promo, buttonLabelEn: e.target.value },
                      }))
                    }
                    className="w-full px-4 py-2.5 rounded-xl bg-[#111315] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Plan Prices & Text Management */}
        <section className="rounded-2xl bg-[#191C1F] border border-white/10 p-6 sm:p-8 space-y-6">
          <h2 className="font-display text-xl font-extrabold text-[#F5F3EF] border-b border-white/10 pb-4">
            أسعار ونصوص الباقات (بالجنيه المصري)
          </h2>

          <div className="space-y-6">
            {PLAN_LABELS.map((plan) => {
              const txt = draft.planTexts[plan.id];
              return (
                <div
                  key={plan.id}
                  className="rounded-xl bg-[#111315] border border-white/10 p-5 space-y-5"
                >
                  <h3 className="font-display text-base font-extrabold text-[#D6FF3F]">
                    {txt.nameAr || plan.name}
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {DURATIONS.map((dur) => {
                      const cell = draft.prices[plan.id][dur.id];
                      return (
                        <div
                          key={dur.id}
                          className="rounded-lg bg-[#191C1F] border border-white/5 p-3.5 space-y-2.5"
                        >
                          <div className="text-xs font-bold text-[#F5F3EF]">
                            مدة: {dur.label}
                          </div>
                          <div>
                            <label className="block text-[10px] text-[#999D9F] mb-1">
                              السعر الحالي
                            </label>
                            <input
                              type="text"
                              dir="ltr"
                              value={cell.price}
                              onChange={(e) =>
                                updatePrice(plan.id, dur.id, 'price', e.target.value)
                              }
                              className="w-full px-3 py-2 rounded-lg bg-[#111315] border border-white/10 text-sm font-mono-tech text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] text-[#999D9F] mb-1">
                                السعر قبل الخصم
                              </label>
                              <input
                                type="text"
                                dir="ltr"
                                value={cell.oldPrice}
                                onChange={(e) =>
                                  updatePrice(plan.id, dur.id, 'oldPrice', e.target.value)
                                }
                                className="w-full px-2.5 py-2 rounded-lg bg-[#111315] border border-white/10 text-xs font-mono-tech text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] text-[#999D9F] mb-1">
                                الخصم %
                              </label>
                              <input
                                type="number"
                                min={0}
                                max={95}
                                dir="ltr"
                                value={cell.discountPercent}
                                onChange={(e) =>
                                  updatePrice(
                                    plan.id,
                                    dur.id,
                                    'discountPercent',
                                    e.target.value
                                  )
                                }
                                className="w-full px-2.5 py-2 rounded-lg bg-[#111315] border border-white/10 text-xs font-mono-tech text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Editable Texts & Features for this Plan */}
                  <div className="border-t border-white/10 pt-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-[#F5F3EF]">
                          تعديل الكلام المكتوب داخل الباقة
                        </h4>
                        <p className="text-[11px] text-[#999D9F]">
                          اكتب بالعربي فقط — الترجمة الإنجليزية تتم تلقائياً عند الضغط على زر «حفظ وترجمة تلقائية».
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          اسم الباقة
                        </label>
                        <input
                          type="text"
                          value={txt.nameAr}
                          onChange={(e) => updatePlanText(plan.id, 'nameAr', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          العنوان الفرعي الصغير
                        </label>
                        <input
                          type="text"
                          value={txt.subtitleAr}
                          onChange={(e) =>
                            updatePlanText(plan.id, 'subtitleAr', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          شارة أعلى الكارت (اختياري)
                        </label>
                        <input
                          type="text"
                          value={txt.badgeAr}
                          placeholder="مثال: الخيار الأكثر طلباً"
                          onChange={(e) => updatePlanText(plan.id, 'badgeAr', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          نص زرار الاشتراك
                        </label>
                        <input
                          type="text"
                          value={txt.ctaAr}
                          onChange={(e) => updatePlanText(plan.id, 'ctaAr', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          الوصف أسفل اسم الباقة
                        </label>
                        <input
                          type="text"
                          value={txt.descAr}
                          onChange={(e) => updatePlanText(plan.id, 'descAr', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          الملاحظة أسفل السعر
                        </label>
                        <input
                          type="text"
                          value={txt.noteAr}
                          onChange={(e) => updatePlanText(plan.id, 'noteAr', e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                    </div>

                    {/* Features List Editor */}
                    <div className="space-y-2.5 pt-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#F5F3EF]">
                          مميزات الباقة ({txt.features.length})
                        </span>
                        <button
                          type="button"
                          onClick={() => addPlanFeature(plan.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D6FF3F]/15 border border-[#D6FF3F]/40 text-[#D6FF3F] text-xs font-bold hover:bg-[#D6FF3F]/25 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>إضافة ميزة</span>
                        </button>
                      </div>

                      <div className="space-y-2">
                        {txt.features.map((feat, idx) => (
                          <div
                            key={idx}
                            className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-xl bg-[#191C1F] border border-white/10 p-2.5"
                          >
                            <input
                              type="text"
                              value={feat.textAr}
                              onChange={(e) =>
                                updatePlanFeature(plan.id, idx, { textAr: e.target.value })
                              }
                              className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-[#111315] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                            />
                            <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#111315] border border-white/10 text-[11px] font-bold text-[#999D9F] hover:text-[#F5F3EF] cursor-pointer shrink-0">
                              <input
                                type="checkbox"
                                checked={Boolean(feat.highlighted)}
                                onChange={(e) =>
                                  updatePlanFeature(plan.id, idx, {
                                    highlighted: e.target.checked,
                                  })
                                }
                                className="w-3.5 h-3.5 accent-[#D6FF3F] cursor-pointer"
                              />
                              <span>مميزة</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => deletePlanFeature(plan.id, idx)}
                              aria-label="حذف الميزة"
                              className="p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. Payment & WhatsApp Numbers */}
        <section className="rounded-2xl bg-[#191C1F] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3 border-b border-white/10 pb-4">
            <div className="w-10 h-10 rounded-xl bg-[#292D30] text-[#D6FF3F] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#F5F3EF]">
                أرقام الدفع وواتساب
              </h2>
              <p className="text-xs text-[#999D9F]">
                أي تعديل هنا يتحدث مباشرة في قسم طرق الدفع وزر تأكيد الواتساب.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { key: 'whatsapp', label: 'رقم واتساب التأكيد' },
              { key: 'instapay', label: 'اسم مستخدم إنستاباي (InstaPay Username)' },
              { key: 'instapayLink', label: 'رابط فتح تطبيق إنستاباي (https://ipn.eg/S/...)' },
              { key: 'vodafone1', label: 'فودافون كاش (الرقم الأساسي)' },
              { key: 'vodafone2', label: 'فودافون كاش (الرقم الاحتياطي)' },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-bold text-[#999D9F] mb-1.5">
                  {field.label}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={draft.payments[field.key as keyof SiteConfig['payments']]}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      payments: {
                        ...p.payments,
                        [field.key]: e.target.value,
                      },
                    }))
                  }
                  className="w-full px-4 py-3 rounded-xl bg-[#111315] border border-white/10 text-sm font-mono-tech text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                />
              </div>
            ))}
          </div>
        </section>
        {/* 4. Transformations (Before & After) Manager */}
        <section className="rounded-2xl bg-[#191C1F] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#F5F3EF]">
                إدارة نتائج التحول (قبل وبعد){' '}
                <span className="font-mono-tech text-sm text-[#D6FF3F]">
                  ({draft.transformations.length})
                </span>
              </h2>
              <p className="text-xs text-[#999D9F] mt-0.5">
                أي إضافة أو تعديل أو حذف بيتحفظ تلقائياً فوراً ويظهر مباشرة في الموقع.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddTransformation}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D6FF3F] text-[#111315] text-xs font-extrabold hover:bg-[#e4ff75] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة تحول جديد</span>
            </button>
          </div>

          <div className="space-y-5">
            {draft.transformations.map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-[#111315] border border-white/10 p-5 space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-extrabold text-[#D6FF3F]">
                    {item.nameAr || 'تحول جديد'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteTransformation(item.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-xs font-bold hover:bg-red-500/20 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Before & After Uploads */}
                  <div className="lg:col-span-5 grid grid-cols-2 gap-3">
                    {(['beforeImg', 'afterImg'] as const).map((field) => (
                      <label
                        key={field}
                        className="group relative rounded-xl overflow-hidden border border-white/15 bg-[#191C1F] aspect-[3/4] cursor-pointer block"
                      >
                        <img
                          src={item[field]}
                          alt={field === 'beforeImg' ? 'قبل' : 'بعد'}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-0 bg-[#111315]/55 flex flex-col items-center justify-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
                          <ImagePlus className="w-5 h-5 text-[#D6FF3F]" />
                          <span className="text-[11px] font-bold text-[#F5F3EF]">
                            {field === 'beforeImg' ? 'صورة قبل (BEFORE)' : 'صورة بعد (AFTER)'}
                          </span>
                        </div>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleUploadTransformImg(item.id, field, e)}
                        />
                      </label>
                    ))}
                  </div>

                  {/* Text Fields */}
                  <div className="lg:col-span-7 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          اسم المتدرب
                        </label>
                        <input
                          type="text"
                          value={item.nameAr}
                          onChange={(e) =>
                            handleUpdateTransformation(item.id, 'nameAr', e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                          وقت التغيير (المدة)
                        </label>
                        <input
                          type="text"
                          value={item.durationAr}
                          onChange={(e) =>
                            handleUpdateTransformation(item.id, 'durationAr', e.target.value)
                          }
                          placeholder="مثال: شهرين"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                        النتيجة المختصرة (تظهر باللون الفسفوري)
                      </label>
                      <input
                        type="text"
                        value={item.statsAr}
                        onChange={(e) =>
                          handleUpdateTransformation(item.id, 'statsAr', e.target.value)
                        }
                        placeholder="مثال: -9 كجم دهون · عضل صافي"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#999D9F] mb-1">
                        الوصف / قصة التحول
                      </label>
                      <textarea
                        rows={3}
                        value={item.storyAr}
                        onChange={(e) =>
                          handleUpdateTransformation(item.id, 'storyAr', e.target.value)
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#191C1F] border border-white/10 text-sm text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F] resize-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. WhatsApp Reviews Screenshots Manager */}
        <section className="rounded-2xl bg-[#191C1F] border border-white/10 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[#F5F3EF]">
                إدارة اسكرينات آراء العملاء (واتساب){' '}
                <span className="font-mono-tech text-sm text-[#D6FF3F]">
                  ({draft.whatsappReviews.length})
                </span>
              </h2>
              <p className="text-xs text-[#999D9F] mt-0.5">
                ارفع صورة أو عدة اسكرينات لمحادثات واتساب مرة واحدة — بتتحفظ وتظهر تلقائياً في الموقع.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  persistDraft({
                    ...draft,
                    showWhatsappReviews: !draft.showWhatsappReviews,
                  })
                }
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer ${
                  draft.showWhatsappReviews
                    ? 'bg-[#111315] border-[#D6FF3F]/50 text-[#D6FF3F] hover:bg-[#D6FF3F]/10'
                    : 'bg-red-500/10 border-red-500/40 text-red-300 hover:bg-red-500/20'
                }`}
              >
                {draft.showWhatsappReviews ? (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>ظاهر في الموقع</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>مخفي من الموقع</span>
                  </>
                )}
              </button>

              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D6FF3F] text-[#111315] text-xs font-extrabold hover:bg-[#e4ff75] transition-colors cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>رفع اسكرينات واتساب</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleUploadWhatsappReviews}
                />
              </label>
            </div>
          </div>

          {draft.whatsappReviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/15 bg-[#111315] p-8 text-center text-xs text-[#999D9F]">
              لا توجد اسكرينات مضافة حالياً. اضغط «رفع اسكرينات واتساب» لإضافة صور الآراء.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {draft.whatsappReviews.map((shot) => (
                <div
                  key={shot.id}
                  className="relative group rounded-xl overflow-hidden border border-white/10 bg-[#111315] aspect-[9/16]"
                >
                  <img
                    src={shot.imageUrl}
                    alt="اسكرين واتساب"
                    className="w-full h-full object-cover object-top"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteWhatsappReview(shot.id)}
                    aria-label="حذف الاسكرين"
                    className="absolute top-2 end-2 w-8 h-8 rounded-lg bg-red-600/90 text-white flex items-center justify-center hover:bg-red-500 transition-colors cursor-pointer shadow-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Preview Popup inside Admin */}
      <PromoPopup
        open={previewOpen}
        lang="ar"
        promo={draft.promo}
        onClose={() => setPreviewOpen(false)}
        onViewPackages={() => setPreviewOpen(false)}
      />
    </div>
  );
};
