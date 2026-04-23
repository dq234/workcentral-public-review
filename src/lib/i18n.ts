// Lightweight i18n utilities used across the app
// Provides a minimal translation hook and locale helpers without external deps

export type SupportedLocale =
  | 'en-US' | 'fr-FR' | 'de-DE' | 'es-ES' | 'pt-PT' | 'it-IT'
  | 'zh-CN' | 'ja-JP' | 'ko-KR' | 'ar-SA' | 'hi-IN';

export const SUPPORTED_LOCALES: Record<SupportedLocale, {
  name: string;
  currency: string;
  region: string;
  flag: string;
}> = {
  'en-US': { name: 'English (US)', currency: 'USD', region: 'Americas', flag: '🇺🇸' },
  'fr-FR': { name: 'Français', currency: 'EUR', region: 'Europe', flag: '🇫🇷' },
  'de-DE': { name: 'Deutsch', currency: 'EUR', region: 'Europe', flag: '🇩🇪' },
  'es-ES': { name: 'Español', currency: 'EUR', region: 'Europe', flag: '🇪🇸' },
  'pt-PT': { name: 'Português', currency: 'EUR', region: 'Europe', flag: '🇵🇹' },
  'it-IT': { name: 'Italiano', currency: 'EUR', region: 'Europe', flag: '🇮🇹' },
  'zh-CN': { name: '中文 (简体)', currency: 'CNY', region: 'Asia', flag: '🇨🇳' },
  'ja-JP': { name: '日本語', currency: 'JPY', region: 'Asia', flag: '🇯🇵' },
  'ko-KR': { name: '한국어', currency: 'KRW', region: 'Asia', flag: '🇰🇷' },
  'ar-SA': { name: 'العربية', currency: 'SAR', region: 'Middle East', flag: '🇸🇦' },
  'hi-IN': { name: 'हिंदी', currency: 'INR', region: 'Asia', flag: '🇮🇳' },
};

export const MARKET_REGIONS: Record<string, SupportedLocale[]> = {
  Americas: ['en-US'],
  Europe: ['fr-FR', 'de-DE', 'es-ES', 'pt-PT', 'it-IT'],
  Asia: ['zh-CN', 'ja-JP', 'ko-KR', 'hi-IN'],
  'Middle East': ['ar-SA'],
};

export const getCurrentLocale = (): SupportedLocale => {
  const stored = localStorage.getItem('workcentral_locale') as SupportedLocale | null;
  if (stored && SUPPORTED_LOCALES[stored]) return stored;
  const navigatorLocale = (navigator.language || 'en-US') as SupportedLocale;
  return SUPPORTED_LOCALES[navigatorLocale] ? navigatorLocale : 'en-US';
};

export const changeLocale = async (locale: SupportedLocale) => {
  localStorage.setItem('workcentral_locale', locale);
  return Promise.resolve();
};

export const getLocaleInfo = (locale: SupportedLocale) => SUPPORTED_LOCALES[locale];

// Minimal translation hook
export const useLanguage = () => {
  const currentLocale = getCurrentLocale();
  const t = (key: string, fallback?: string, vars?: Record<string, string | number>) => {
    // For now, return fallback or key; interpolate simple {{var}} if provided
    let text = fallback || key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.replace(new RegExp(`{{${k}}}`, 'g'), String(v));
      });
    }
    return text;
  };
  return { currentLocale, t };
};

export default useLanguage;
