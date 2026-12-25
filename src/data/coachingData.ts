export type Lang = 'ar' | 'en';
export type DurationKey = '3m' | '6m' | '12m';

export interface PlanTier {
  id: 'standard' | 'advanced' | 'vip';
  badge?: { ar: string; en: string };
  subtitle: { ar: string; en: string };
  name: { ar: string; en: string };
  desc: { ar: string; en: string };
  note: { ar: string; en: string };
  recommended?: boolean;
  vipStyle?: boolean;
  offerTitle: { ar: string; en: string };
  pricing: Record<
    DurationKey,
    {
      price: string;
      oldPrice: string;
      discount: string;
      periodLabel: { ar: string; en: string };
      durationText: { ar: string; en: string };
    }
  >;
  features: {
    text: { ar: string; en: string };
    highlighted?: boolean;
  }[];
  cta: { ar: string; en: string };
}

export const PLANS: PlanTier[] = [
  {
    id: 'standard',
    subtitle: { ar: 'التدريب الأساسي', en: 'CORE COACHING' },
    name: { ar: 'الباقة الأساسية (Standard)', en: 'Standard Package' },
    desc: {
      ar: 'إشراف ومتابعة فريق التدريب المعتمد لكابتن فؤاد',
      en: 'Guided coaching and follow-up by Captain Fouad’s certified team',
    },
    note: {
      ar: 'خيار مثالي للبداية الصحيحة والتأسيس المتين',
      en: 'Ideal choice for a structured, solid foundation',
    },
    offerTitle: { ar: 'عرض الباقة الأساسية', en: 'Standard Offer' },
    pricing: {
      '3m': {
        price: '1,900',
        oldPrice: '2,400',
        discount: '21%',
        periodLabel: { ar: '/ ٣ شهور', en: '/ 3 months' },
        durationText: { ar: '٣ شهور تدريب', en: '3 months training' },
      },
      '6m': {
        price: '3,200',
        oldPrice: '4,800',
        discount: '33%',
        periodLabel: { ar: '/ ٦ شهور', en: '/ 6 months' },
        durationText: { ar: '٦ شهور تدريب', en: '6 months training' },
      },
      '12m': {
        price: '5,400',
        oldPrice: '9,600',
        discount: '44%',
        periodLabel: { ar: '/ ١٢ شهر', en: '/ 12 months' },
        durationText: { ar: '١٢ شهر تدريب', en: '12 months training' },
      },
    },
    features: [
      { text: { ar: 'خطة تدريب مخصصة لهدفك ومستواك', en: 'Custom workout plan for your goal & level' } },
      { text: { ar: 'خطة تغذية علمية محسوبة السعرات والماكروز', en: 'Science-based nutrition with exact calories & macros' } },
      { text: { ar: 'الرد على الاستفسارات خلال 24 ساعة (فريق التدريب)', en: '24-hour Q&A response (Coaching team)' } },
      { text: { ar: 'متابعة مرتين في الشهر وتحديث الخطة', en: 'Follow-up & plan update twice a month' } },
      { text: { ar: 'نظام ميني فؤاد (بدائل غذائية وحاسبة السعرات)', en: 'Mini Fouad system (meal swaps & calorie calculator)' } },
      { text: { ar: 'دليل المكملات الغذائية الموصى بها', en: 'Recommended supplement guide' } },
      { text: { ar: 'كتيب وصفات الطبخ الصحي المتنوعة', en: 'Healthy cooking recipe e-book' } },
    ],
    cta: { ar: 'اختر الباقة الأساسية', en: 'Select Standard' },
  },
  {
    id: 'advanced',
    recommended: true,
    badge: { ar: 'الخيار الأكثر طلباً • متابعة مباشرة مع كابتن فؤاد', en: 'Most Popular • Direct with Coach Fouad' },
    subtitle: { ar: 'إشراف المدرب المباشر', en: 'DIRECT COACH SUPERVISION' },
    name: { ar: 'الباقة المتقدمة (Advanced)', en: 'Advanced Package' },
    desc: {
      ar: 'متابعة وإشراف شخصي مباشر 1:1 مع كابتن فؤاد',
      en: 'Direct 1-on-1 personal follow-up with Coach Fouad',
    },
    note: {
      ar: 'أعلى معدل تحول ونتائج سريعة بين المشتركين',
      en: 'Highest transformation rate among our clients',
    },
    offerTitle: { ar: 'عرض الباقة المتقدمة', en: 'Advanced Offer' },
    pricing: {
      '3m': {
        price: '2,900',
        oldPrice: '4,000',
        discount: '28%',
        periodLabel: { ar: '/ ٣ شهور', en: '/ 3 months' },
        durationText: { ar: '٣ شهور تدريب', en: '3 months training' },
      },
      '6m': {
        price: '4,900',
        oldPrice: '8,000',
        discount: '39%',
        periodLabel: { ar: '/ ٦ شهور', en: '/ 6 months' },
        durationText: { ar: '٦ شهور تدريب', en: '6 months training' },
      },
      '12m': {
        price: '8,500',
        oldPrice: '16,000',
        discount: '47%',
        periodLabel: { ar: '/ ١٢ شهر', en: '/ 12 months' },
        durationText: { ar: '١٢ شهر تدريب', en: '12 months training' },
      },
    },
    features: [
      { text: { ar: 'خطة تدريب مخصصة لهدفك ومستواك', en: 'Custom workout plan for your goal & level' } },
      { text: { ar: 'خطة تغذية علمية محسوبة السعرات والماكروز', en: 'Science-based nutrition with exact calories & macros' } },
      {
        text: { ar: 'الرد على الاستفسارات خلال 24 ساعة (مباشرة مع كابتن فؤاد)', en: '24-hour direct reply from Coach Fouad' },
        highlighted: true,
      },
      {
        text: { ar: 'متابعة مرة واحدة في الأسبوع عن طريق واتساب (مباشرة مع كابتن فؤاد)', en: 'Weekly follow-up once a week via WhatsApp (with Coach Fouad)' },
        highlighted: true,
      },
      { text: { ar: 'نظام ميني فؤاد (بدائل غذائية وحاسبة السعرات)', en: 'Mini Fouad system (meal swaps & calorie calculator)' } },
      { text: { ar: 'دليل المكملات الغذائية الموصى بها', en: 'Recommended supplement guide' } },
      { text: { ar: 'كتيب وصفات الطبخ الصحي المتنوعة', en: 'Healthy cooking recipe e-book' } },
    ],
    cta: { ar: 'اختر الباقة المتقدمة', en: 'Select Advanced' },
  },
  {
    id: 'vip',
    vipStyle: true,
    badge: { ar: 'تدريب النخبة VIP • مقاعد محدودة شهرياً', en: 'Elite VIP • Limited Monthly Slots' },
    subtitle: { ar: 'تجربة النخبة الكاملة', en: 'FULL ELITE EXPERIENCE' },
    name: { ar: 'باقة النخبة (VIP)', en: 'VIP Elite Package' },
    desc: {
      ar: 'أولوية يومية قصوى، مكالمات فيديو، وتدريب مباشر',
      en: 'Priority daily access, video calls & live sessions',
    },
    note: {
      ar: 'خدمة تدريب شاملة بمستوى رفيع وخاص',
      en: 'Comprehensive concierge-level private coaching',
    },
    offerTitle: { ar: 'عرض الباقة VIP', en: 'VIP Offer' },
    pricing: {
      '3m': {
        price: '7,000',
        oldPrice: '12,000',
        discount: '42%',
        periodLabel: { ar: '/ ٣ شهور', en: '/ 3 months' },
        durationText: { ar: '٣ شهور تدريب', en: '3 months training' },
      },
      '6m': {
        price: '12,000',
        oldPrice: '24,000',
        discount: '50%',
        periodLabel: { ar: '/ ٦ شهور', en: '/ 6 months' },
        durationText: { ar: '٦ شهور تدريب', en: '6 months training' },
      },
      '12m': {
        price: '20,000',
        oldPrice: '48,000',
        discount: '58%',
        periodLabel: { ar: '/ ١٢ شهر', en: '/ 12 months' },
        durationText: { ar: '١٢ شهر تدريب', en: '12 months training' },
      },
    },
    features: [
      { text: { ar: 'خطة تدريب مخصصة لهدفك ومستواك', en: 'Custom workout plan for your goal & level' } },
      { text: { ar: 'خطة تغذية علمية محسوبة السعرات والماكروز', en: 'Science-based nutrition with exact calories & macros' } },
      {
        text: { ar: 'متابعة وجهاً لوجه (Face to Face) مع العميل مرة واحدة في الأسبوع', en: 'Face-to-face follow-up with the client once a week' },
        highlighted: true,
      },
      { text: { ar: 'نظام ميني فؤاد (بدائل غذائية وحاسبة السعرات)', en: 'Mini Fouad system (meal swaps & calorie calculator)' } },
      { text: { ar: 'دليل المكملات الغذائية الموصى بها', en: 'Recommended supplement guide' } },
      { text: { ar: 'كتيب وصفات الطبخ الصحي المتنوعة', en: 'Healthy cooking recipe e-book' } },
     
      {
        text: { ar: 'تبعت فيديو ليك انت تتمرن احلل تمرينة بتاعتك لسلامتك من اصابات ', en: 'I watched a video of you working out, and I’m analyzing your routine to help keep you safe from injuries.' },
        highlighted: true,
      },
    ],
    cta: { ar: 'اختر باقة VIP', en: 'Select VIP' },
  },
];

