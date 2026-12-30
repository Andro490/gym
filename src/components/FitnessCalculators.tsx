import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Flame,
  Gauge,
  Scale,
  Target,
  Utensils,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { Lang } from '../data/coachingData';

interface FitnessCalculatorsProps {
  lang: Lang;
}

type ToolId = 'macro' | 'bmi' | 'bodyfat';
type UnitSystem = 'metric' | 'imperial';
type Sex = 'male' | 'female';
type DietPreset = 'balanced' | 'lowfat' | 'lowcarb' | 'highprotein' | 'custom';
type GoalId = 'cut_fast' | 'cut' | 'maintain' | 'lean_bulk' | 'bulk';

const ACTIVITY_LEVELS = [
  { id: 'sedentary', factor: 1.2, ar: 'خامل (عمل مكتبي)', en: 'Sedentary (desk job)' },
  { id: 'light', factor: 1.375, ar: 'خفيف (1–3 أيام/أسبوع)', en: 'Light (1–3 days/wk)' },
  { id: 'moderate', factor: 1.55, ar: 'متوسط (3–5 أيام/أسبوع)', en: 'Moderate (3–5 days/wk)' },
  { id: 'very', factor: 1.725, ar: 'عالي (6–7 أيام/أسبوع)', en: 'Very active (6–7 days/wk)' },
  { id: 'athlete', factor: 1.9, ar: 'رياضي (تمرينين يومياً)', en: 'Athlete (2× daily)' },
];

const GOALS: { id: GoalId; delta: number; ar: string; en: string }[] = [
  { id: 'cut_fast', delta: -500, ar: 'تنشيف سريع', en: 'Fast Cut' },
  { id: 'cut', delta: -300, ar: 'تنشيف متوازن', en: 'Steady Cut' },
  { id: 'maintain', delta: 0, ar: 'ثبات', en: 'Maintain' },
  { id: 'lean_bulk', delta: 250, ar: 'تضخيم صافي', en: 'Lean Bulk' },
  { id: 'bulk', delta: 450, ar: 'ضخامة وعضل', en: 'Bulk' },
];

const DIET_PRESETS: { id: DietPreset; p: number; c: number; f: number; ar: string; en: string }[] = [
  { id: 'balanced', p: 28, c: 47, f: 25, ar: 'متوازن', en: 'Balanced' },
  { id: 'highprotein', p: 40, c: 35, f: 25, ar: 'بروتين عالي', en: 'High Protein' },
  { id: 'lowcarb', p: 35, c: 25, f: 40, ar: 'لو كارب', en: 'Low Carb' },
  { id: 'lowfat', p: 32, c: 50, f: 18, ar: 'قليل الدهون', en: 'Low Fat' },
  { id: 'custom', p: 30, c: 40, f: 30, ar: 'مخصص', en: 'Custom' },
];

const BF_CATEGORIES_MALE = [
  { id: 'essential', min: 2, max: 5, ar: 'أساسية', en: 'Essential', label: '2–5%', color: '#60A5FA' },
  { id: 'athletes', min: 6, max: 13, ar: 'رياضي', en: 'Athlete', label: '6–13%', color: '#D6FF3F' },
  { id: 'fitness', min: 14, max: 17, ar: 'لياقة', en: 'Fitness', label: '14–17%', color: '#4ADE80' },
  { id: 'average', min: 18, max: 24, ar: 'متوسط', en: 'Average', label: '18–24%', color: '#FBBF24' },
  { id: 'high', min: 25, max: 100, ar: 'مرتفعة', en: 'High', label: '25%+', color: '#F87171' },
];

const BF_CATEGORIES_FEMALE = [
  { id: 'essential', min: 10, max: 13, ar: 'أساسية', en: 'Essential', label: '10–13%', color: '#60A5FA' },
  { id: 'athletes', min: 14, max: 20, ar: 'رياضية', en: 'Athlete', label: '14–20%', color: '#D6FF3F' },
  { id: 'fitness', min: 21, max: 24, ar: 'لياقة', en: 'Fitness', label: '21–24%', color: '#4ADE80' },
  { id: 'average', min: 25, max: 31, ar: 'متوسط', en: 'Average', label: '25–31%', color: '#FBBF24' },
  { id: 'high', min: 32, max: 100, ar: 'مرتفعة', en: 'High', label: '32%+', color: '#F87171' },
];

const BMI_CATEGORIES = [
  { id: 'under', min: 0, max: 18.5, ar: 'نحيف', en: 'Underweight', range: '< 18.5', color: '#60A5FA' },
  { id: 'normal', min: 18.5, max: 25, ar: 'وزن صحي', en: 'Optimal', range: '18.5 – 24.9', color: '#D6FF3F' },
  { id: 'over', min: 25, max: 30, ar: 'زيادة وزن', en: 'Overweight', range: '25.0 – 29.9', color: '#FBBF24' },
  { id: 'obese', min: 30, max: 100, ar: 'سمنة', en: 'Obese', range: '30.0+', color: '#F87171' },
];

