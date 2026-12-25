import { TRANSFORMATIONS, type DurationKey } from '../data/coachingData';

export interface EditableTransformation {
  id: string;
  nameAr: string;
  nameEn: string;
  durationAr: string;
  durationEn: string;
  statsAr: string;
  statsEn: string;
  storyAr: string;
  storyEn: string;
  beforeImg: string;
  afterImg: string;
}

export interface PlanPriceConfig {
  price: string;
  oldPrice: string;
  discountPercent: number;
}

export interface WhatsappReview {
  id: string;
  imageUrl: string;
}

export interface SiteConfig {
  discountEnabled: boolean;
  prices: {
    standard: Record<DurationKey, PlanPriceConfig>;
    advanced: Record<DurationKey, PlanPriceConfig>;
    vip: Record<DurationKey, PlanPriceConfig>;
  };
  promo: {
    enabled: boolean;
    imageUrl: string;
    buttonLabelAr: string;
    buttonLabelEn: string;
  };
  payments: {
    whatsapp: string;
    instapay: string;
    instapayLink: string;
    vodafone1: string;
    vodafone2: string;
    wepay: string;
  };
  transformations: EditableTransformation[];
  whatsappReviews: WhatsappReview[];
}

export const STORAGE_KEY = 'fouad_coaching_site_config_v1';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  discountEnabled: false,
  prices: {
    standard: {
      '3m': { price: '1,900', oldPrice: '2,400', discountPercent: 21 },
      '6m': { price: '3,200', oldPrice: '4,800', discountPercent: 33 },
      '12m': { price: '5,400', oldPrice: '9,600', discountPercent: 44 },
    },
    advanced: {
      '3m': { price: '2,900', oldPrice: '4,000', discountPercent: 28 },
      '6m': { price: '4,900', oldPrice: '8,000', discountPercent: 39 },
      '12m': { price: '8,500', oldPrice: '16,000', discountPercent: 47 },
    },
    vip: {
      '3m': { price: '7,000', oldPrice: '12,000', discountPercent: 42 },
      '6m': { price: '12,000', oldPrice: '24,000', discountPercent: 50 },
      '12m': { price: '20,000', oldPrice: '48,000', discountPercent: 58 },
    },
  },
  promo: {
    enabled: false,
    imageUrl: '/images/FOUAD-DyDnEgYI.png',
    buttonLabelAr: 'عرض الباقات ↓',
    buttonLabelEn: 'View Packages ↓',
  },
  payments: {
    whatsapp: '+20 100 000 0001',
    instapay: 'fouadcoaching@instapay',
    instapayLink: 'https://ipn.eg/S/fouadcoaching/instapay/XXXXX',
    vodafone1: '+20 100 000 0001',
    vodafone2: '+20 100 000 0002',
    wepay: '+20 155 000 0001',
  },
  transformations: TRANSFORMATIONS.map((t) => ({
    id: t.id,
    nameAr: t.name.ar,
    nameEn: t.name.en,
    durationAr: t.duration.ar,
    durationEn: t.duration.en,
    statsAr: t.stats.ar,
    statsEn: t.stats.en,
    storyAr: t.story.ar,
    storyEn: t.story.en,
    beforeImg: t.beforeImg,
    afterImg: t.afterImg,
  })),
  whatsappReviews: [],
};

export function mergeSiteConfig(parsed?: Partial<SiteConfig> | null): SiteConfig {
  if (!parsed || typeof parsed !== 'object') return DEFAULT_SITE_CONFIG;
  return {
    discountEnabled:
      typeof parsed.discountEnabled === 'boolean'
        ? parsed.discountEnabled
        : DEFAULT_SITE_CONFIG.discountEnabled,
    prices: {
      standard: {
        ...DEFAULT_SITE_CONFIG.prices.standard,
        ...(parsed.prices?.standard ?? {}),
      },
      advanced: {
        ...DEFAULT_SITE_CONFIG.prices.advanced,
        ...(parsed.prices?.advanced ?? {}),
      },
      vip: {
        ...DEFAULT_SITE_CONFIG.prices.vip,
        ...(parsed.prices?.vip ?? {}),
      },
    },
    promo: {
      ...DEFAULT_SITE_CONFIG.promo,
      ...(parsed.promo ?? {}),
    },
    payments: {
      ...DEFAULT_SITE_CONFIG.payments,
      ...(parsed.payments ?? {}),
    },
    transformations:
      Array.isArray(parsed.transformations) && parsed.transformations.length > 0
        ? parsed.transformations
        : DEFAULT_SITE_CONFIG.transformations,
    whatsappReviews: Array.isArray(parsed.whatsappReviews)
      ? parsed.whatsappReviews
      : DEFAULT_SITE_CONFIG.whatsappReviews,
  };
}