export const COMPARISON_ROWS = [
  {
    feature: { ar: 'تصميم الخطة بواسطة كابتن فؤاد', en: 'Plan design by Coach Fouad' },
    standard: true,
    advanced: true,
    vip: true,
  },
  {
    feature: { ar: 'المتابعة وتحديث الخطة', en: 'Follow-up & plan updates' },
    standard: { ar: 'مرتين في الشهر', en: 'Twice a month' },
    advanced: { ar: 'مرة أسبوعياً (واتساب)', en: 'Once a week (WhatsApp)' },
    vip: { ar: 'مرة أسبوعياً (Face to Face)', en: 'Once a week (Face to Face)' },
  },
  {
    feature: { ar: 'سرعة الرد على الاستفسارات', en: 'Response speed' },
    standard: { ar: 'خلال 24 ساعة', en: 'Within 24h' },
    advanced: { ar: 'خلال 24 ساعة', en: 'Within 24h' },
    vip: { ar: 'خلال 24 ساعة (أولوية)', en: 'Within 24h (Priority)', badge: true },
  },
  {
    feature: { ar: 'نظام ميني فؤاد (بدائل الوجبات وحاسبة السعرات)', en: 'Mini Fouad (Meal swaps & calorie calc)' },
    standard: true,
    advanced: true,
    vip: true,
  },
  {
    feature: { ar: 'دليل المكملات الغذائية الموصى بها', en: 'Recommended supplement guide' },
    standard: true,
    advanced: true,
    vip: true,
  },
  {
    feature: { ar: 'كتيب وصفات الطبخ الصحي', en: 'Healthy recipe e-book' },
    standard: true,
    advanced: true,
    vip: true,
  },
  {
    feature: { ar: 'مكالمات فيديو تفاعلية مع كابتن فؤاد', en: 'Interactive video calls with Coach Fouad' },
    standard: false,
    advanced: false,
    vip: true,
  },
];