interface SliderFieldProps {
  label: string;
  unitLabel: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  accent?: boolean;
  onChange: (val: number) => void;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  unitLabel,
  value,
  min,
  max,
  step = 1,
  accent = false,
  onChange,
}) => {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  return (
    <div className="space-y-2 rounded-xl bg-[#111315] border border-white/10 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className={`text-xs font-bold ${accent ? 'text-[#D6FF3F]' : 'text-[#999D9F]'}`}>
          {label}
        </span>
        <div className="inline-flex items-baseline gap-1">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isFinite(n) && n > 0) onChange(n);
            }}
            dir="ltr"
            className="w-16 bg-transparent text-end font-mono-tech text-base font-extrabold text-[#F5F3EF] focus:outline-none focus:text-[#D6FF3F]"
          />
          <span className="font-mono-tech text-[10px] text-[#999D9F]">{unitLabel}</span>
        </div>
      </div>
      <div className="relative flex items-center h-4" dir="ltr">
        <div className="w-full h-1.5 rounded-full bg-[#292D30] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#D6FF3F] transition-all duration-100"
            style={{ width: `${pct}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Math.min(max, Math.max(min, value))}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <span
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#D6FF3F] border-2 border-[#111315] shadow-[0_0_10px_rgba(214,255,63,0.6)] transition-all duration-100"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export const FitnessCalculators: React.FC<FitnessCalculatorsProps> = ({ lang }) => {
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  // Open on the Macro lab by default so the section feels alive & interactive immediately
  const [activeTool, setActiveTool] = useState<ToolId>('macro');
  const [unit, setUnit] = useState<UnitSystem>('metric');
  const [sex, setSex] = useState<Sex>('male');

  // Shared numeric values stored in metric internally
  const [age, setAge] = useState<number>(24);
  const [heightCm, setHeightCm] = useState<number>(175);
  const [weightKg, setWeightKg] = useState<number>(80);

  // Macro state
  const [activityId, setActivityId] = useState<string>('moderate');
  const [goalId, setGoalId] = useState<GoalId>('cut');
  const [dietPreset, setDietPreset] = useState<DietPreset>('highprotein');
  const [customP, setCustomP] = useState<number>(35);
  const [customC, setCustomC] = useState<number>(40);
  const [customF, setCustomF] = useState<number>(25);

  // Body fat state (metric internally)
  const [neckCm, setNeckCm] = useState<number>(38);
  const [waistCm, setWaistCm] = useState<number>(86);
  const [hipCm, setHipCm] = useState<number>(98);
  const [targetBf, setTargetBf] = useState<number>(14);

  // Unit display conversions
  const isMetric = unit === 'metric';
  const dWeight = isMetric ? weightKg : Math.round(weightKg * 2.20462 * 10) / 10;
  const dHeight = isMetric ? heightCm : Math.round((heightCm / 2.54) * 10) / 10;
  const dNeck = isMetric ? neckCm : Math.round((neckCm / 2.54) * 10) / 10;
  const dWaist = isMetric ? waistCm : Math.round((waistCm / 2.54) * 10) / 10;
  const dHip = isMetric ? hipCm : Math.round((hipCm / 2.54) * 10) / 10;

  const setWeightVal = (v: number) => setWeightKg(isMetric ? v : Math.round((v / 2.20462) * 10) / 10);
  const setHeightVal = (v: number) => setHeightCm(isMetric ? v : Math.round(v * 2.54 * 10) / 10);
  const setNeckVal = (v: number) => setNeckCm(isMetric ? v : Math.round(v * 2.54 * 10) / 10);
  const setWaistVal = (v: number) => setWaistCm(isMetric ? v : Math.round(v * 2.54 * 10) / 10);
  const setHipVal = (v: number) => setHipCm(isMetric ? v : Math.round(v * 2.54 * 10) / 10);

  // ---------- 1. Macro Math (Mifflin-St Jeor) ----------
  const macro = useMemo(() => {
    const bmr =
      sex === 'male'
        ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
        : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    const actFactor = ACTIVITY_LEVELS.find((a) => a.id === activityId)?.factor ?? 1.55;
    const goalDelta = GOALS.find((g) => g.id === goalId)?.delta ?? 0;
    const tdee = bmr * actFactor;
    const calories = Math.max(1200, Math.round(tdee + goalDelta));

    let pPct = 40;
    let cPct = 35;
    let fPct = 25;
    if (dietPreset === 'custom') {
      const total = Math.max(1, customP + customC + customF);
      pPct = Math.round((customP / total) * 100);
      fPct = Math.round((customF / total) * 100);
      cPct = Math.max(0, 100 - pPct - fPct);
    } else {
      const found = DIET_PRESETS.find((d) => d.id === dietPreset)!;
      pPct = found.p;
      cPct = found.c;
      fPct = found.f;
    }

    const pCal = Math.round((calories * pPct) / 100);
    const cCal = Math.round((calories * cPct) / 100);
    const fCal = Math.max(0, calories - pCal - cCal);

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      delta: goalDelta,
      calories,
      pPct,
      cPct,
      fPct,
      pCal,
      cCal,
      fCal,
      pG: Math.round(pCal / 4),
      cG: Math.round(cCal / 4),
      fG: Math.round(fCal / 9),
    };
  }, [sex, weightKg, heightCm, age, activityId, goalId, dietPreset, customP, customC, customF]);

  // ---------- 2. BMI Math ----------
  const bmiData = useMemo(() => {
    const hM = Math.max(0.5, heightCm / 100);
    const bmi = weightKg / (hM * hM);
    const minKg = 18.5 * hM * hM;
    const maxKg = 24.9 * hM * hM;
    const cat = BMI_CATEGORIES.find((c) => bmi < c.max) ?? BMI_CATEGORIES[BMI_CATEGORIES.length - 1];
    const diff = weightKg > maxKg ? weightKg - maxKg : weightKg < minKg ? minKg - weightKg : 0;

    // Linear spectrum 14..40 -> 0..100%
    const markerPct = Math.min(98, Math.max(2, ((bmi - 14) / (40 - 14)) * 100));
    const optimalStart = ((18.5 - 14) / (40 - 14)) * 100;
    const optimalWidth = ((24.9 - 18.5) / (40 - 14)) * 100;

    return {
      bmi: Math.round(bmi * 10) / 10,
      hM: hM.toFixed(2),
      minKg,
      maxKg,
      diff,
      isAbove: weightKg > maxKg,
      isBelow: weightKg < minKg,
      cat,
      markerPct,
      optimalStart,
      optimalWidth,
    };
  }, [heightCm, weightKg]);

  // ---------- 3. Body Fat Math (US Navy Method) ----------
  const bf = useMemo(() => {
    const h = Math.max(100, heightCm);
    const n = Math.max(20, neckCm);
    const w = Math.max(n + 5, waistCm);
    const hip = Math.max(60, hipCm);

    const raw =
      sex === 'male'
        ? 495 / (1.0324 - 0.19077 * Math.log10(w - n) + 0.15456 * Math.log10(h)) - 450
        : 495 / (1.29579 - 0.35004 * Math.log10(Math.max(5, w + hip - n)) + 0.221 * Math.log10(h)) - 450;

    const val = Math.min(55, Math.max(3, Math.round(raw * 10) / 10));
    const rounded = Math.round(val);
    const low = Math.max(2, rounded - 3);
    const high = Math.min(60, rounded + 3);
    const fatKg = Math.round(((weightKg * val) / 100) * 10) / 10;
    const leanKg = Math.round((weightKg - fatKg) * 10) / 10;
    const leanPct = Math.max(0, Math.round((100 - val) * 10) / 10);

    const cats = sex === 'male' ? BF_CATEGORIES_MALE : BF_CATEGORIES_FEMALE;
    const cat =
      cats.find((c) => val >= c.min && val <= c.max) ??
      (val < cats[0].min ? cats[0] : cats[cats.length - 1]);

    const clampedTarget = Math.min(45, Math.max(sex === 'male' ? 6 : 12, targetBf));
    const targetWeight = Math.round((leanKg / (1 - clampedTarget / 100)) * 10) / 10;
    const deltaFat = Math.round((weightKg - targetWeight) * 10) / 10;

    return {
      val,
      rounded,
      low,
      high,
      fatKg,
      leanKg,
      leanPct,
      cats,
      cat,
      targetWeight,
      deltaFat,
    };
  }, [sex, heightCm, neckCm, waistCm, hipCm, weightKg, targetBf]);

  const cards: {
    id: ToolId;
    num: string;
    icon: React.FC<{ className?: string }>;
    titleAr: string;
    titleEn: string;
    subAr: string;
    subEn: string;
    liveValue: string;
  }[] = [
    {
      id: 'macro',
      num: '01',
      icon: Utensils,
      titleAr: 'مختبر السعرات والماكرو',
      titleEn: 'Macro Lab',
      subAr: 'سعرات يومية + توزيع بروتين وكارب ودهون',
      subEn: 'Calories + protein, carb & fat split',
      liveValue: `${macro.calories.toLocaleString('en-US')} kcal`,
    },
    {
      id: 'bmi',
      num: '02',
      icon: Gauge,
      titleAr: 'مؤشر كتلة الجسم (BMI)',
      titleEn: 'BMI Spectrum',
      subAr: 'قياس مباشر + نطاق الوزن الصحي لطولك',
      subEn: 'Live score + ideal weight range',
      liveValue: `${bmiData.bmi} · ${isAr ? bmiData.cat.ar : bmiData.cat.en}`,
    },
    {
      id: 'bodyfat',
      num: '03',
      icon: Activity,
      titleAr: 'تحليل دهون الجسم',
      titleEn: 'Body Composition',
      subAr: 'نسبة الدهون + الكتلة العضلية + هدفك',
      subEn: 'Fat % + lean mass + target planner',
      liveValue: `${bf.rounded}% BF`,
    },
  ];

  const targetChoices = sex === 'male' ? [28, 24, 20, 16, 14, 12, 10, 8] : [34, 30, 26, 22, 20, 18, 15];

  return (
    <section
      id="calculators"
      className="py-20 sm:py-28 bg-[#111315] border-y border-white/10 relative overflow-hidden"
    >
      {/* Subtle architectural background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[680px] h-[240px] rounded-full bg-[#D6FF3F]/[0.05] blur-[140px]"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-10">
        {/* Original Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-[#191C1F] text-xs font-bold text-[#999D9F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D6FF3F]" />
              <span>{isAr ? 'Fouadfit · أدوات مجانية' : 'Fouadfit · Free Tools'}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-black text-[#F5F3EF] tracking-tight">
              {isAr ? (
                <>
                  قيس مستواك <span className="text-[#D6FF3F]">بدقة</span>.
                </>
              ) : (
                <>
                  Measure your <span className="text-[#D6FF3F]">baseline</span>.
                </>
              )}
            </h2>
            <p className="text-sm sm:text-base text-[#999D9F] leading-relaxed">
              {isAr
                ? 'حرك المؤشرات وشوف احتياجك اليومي ونسبة دهونك ووزنك الصحي بيتحدثوا قدامك لحظياً.'
                : 'Drag the sliders and watch your daily calories, macros, BMI, and body composition update in real time.'}
            </p>
          </div>

          {/* Unit & Sex Compact Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex p-1 rounded-xl bg-[#191C1F] border border-white/10 text-xs font-bold">
              {(['male', 'female'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSex(s);
                    setTargetBf(s === 'male' ? 14 : 22);
                  }}
                  className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                    sex === s ? 'bg-[#D6FF3F] text-[#111315]' : 'text-[#999D9F] hover:text-[#F5F3EF]'
                  }`}
                >
                  {s === 'male' ? (isAr ? 'ذكر' : 'Male') : isAr ? 'أنثى' : 'Female'}
                </button>
              ))}
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#191C1F] border border-white/10 text-xs font-bold">
              <button
                type="button"
                onClick={() => setUnit('metric')}
                className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                  isMetric ? 'bg-[#292D30] text-[#F5F3EF]' : 'text-[#999D9F] hover:text-[#F5F3EF]'
                }`}
              >
                {isAr ? 'سم / كجم' : 'cm / kg'}
              </button>
              <button
                type="button"
                onClick={() => setUnit('imperial')}
                className={`px-3.5 py-2 rounded-lg transition-colors cursor-pointer ${
                  !isMetric ? 'bg-[#292D30] text-[#F5F3EF]' : 'text-[#999D9F] hover:text-[#F5F3EF]'
                }`}
              >
                {isAr ? 'إنش / باوند' : 'in / lb'}
              </button>
            </div>
          </div>
        </div>

        {/* 3-Column Bento Selector Cards (Original — replaces stacked list) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {cards.map((c) => {
            const Icon = c.icon;
            const active = activeTool === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveTool(c.id)}
                className={`relative text-start rounded-2xl p-5 border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-4 overflow-hidden ${
                  active
                    ? 'bg-[#191C1F] border-[#D6FF3F] shadow-[0_18px_55px_rgba(214,255,63,0.10)]'
                    : 'bg-[#191C1F]/65 border-white/10 hover:border-white/25 hover:bg-[#191C1F]'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-0 h-[3px] bg-[#D6FF3F]"
                  />
                )}

                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${
                      active
                        ? 'bg-[#D6FF3F] text-[#111315] border-[#D6FF3F]'
                        : 'bg-[#111315] text-[#999D9F] border-white/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-mono-tech text-xs font-bold text-[#999D9F]">
                    {c.num}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#F5F3EF]">
                    {isAr ? c.titleAr : c.titleEn}
                  </h3>
                  <p className="text-xs text-[#999D9F] mt-1">
                    {isAr ? c.subAr : c.subEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-tech text-xs font-bold ${
                      active ? 'text-[#D6FF3F]' : 'text-[#F5F3EF]'
                    }`}
                    dir="ltr"
                  >
                    {c.liveValue}
                  </span>
                  <span className="text-[11px] font-bold text-[#999D9F]">
                    {active ? (isAr ? 'نشط الآن' : 'Active') : isAr ? 'افتح الأداة' : 'Open'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Interactive Split Performance Lab Panel */}
        <div className="rounded-3xl bg-[#191C1F] border border-white/10 p-5 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.65)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* LEFT: Live Interactive Input Sliders */}
            <div className="lg:col-span-4 space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="font-display text-sm font-extrabold text-[#F5F3EF]">
                  {isAr ? 'بياناتك الأساسية' : 'Your Inputs'}
                </span>
                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#D6FF3F]">
                  LIVE SYNC
                </span>
              </div>

              <SliderField
                label={isAr ? 'العمر' : 'Age'}
                unitLabel={isAr ? 'سنة' : 'yrs'}
                value={age}
                min={14}
                max={80}
                onChange={setAge}
              />

              <SliderField
                label={isAr ? 'الوزن' : 'Weight'}
                unitLabel={isMetric ? 'kg' : 'lb'}
                value={dWeight}
                min={isMetric ? 40 : 88}
                max={isMetric ? 180 : 395}
                step={0.5}
                accent
                onChange={setWeightVal}
              />

              <SliderField
                label={isAr ? 'الطول' : 'Height'}
                unitLabel={isMetric ? 'cm' : 'in'}
                value={dHeight}
                min={isMetric ? 135 : 53}
                max={isMetric ? 215 : 85}
                step={0.5}
                onChange={setHeightVal}
              />

              {/* Context-Specific Inputs */}
              {activeTool === 'macro' && (
                <div className="pt-2 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#999D9F] mb-1.5">
                      {isAr ? 'مستوى نشاطك الأسبوعي' : 'Weekly activity'}
                    </label>
                    <select
                      value={activityId}
                      onChange={(e) => setActivityId(e.target.value)}
                      className="w-full px-3.5 py-3 rounded-xl bg-[#111315] border border-white/10 text-xs sm:text-sm font-semibold text-[#F5F3EF] focus:outline-none focus:border-[#D6FF3F]"
                    >
                      {ACTIVITY_LEVELS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {isAr ? a.ar : a.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#999D9F] mb-1.5">
                      {isAr ? 'الهدف' : 'Goal'}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {GOALS.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGoalId(g.id)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                            goalId === g.id
                              ? 'bg-[#D6FF3F] text-[#111315] border-[#D6FF3F]'
                              : 'bg-[#111315] text-[#999D9F] border-white/10 hover:text-[#F5F3EF]'
                          }`}
                        >
                          {isAr ? g.ar : g.en}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTool === 'bodyfat' && (
                <div className="pt-2 space-y-3">
                  <div className="rounded-xl bg-[#111315] border border-white/10 p-3 text-[11px] text-[#999D9F] leading-relaxed">
                    {isAr
                      ? 'قِس بالشريط على الجلد مباشرة: الوسط عند مستوى السرة بعد زفير طبيعي، والرقبة أسفل الحنجرة.'
                      : 'Measure directly on skin: waist at navel level after a calm exhale, neck just below the larynx.'}
                  </div>
                  <SliderField
                    label={isAr ? 'محيط الرقبة' : 'Neck'}
                    unitLabel={isMetric ? 'cm' : 'in'}
                    value={dNeck}
                    min={isMetric ? 26 : 10}
                    max={isMetric ? 55 : 22}
                    step={0.5}
                    onChange={setNeckVal}
                  />
                  <SliderField
                    label={isAr ? 'محيط الوسط' : 'Waist'}
                    unitLabel={isMetric ? 'cm' : 'in'}
                    value={dWaist}
                    min={isMetric ? 55 : 22}
                    max={isMetric ? 150 : 59}
                    step={0.5}
                    accent
                    onChange={setWaistVal}
                  />
                  {sex === 'female' && (
                    <SliderField
                      label={isAr ? 'محيط الأرداف' : 'Hip'}
                      unitLabel={isMetric ? 'cm' : 'in'}
                      value={dHip}
                      min={isMetric ? 70 : 28}
                      max={isMetric ? 160 : 63}
                      step={0.5}
                      onChange={setHipVal}
                    />
                  )}
                </div>
              )}

              {activeTool === 'bmi' && (
                <div className="rounded-xl bg-[#111315] border border-white/10 p-4 space-y-1.5">
                  <span className="block text-[11px] font-bold text-[#999D9F]">
                    {isAr ? 'معادلة الحساب المباشرة' : 'Live formula'}
                  </span>
                  <div className="font-mono-tech text-sm font-bold text-[#F5F3EF]" dir="ltr">
                    {weightKg.toFixed(1)} ÷ ({bmiData.hM})² ={' '}
                    <span className="text-[#D6FF3F]">{bmiData.bmi}</span>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT: Original Telemetry Visualizations */}
            <div className="lg:col-span-8">
              <AnimatePresence mode="wait">
                {/* === 01: MACRO LAB === */}
                {activeTool === 'macro' && (
                  <motion.div
                    key="panel-macro"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Hero Calorie Telemetry Banner */}
                    <div className="rounded-2xl bg-[#111315] border border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                      <div className="space-y-1">
                        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#999D9F]">
                          <Flame className="w-4 h-4 text-[#D6FF3F]" />
                          <span>
                            {isAr ? 'احتياجك اليومي المستهدف' : 'Your Daily Target'}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono-tech text-5xl sm:text-6xl font-black text-[#D6FF3F]" dir="ltr">
                            {macro.calories.toLocaleString('en-US')}
                          </span>
                          <span className="font-mono-tech text-sm font-bold text-[#999D9F]">
                            {isAr ? 'سعرة / يوم' : 'kcal / day'}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 text-center">
                        {[
                          { label: 'BMR', val: macro.bmr },
                          { label: 'TDEE', val: macro.tdee },
                          {
                            label: isAr ? 'الفارق' : 'Delta',
                            val: macro.delta > 0 ? `+${macro.delta}` : `${macro.delta}`,
                          },
                        ].map((stat) => (
                          <div
                            key={stat.label}
                            className="px-3 py-2.5 rounded-xl bg-[#191C1F] border border-white/10"
                          >
                            <div className="font-mono-tech text-[10px] text-[#999D9F]">
                              {stat.label}
                            </div>
                            <div className="font-mono-tech text-sm font-extrabold text-[#F5F3EF] mt-0.5" dir="ltr">
                              {stat.val}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Diet Protocol Switcher */}
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#999D9F]">
                          {isAr ? 'توزيع الماكرو (النظام الغذائي)' : 'Macro Distribution'}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {DIET_PRESETS.map((d) => (
                            <button
                              key={d.id}
                              type="button"
                              onClick={() => setDietPreset(d.id)}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                                dietPreset === d.id
                                  ? 'bg-[#D6FF3F] text-[#111315] border-[#D6FF3F]'
                                  : 'bg-[#111315] text-[#999D9F] border-white/10 hover:text-[#F5F3EF]'
                              }`}
                            >
                              {isAr ? d.ar : d.en}
                            </button>
                          ))}
                        </div>
                      </div>

                      {dietPreset === 'custom' && (
                        <div className="grid grid-cols-3 gap-3 p-3.5 rounded-xl bg-[#111315] border border-white/10">
                          <div>
                            <label className="text-[10px] font-bold text-[#D6FF3F]">
                              {isAr ? 'بروتين %' : 'Protein %'}
                            </label>
                            <input
                              type="number"
                              min={10}
                              max={70}
                              value={customP}
                              onChange={(e) => setCustomP(Number(e.target.value) || 0)}
                              dir="ltr"
                              className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#191C1F] border border-white/10 text-xs font-mono-tech text-[#F5F3EF]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-[#F5F3EF]">
                              {isAr ? 'كارب %' : 'Carbs %'}
                            </label>
                            <input
                              type="number"
                              min={5}
                              max={75}
                              value={customC}
                              onChange={(e) => setCustomC(Number(e.target.value) || 0)}
                              dir="ltr"
                              className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#191C1F] border border-white/10 text-xs font-mono-tech text-[#F5F3EF]"
                            />
                          </div>
                          <div>
                            <label className="text-[10px] font-bold text-[#FBBF24]">
                              {isAr ? 'دهون %' : 'Fat %'}
                            </label>
                            <input
                              type="number"
                              min={10}
                              max={65}
                              value={customF}
                              onChange={(e) => setCustomF(Number(e.target.value) || 0)}
                              dir="ltr"
                              className="w-full mt-1 px-2.5 py-1.5 rounded-lg bg-[#191C1F] border border-white/10 text-xs font-mono-tech text-[#F5F3EF]"
                            />
                          </div>
                        </div>
                      )}

                      {/* Continuous Segmented Allocation Bar (Original visual!) */}
                      <div className="h-4 w-full rounded-full overflow-hidden flex gap-1 bg-[#111315] p-0.5 border border-white/10" dir="ltr">
                        <div
                          className="h-full rounded-l-full bg-[#D6FF3F] transition-all duration-300"
                          style={{ width: `${macro.pPct}%` }}
                          title={`Protein ${macro.pPct}%`}
                        />
                        <div
                          className="h-full bg-[#F5F3EF] transition-all duration-300"
                          style={{ width: `${macro.cPct}%` }}
                          title={`Carbs ${macro.cPct}%`}
                        />
                        <div
                          className="h-full rounded-r-full bg-[#FBBF24] transition-all duration-300"
                          style={{ width: `${macro.fPct}%` }}
                          title={`Fat ${macro.fPct}%`}
                        />
                      </div>
                    </div>

                    {/* 3 Macro Pillar Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {[
                        {
                          label: isAr ? 'بروتين' : 'Protein',
                          sub: isAr ? 'لبناء وحفظ العضل' : 'Muscle repair & growth',
                          grams: macro.pG,
                          kcal: macro.pCal,
                          pct: macro.pPct,
                          color: '#D6FF3F',
                        },
                        {
                          label: isAr ? 'كربوهيدرات' : 'Carbs',
                          sub: isAr ? 'طاقة التمرين والتركيز' : 'Training fuel & focus',
                          grams: macro.cG,
                          kcal: macro.cCal,
                          pct: macro.cPct,
                          color: '#F5F3EF',
                        },
                        {
                          label: isAr ? 'دهون صحية' : 'Healthy Fats',
                          sub: isAr ? 'صحة الهرمونات' : 'Hormone balance',
                          grams: macro.fG,
                          kcal: macro.fCal,
                          pct: macro.fPct,
                          color: '#FBBF24',
                        },
                      ].map((m) => (
                        <div
                          key={m.label}
                          className="rounded-2xl bg-[#111315] border border-white/10 p-5 space-y-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-extrabold text-[#F5F3EF] flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: m.color }}
                              />
                              {m.label}
                            </span>
                            <span className="font-mono-tech text-xs font-bold text-[#999D9F]" dir="ltr">
                              {m.pct}%
                            </span>
                          </div>
                          <div className="font-mono-tech text-3xl sm:text-4xl font-black text-[#F5F3EF]" dir="ltr">
                            {m.grams}
                            <span className="text-base font-bold text-[#999D9F] ms-0.5">g</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#292D30] overflow-hidden" dir="ltr">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{ width: `${m.pct}%`, backgroundColor: m.color }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-[#999D9F]">
                            <span>{m.sub}</span>
                            <span className="font-mono-tech" dir="ltr">
                              {m.kcal} kcal
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Conversion Strip */}
                    <div className="rounded-2xl bg-[#292D30]/55 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs sm:text-sm text-[#F5F3EF]/90">
                        {isAr
                          ? 'الأرقام دي بداية علمية — في الباقة بنبني لك جدول وجبات ببدائل كاملة على أرقامك.'
                          : 'These numbers are your starting point — our plans turn them into flexible daily meals.'}
                      </p>
                      <a
                        href="#programs"
                        className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D6FF3F] text-[#111315] text-xs font-extrabold hover:bg-[#e4ff75] transition-colors"
                      >
                        <span>{isAr ? 'اختر باقتك' : 'View Plans'}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </motion.div>
                )}

                {/* === 02: BMI SPECTRUM === */}
                {activeTool === 'bmi' && (
                  <motion.div
                    key="panel-bmi"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-5 rounded-2xl bg-[#111315] border border-white/10 p-6 flex flex-col justify-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#999D9F]">
                          <Scale className="w-4 h-4 text-[#D6FF3F]" />
                          <span>{isAr ? 'مؤشر كتلة جسمك' : 'Your BMI Score'}</span>
                        </span>
                        <div className="font-mono-tech text-6xl font-black text-[#F5F3EF]" dir="ltr">
                          {bmiData.bmi}
                        </div>
                        <span
                          className="inline-block w-fit px-3 py-1 rounded-full text-xs font-extrabold border"
                          style={{
                            color: bmiData.cat.color,
                            borderColor: `${bmiData.cat.color}55`,
                            backgroundColor: `${bmiData.cat.color}15`,
                          }}
                        >
                          {isAr ? bmiData.cat.ar : bmiData.cat.en}
                        </span>
                      </div>

                      <div className="sm:col-span-7 rounded-2xl bg-[#111315] border border-white/10 p-6 flex flex-col justify-center gap-2">
                        <span className="text-xs font-bold text-[#999D9F]">
                          {isAr ? 'الوزن الصحي المناسب لطولك' : 'Healthy Weight Window'}
                        </span>
                        <div className="font-mono-tech text-3xl sm:text-4xl font-black text-[#D6FF3F]" dir="ltr">
                          {bmiData.minKg.toFixed(1)} – {bmiData.maxKg.toFixed(1)} kg
                        </div>
                        <p className="text-xs sm:text-sm text-[#999D9F]">
                          {bmiData.isAbove
                            ? isAr
                              ? `أعلى من الحد الصحي بحوالي ${bmiData.diff.toFixed(1)} كجم.`
                              : `About ${bmiData.diff.toFixed(1)} kg above the optimal window.`
                            : bmiData.isBelow
                            ? isAr
                              ? `أقل من الحد الصحي بحوالي ${bmiData.diff.toFixed(1)} كجم.`
                              : `About ${bmiData.diff.toFixed(1)} kg below the optimal window.`
                            : isAr
                            ? 'وزنك ممتاز وداخل النطاق الصحي المثالي لطولك.'
                            : 'Great — you are inside the optimal range for your height.'}
                        </p>
                      </div>
                    </div>

                    {/* Linear Calibrated Spectrum Track (Original visual!) */}
                    <div className="rounded-2xl bg-[#111315] border border-white/10 p-6 space-y-5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#F5F3EF]">
                          {isAr ? 'مقياس الكتلة الطيفي (14 – 40)' : 'Linear BMI Spectrum (14 – 40)'}
                        </span>
                        <span className="font-mono-tech text-[#D6FF3F]">
                          {isAr ? 'المنطقة المثالية: 18.5–24.9' : 'Optimal: 18.5–24.9'}
                        </span>
                      </div>

                      <div className="relative pt-7 pb-6" dir="ltr">
                        {/* Optimal Zone Bracket */}
                        <div
                          className="absolute top-0 h-5 border-x border-t border-[#D6FF3F]/50 rounded-t-md flex items-center justify-center text-[9px] font-mono-tech text-[#D6FF3F]"
                          style={{
                            left: `${bmiData.optimalStart}%`,
                            width: `${bmiData.optimalWidth}%`,
                          }}
                        >
                          OPTIMAL
                        </div>

                        {/* Gradient Spectrum Bar */}
                        <div className="h-4 rounded-full overflow-hidden flex">
                          <div className="h-full bg-[#60A5FA]/80" style={{ width: '17.3%' }} />
                          <div className="h-full bg-[#D6FF3F]" style={{ width: '24.6%' }} />
                          <div className="h-full bg-[#FBBF24]/85" style={{ width: '19.2%' }} />
                          <div className="h-full bg-[#F87171]/85" style={{ width: '38.9%' }} />
                        </div>

                        {/* Vertical Marker Pin */}
                        <div
                          className="absolute top-5 flex flex-col items-center -translate-x-1/2 transition-all duration-300"
                          style={{ left: `${bmiData.markerPct}%` }}
                        >
                          <span className="w-1 h-8 rounded-full bg-[#F5F3EF] shadow-[0_0_12px_#F5F3EF]" />
                          <span className="mt-1 px-2 py-0.5 rounded bg-[#F5F3EF] text-[#111315] font-mono-tech text-[10px] font-black">
                            {bmiData.bmi}
                          </span>
                        </div>

                        {/* Scale Ticks */}
                        <div className="flex justify-between font-mono-tech text-[10px] text-[#999D9F] mt-2">
                          <span>14</span>
                          <span>18.5</span>
                          <span>25</span>
                          <span>30</span>
                          <span>40</span>
                        </div>
                      </div>
                    </div>

                    {/* 2×2 Zone Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {BMI_CATEGORIES.map((c) => {
                        const isMine = bmiData.cat.id === c.id;
                        return (
                          <div
                            key={c.id}
                            className={`rounded-xl p-4 border transition-colors ${
                              isMine
                                ? 'bg-[#111315] border-[#D6FF3F] shadow-[0_0_24px_rgba(214,255,63,0.12)]'
                                : 'bg-[#111315]/60 border-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full"
                                style={{ backgroundColor: c.color }}
                              />
                              {isMine && (
                                <span className="px-1.5 py-0.5 rounded bg-[#D6FF3F] text-[#111315] text-[9px] font-black">
                                  {isAr ? 'أنت' : 'YOU'}
                                </span>
                              )}
                            </div>
                            <div className="text-sm font-extrabold text-[#F5F3EF]">
                              {isAr ? c.ar : c.en}
                            </div>
                            <div className="font-mono-tech text-xs text-[#999D9F] mt-0.5" dir="ltr">
                              {c.range}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-xs text-[#999D9F]">
                      {isAr
                        ? 'تنبيه مهم للرياضيين: مؤشر BMI لا يفرق بين العضلات والدهون — إذا كنت تتمرن حديد، استخدم تبويب «تحليل دهون الجسم» لقراءة أدق.'
                        : 'Athletes note: BMI cannot separate muscle from fat. Use the Body Composition tab for a truer reading.'}
                    </p>
                  </motion.div>
                )}

                {/* === 03: BODY COMPOSITION === */}
                {activeTool === 'bodyfat' && (
                  <motion.div
                    key="panel-bf"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-6"
                  >
                    {/* Hero Composition Readout */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="rounded-2xl bg-[#111315] border border-[#D6FF3F]/50 p-5 space-y-1">
                        <span className="text-xs font-bold text-[#999D9F]">
                          {isAr ? 'نسبة الدهون التقديرية' : 'Estimated Body Fat'}
                        </span>
                        <div className="font-mono-tech text-5xl font-black text-[#D6FF3F]" dir="ltr">
                          {bf.rounded}%
                        </div>
                        <span className="text-[11px] text-[#999D9F]">
                          {isAr
                            ? `النطاق: ${bf.low}% – ${bf.high}%`
                            : `Range: ${bf.low}% – ${bf.high}%`}
                        </span>
                      </div>

                      <div className="rounded-2xl bg-[#111315] border border-white/10 p-5 space-y-1">
                        <span className="text-xs font-bold text-[#999D9F]">
                          {isAr ? 'كتلة الدهون' : 'Fat Mass'}
                        </span>
                        <div className="font-mono-tech text-4xl font-black text-[#F5F3EF]" dir="ltr">
                          {bf.fatKg}
                          <span className="text-base text-[#999D9F] ms-1">kg</span>
                        </div>
                        <span
                          className="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold border"
                          style={{
                            color: bf.cat.color,
                            borderColor: `${bf.cat.color}55`,
                          }}
                        >
                          {isAr ? bf.cat.ar : bf.cat.en}
                        </span>
                      </div>

                      <div className="rounded-2xl bg-[#111315] border border-white/10 p-5 space-y-1">
                        <span className="text-xs font-bold text-[#999D9F]">
                          {isAr ? 'الكتلة العضلية الصافية' : 'Lean Body Mass'}
                        </span>
                        <div className="font-mono-tech text-4xl font-black text-[#F5F3EF]" dir="ltr">
                          {bf.leanKg}
                          <span className="text-base text-[#999D9F] ms-1">kg</span>
                        </div>
                        <span className="text-[11px] font-mono-tech text-[#D6FF3F]" dir="ltr">
                          {bf.leanPct}% {isAr ? 'من وزنك' : 'of weight'}
                        </span>
                      </div>
                    </div>

                    {/* Dual Body Composition Split Bar (Original visual!) */}
                    <div className="rounded-2xl bg-[#111315] border border-white/10 p-6 space-y-4">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-[#F5F3EF]">
                          {isAr ? 'تكوين جسمك (عضل مقابل دهون)' : 'Body Split (Lean vs. Fat)'}
                        </span>
                        <span className="font-mono-tech text-[#999D9F]" dir="ltr">
                          {weightKg.toFixed(1)} kg TOTAL
                        </span>
                      </div>

                      <div className="h-12 w-full rounded-xl overflow-hidden flex gap-1.5" dir="ltr">
                        <div
                          className="h-full bg-[#292D30] border border-white/15 rounded-lg flex items-center justify-center px-3 transition-all duration-300"
                          style={{ width: `${Math.max(18, bf.leanPct)}%` }}
                        >
                          <span className="font-mono-tech text-xs font-extrabold text-[#F5F3EF] truncate">
                            LEAN {bf.leanPct}%
                          </span>
                        </div>
                        <div
                          className="h-full bg-[#D6FF3F] rounded-lg flex items-center justify-center px-2 transition-all duration-300"
                          style={{ width: `${Math.max(14, bf.val)}%` }}
                        >
                          <span className="font-mono-tech text-xs font-black text-[#111315] truncate">
                            FAT {bf.rounded}%
                          </span>
                        </div>
                      </div>

                      {/* 5 Connected Category Pills */}
                      <div className="grid grid-cols-5 gap-1.5 pt-2">
                        {bf.cats.map((c) => {
                          const isMine = bf.cat.id === c.id;
                          return (
                            <div
                              key={c.id}
                              className={`rounded-lg px-2 py-2.5 text-center border transition-all ${
                                isMine
                                  ? 'bg-[#191C1F] border-[#D6FF3F] scale-[1.03]'
                                  : 'bg-[#191C1F]/40 border-white/5 opacity-70'
                              }`}
                            >
                              <div className="text-[10px] sm:text-xs font-extrabold text-[#F5F3EF] truncate">
                                {isAr ? c.ar : c.en}
                              </div>
                              <div
                                className="font-mono-tech text-[9px] sm:text-[10px] font-bold mt-0.5"
                                style={{ color: isMine ? '#D6FF3F' : '#999D9F' }}
                                dir="ltr"
                              >
                                {c.label}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Target Planner */}
                    <div className="rounded-2xl bg-[#111315] border border-white/10 p-6 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Target className="w-4 h-4 text-[#D6FF3F]" />
                          <h4 className="font-display text-base font-extrabold text-[#F5F3EF]">
                            {isAr ? 'مخطط الهدف (Target Planner)' : 'Target Planner'}
                          </h4>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {targetChoices.map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setTargetBf(pct)}
                              className={`px-3 py-1 rounded-lg font-mono-tech text-xs font-bold border transition-colors cursor-pointer ${
                                targetBf === pct
                                  ? 'bg-[#D6FF3F] text-[#111315] border-[#D6FF3F]'
                                  : 'bg-[#191C1F] text-[#999D9F] border-white/10 hover:text-[#F5F3EF]'
                              }`}
                              dir="ltr"
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#191C1F] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="space-y-1">
                          {bf.deltaFat > 0 ? (
                            <>
                              <div className="font-display text-xl font-black text-[#D6FF3F]">
                                {isAr
                                  ? `المطلوب خسارة ${bf.deltaFat} كجم دهون`
                                  : `Lose ~${bf.deltaFat} kg of pure fat`}
                              </div>
                              <p className="text-xs text-[#999D9F]">
                                {isAr
                                  ? `من ${bf.rounded}% ← ${targetBf}% · الوزن المتوقع بعد التنشيف: ${bf.targetWeight} كجم مع الحفاظ على عضلاتك.`
                                  : `${bf.rounded}% → ${targetBf}% · Projected weight: ${bf.targetWeight} kg keeping your lean mass.`}
                              </p>
                            </>
                          ) : (
                            <p className="text-xs sm:text-sm font-bold text-[#F5F3EF]">
                              {isAr
                                ? `أنت بالفعل عند ${targetBf}% أو أقل! اختر نسبة أقل لرسم خطة التنشيف.`
                                : `Already at or below ${targetBf}%. Pick a lower percentage to plan a cut.`}
                            </p>
                          )}
                        </div>

                        <a
                          href="#programs"
                          className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#D6FF3F] text-[#111315] text-xs font-extrabold hover:bg-[#e4ff75] transition-colors"
                        >
                          <span>{isAr ? 'ابدأ خطتك الآن' : 'Start Your Plan'}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