export function loadSiteConfig(): SiteConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONFIG;
    return mergeSiteConfig(JSON.parse(raw) as Partial<SiteConfig>);
  } catch {
    return DEFAULT_SITE_CONFIG;
  }
}

export async function fetchSiteConfigRemote(): Promise<SiteConfig | null> {
  try {
    const res = await fetch('/api/config', { credentials: 'include' });
    if (!res.ok) return null;
    const data = (await res.json()) as { config?: Partial<SiteConfig> | null };
    if (!data.config) return null;
    const merged = mergeSiteConfig(data.config);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // ignore local cache failure
    }
    return merged;
  } catch {
    return null;
  }
}

export async function saveSiteConfigRemote(config: SiteConfig): Promise<boolean> {
  try {
    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ config }),
    });
    if (!res.ok) return false;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore local cache failure
    }
    configChannel?.postMessage(config);
    return true;
  } catch {
    return false;
  }
}

export async function uploadImageRemote(file: File): Promise<string | null> {
  try {
    const form = new FormData();
    form.append('image', file);
    const res = await fetch('/api/upload', {
      method: 'POST',
      credentials: 'include',
      body: form,
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { url?: string };
    return typeof data.url === 'string' ? data.url : null;
  } catch {
    return null;
  }
}

const configChannel =
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('fouad_coaching_config_sync')
    : null;

export function subscribeConfigUpdates(cb: (cfg: SiteConfig) => void): () => void {
  if (!configChannel) return () => {};
  const handler = (e: MessageEvent<SiteConfig>) => {
    if (e.data) cb(e.data);
  };
  configChannel.addEventListener('message', handler);
  return () => configChannel.removeEventListener('message', handler);
}

export function saveSiteConfig(config: SiteConfig): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    configChannel?.postMessage(config);
    return true;
  } catch (err) {
    console.error('Failed to save site config to localStorage:', err);
    return false;
  }
}

/** Auto-translate Arabic text to English via free MyMemory API (fallback to original text) */
export async function autoTranslateArToEn(text: string): Promise<string> {
  const clean = text.trim();
  if (!clean) return '';
  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=ar|en`
    );
    if (!res.ok) return clean;
    const data = (await res.json()) as { responseData?: { translatedText?: string } };
    const translated = data.responseData?.translatedText?.trim();
    return translated || clean;
  } catch {
    return clean;
  }
}

/** Compress uploaded images so they always fit comfortably inside localStorage */
export function compressImageFile(file: File, maxWidth = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('File read error'));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') {
        reject(new Error('Invalid image'));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function resetSiteConfig(): SiteConfig {
  localStorage.removeItem(STORAGE_KEY);
  return DEFAULT_SITE_CONFIG;
}

export function getEffectivePlanPrice(
  config: SiteConfig,
  planId: 'standard' | 'advanced' | 'vip',
  duration: DurationKey
): {
  displayPrice: string;
  oldPrice: string;
  discountPercent: number;
  showDiscount: boolean;
} {
  const cell = config.prices[planId][duration];
  const hasDiscount = config.discountEnabled && cell.discountPercent > 0;
  return {
    displayPrice: hasDiscount ? cell.price : cell.oldPrice || cell.price,
    oldPrice: cell.oldPrice || cell.price,
    discountPercent: cell.discountPercent,
    showDiscount: hasDiscount,
  };
}

export function safeExternalUrl(raw?: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatWhatsAppDigits(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}