export const TRANSFORMATIONS = [
  {
    id: 't1',
    name: { ar: 'حسين جمال', en: 'Hussein Gamal' },
    duration: { ar: 'شهرين', en: '2 Months' },
    beforeImg: '/images/transform-1-before.jpg',
    afterImg: '/images/transform-1-after.jpg',
    stats: { ar: '-9 كجم دهون · عضل صافي', en: '-9 kg fat · Lean mass' },
    story: {
      ar: 'تحول استثنائي خلال شهرين فقط من الالتزام بالخطة الغذائية والتدريب الذكي، مع الحفاظ على الكتلة العضلية وزيادة الأوزان في الجيم.',
      en: 'An extraordinary recomposition in just 8 weeks through disciplined nutrition and smart overload while keeping lean mass and pushing PRs.',
    },
  },
  {
    id: 't2',
    name: { ar: 'محمد قطب (22 سنة)', en: 'Mohamed Qotb (22)' },
    duration: { ar: 'أقل من ٣ شهور', en: 'Under 3 Months' },
    beforeImg: '/images/transform-3-before.jpg',
    afterImg: '/images/transform-3-after.jpg',
    stats: { ar: '+7.5 كجم عضل · قوة مضاعفة', en: '+7.5 kg muscle · 2x strength' },
    story: {
      ar: 'رغم ضغط الشغل والسفر المستمر وعدم ثبات أيام التمرين، صممنا له نظاماً غذائياً مرناً وخطة تمرين واقعية حققت له نتائج مبهرة في أقل من 3 شهور.',
      en: 'Despite unpredictable work hours and travel, a flexible nutrition blueprint and realistic split delivered standout results in under 3 months.',
    },
  },
  {
    id: 't3',
    name: { ar: 'عمر مروان', en: 'Omar Marwan' },
    duration: { ar: '٣ شهور', en: '3 Months' },
    beforeImg: '/images/transform-1-before.jpg',
    afterImg: '/images/athlete-alt.jpg',
    stats: { ar: 'نسبة دهون 10% · تحديد كامل', en: '10% body fat · Full definition' },
    story: {
      ar: 'قدّرنا ننشف ونحافظ على الكتلة العضلية بل ونزودها كمان، والأوزان بتاعته فضلت تزيد طول فترة التنشيف بفضل المتابعة الأسبوعية الدقيقة.',
      en: 'Achieved a crisp cut while actually increasing strength numbers every week thanks to tight Sunday check-ins and macro adjustments.',
    },
  },
];

export const TESTIMONIALS = [
  {
    id: 'r1',
    name: { ar: 'محمود ياسر', en: 'Mahmoud Yasser' },
    packageLabel: 'VIP package',
    avatar: '/images/transform-1-after.jpg',
    rating: 5,
    quote: {
      ar: '«حقيقي أحسن مدرب ومتابعة يومية وبجد بيهمه تطور اللي قدامه أكتر من أي حاجة، والقبول ما شاء الله مش مجرد مدرب واللي هيشترك معاه مستحيل يغير لمدرب تاني.»',
      en: '“Honestly the best coach with daily accountability. He truly cares about your progression more than anything else. Once you train with him, you never switch.”',
    },
  },
  {
    id: 'r2',
    name: { ar: 'عبدالرؤوف ارحيمة', en: 'Abdelraouf Erhaima' },
    packageLabel: 'VIP package',
    avatar: '/images/transform-3-after.jpg',
    rating: 5,
    quote: {
      ar: '«تجربة مميزة ويختلف في إنه يحسسك إنه صاحبك مش مجرد مدربك، ويتعامل معاك بطريقة تحفزك وتخليك ملتزم بأحسن صورة. اتغيرت نفسياً قبل جسدياً.»',
      en: '“A completely different experience. He coaches you like a true partner who pushes you to stay consistent. My mindset transformed even before my physique.”',
    },
  },
  {
    id: 'r3',
    name: { ar: 'سيد أحمد', en: 'Sayed Ahmed' },
    packageLabel: 'ADVANCED package',
    avatar: '/images/athlete-alt.jpg',
    rating: 5,
    quote: {
      ar: '«والله ومن غير مبالغة شخصية محترمة جداً وعلى المستوى التدريبي عالمي، وتوجيهاتك هي السبب الرئيسي إن أي حد يوصل لمستوى مبهر ويغير شكل جسمه.»',
      en: '“Without exaggeration, world-class coaching precision and genuine respect. His feedback is the exact reason I broke past every plateau and changed my body.”',
    },
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'instapay',
    tag: 'InstaPay',
    tagColor: 'bg-purple-600/20 text-purple-300 border-purple-500/30',
    badge: { ar: 'الأكثر سرعة وسهولة', en: 'Fastest & Easiest' },
    title: { ar: 'إنستاباي (InstaPay)', en: 'InstaPay' },
    desc: {
      ar: 'تحويل بنكي فوري من أي حساب بنكي في مصر بدون أي رسوم إضافية.',
      en: 'Instant bank transfer from any bank in Egypt with zero extra fees.',
    },
    fields: [
      { label: { ar: 'اسم المستخدم (Username):', en: 'Username:' }, value: 'fouadcoaching@instapay' },
    ],
    hasButton: { ar: 'فتح تطبيق إنستاباي', en: 'Open InstaPay App' },
  },
  {
    id: 'vodafone',
    tag: 'Vodafone Cash',
    tagColor: 'bg-red-600/20 text-red-300 border-red-500/30',
    badge: { ar: 'محفظة إلكترونية', en: 'E-Wallet' },
    title: { ar: 'فودافون كاش (Vodafone Cash)', en: 'Vodafone Cash' },
    desc: {
      ar: 'تحويل فوري من أي محفظة كاش أو عبر منافذ فوري وفروع فودافون في مصر.',
      en: 'Instant transfer from any mobile wallet or Fawry outlet across Egypt.',
    },
    fields: [
      { label: { ar: 'رقم المحفظة:', en: 'Wallet Number:' }, value: '+20 100 000 0001' },
      { label: { ar: 'رقم المحفظة الاحتياطي:', en: 'Backup Number:' }, value: '+20 100 000 0002' },
    ],
  },
];
