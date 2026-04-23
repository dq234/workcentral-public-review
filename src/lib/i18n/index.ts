// @ts-nocheck
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import Backend from 'i18next-http-backend';

// Import translations
import enUS from './locales/en-US.json';
import frFR from './locales/fr-FR.json';
import esES from './locales/es-ES.json';
import ptBR from './locales/pt-BR.json';
import deDE from './locales/de-DE.json';
import zhCN from './locales/zh-CN.json';
import jaJP from './locales/ja-JP.json';
import arSA from './locales/ar-SA.json';
import swKE from './locales/sw-KE.json';
import haNG from './locales/ha-NG.json';

// Global markets and regions
export const SUPPORTED_LOCALES = {
  // English variants
  'en-US': { name: 'English (US)', flag: '🇺🇸', rtl: false, currency: 'USD', region: 'Americas' },
  'en-GB': { name: 'English (UK)', flag: '🇬🇧', rtl: false, currency: 'GBP', region: 'Europe' },
  'en-AU': { name: 'English (Australia)', flag: '🇦🇺', rtl: false, currency: 'AUD', region: 'APAC' },
  'en-CA': { name: 'English (Canada)', flag: '🇨🇦', rtl: false, currency: 'CAD', region: 'Americas' },
  'en-NG': { name: 'English (Nigeria)', flag: '🇳🇬', rtl: false, currency: 'NGN', region: 'Africa' },
  
  // European languages
  'fr-FR': { name: 'Français (France)', flag: '🇫🇷', rtl: false, currency: 'EUR', region: 'Europe' },
  'es-ES': { name: 'Español (España)', flag: '🇪🇸', rtl: false, currency: 'EUR', region: 'Europe' },
  'es-MX': { name: 'Español (México)', flag: '🇲🇽', rtl: false, currency: 'MXN', region: 'Americas' },
  'pt-BR': { name: 'Português (Brasil)', flag: '🇧🇷', rtl: false, currency: 'BRL', region: 'Americas' },
  'de-DE': { name: 'Deutsch (Deutschland)', flag: '🇩🇪', rtl: false, currency: 'EUR', region: 'Europe' },
  'it-IT': { name: 'Italiano (Italia)', flag: '🇮🇹', rtl: false, currency: 'EUR', region: 'Europe' },
  'nl-NL': { name: 'Nederlands (Nederland)', flag: '🇳🇱', rtl: false, currency: 'EUR', region: 'Europe' },
  
  // Asian languages
  'zh-CN': { name: '简体中文 (中国)', flag: '🇨🇳', rtl: false, currency: 'CNY', region: 'APAC' },
  'zh-TW': { name: '繁體中文 (台灣)', flag: '🇹🇼', rtl: false, currency: 'TWD', region: 'APAC' },
  'ja-JP': { name: '日本語 (日本)', flag: '🇯🇵', rtl: false, currency: 'JPY', region: 'APAC' },
  'ko-KR': { name: '한국어 (대한민국)', flag: '🇰🇷', rtl: false, currency: 'KRW', region: 'APAC' },
  'hi-IN': { name: 'हिन्दी (भारत)', flag: '🇮🇳', rtl: false, currency: 'INR', region: 'APAC' },
  'th-TH': { name: 'ไทย (ประเทศไทย)', flag: '🇹🇭', rtl: false, currency: 'THB', region: 'APAC' },
  'vi-VN': { name: 'Tiếng Việt (Việt Nam)', flag: '🇻🇳', rtl: false, currency: 'VND', region: 'APAC' },
  
  // Middle East & Africa
  'ar-SA': { name: 'العربية (السعودية)', flag: '🇸🇦', rtl: true, currency: 'SAR', region: 'MEA' },
  'ar-AE': { name: 'العربية (الإمارات)', flag: '🇦🇪', rtl: true, currency: 'AED', region: 'MEA' },
  'he-IL': { name: 'עברית (ישראל)', flag: '🇮🇱', rtl: true, currency: 'ILS', region: 'MEA' },
  'tr-TR': { name: 'Türkçe (Türkiye)', flag: '🇹🇷', rtl: false, currency: 'TRY', region: 'Europe' },
  
  // African languages
  'sw-KE': { name: 'Kiswahili (Kenya)', flag: '🇰🇪', rtl: false, currency: 'KES', region: 'Africa' },
  'ha-NG': { name: 'Hausa (Najeriya)', flag: '🇳🇬', rtl: false, currency: 'NGN', region: 'Africa' },
  'am-ET': { name: 'አማርኛ (ኢትዮጵያ)', flag: '🇪🇹', rtl: false, currency: 'ETB', region: 'Africa' },
  'zu-ZA': { name: 'isiZulu (iNingizimu Afrika)', flag: '🇿🇦', rtl: false, currency: 'ZAR', region: 'Africa' },
  
  // Nordic languages
  'sv-SE': { name: 'Svenska (Sverige)', flag: '🇸🇪', rtl: false, currency: 'SEK', region: 'Europe' },
  'no-NO': { name: 'Norsk (Norge)', flag: '🇳🇴', rtl: false, currency: 'NOK', region: 'Europe' },
  'da-DK': { name: 'Dansk (Danmark)', flag: '🇩🇰', rtl: false, currency: 'DKK', region: 'Europe' },
  'fi-FI': { name: 'Suomi (Suomi)', flag: '🇫🇮', rtl: false, currency: 'EUR', region: 'Europe' },
  
  // Eastern European
  'ru-RU': { name: 'Русский (Россия)', flag: '🇷🇺', rtl: false, currency: 'RUB', region: 'Europe' },
  'pl-PL': { name: 'Polski (Polska)', flag: '🇵🇱', rtl: false, currency: 'PLN', region: 'Europe' },
  'uk-UA': { name: 'Українська (Україна)', flag: '🇺🇦', rtl: false, currency: 'UAH', region: 'Europe' },
  'cs-CZ': { name: 'Čeština (Česká republika)', flag: '🇨🇿', rtl: false, currency: 'CZK', region: 'Europe' },
  'hu-HU': { name: 'Magyar (Magyarország)', flag: '🇭🇺', rtl: false, currency: 'HUF', region: 'Europe' },
} as const;

export type SupportedLocale = keyof typeof SUPPORTED_LOCALES;

export const DEFAULT_LOCALE: SupportedLocale = 'en-US';

// Regional groupings for market expansion
export const MARKET_REGIONS = {
  Americas: ['en-US', 'en-CA', 'es-MX', 'pt-BR'],
  Europe: ['en-GB', 'fr-FR', 'es-ES', 'de-DE', 'it-IT', 'nl-NL', 'sv-SE', 'no-NO', 'da-DK', 'fi-FI', 'ru-RU', 'pl-PL', 'uk-UA', 'cs-CZ', 'hu-HU', 'tr-TR'],
  APAC: ['en-AU', 'zh-CN', 'zh-TW', 'ja-JP', 'ko-KR', 'hi-IN', 'th-TH', 'vi-VN'],
  Africa: ['en-NG', 'sw-KE', 'ha-NG', 'am-ET', 'zu-ZA'],
  MEA: ['ar-SA', 'ar-AE', 'he-IL']
} as const;

const resources = {
  'en-US': { translation: enUS },
  'fr-FR': { translation: frFR },
  'es-ES': { translation: esES },
  'pt-BR': { translation: ptBR },
  'de-DE': { translation: deDE },
  'zh-CN': { translation: zhCN },
  'ja-JP': { translation: jaJP },
  'ar-SA': { translation: arSA },
  'sw-KE': { translation: swKE },
  'ha-NG': { translation: haNG },
};

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: DEFAULT_LOCALE,
    debug: process.env.NODE_ENV === 'development',

    interpolation: {
      escapeValue: false, // React already escapes by default
    },

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],
      caches: ['localStorage'],
      lookupLocalStorage: 'workcentral_locale',
    },

    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },

    // Namespace configuration
    defaultNS: 'translation',
    ns: ['translation', 'common', 'dashboard', 'business', 'workspace'],

    // React specific options
    react: {
      useSuspense: false,
    },

    // Additional configuration for global expansion
    load: 'languageOnly', // Load language without country code as fallback
    cleanCode: true,
    nonExplicitSupportedLngs: true,
  });

export default i18n;

// Utility functions for locale management
export const getLocaleInfo = (locale: SupportedLocale) => {
  return SUPPORTED_LOCALES[locale];
};

export const getCurrentLocale = (): SupportedLocale => {
  return (i18n.language as SupportedLocale) || DEFAULT_LOCALE;
};

export const changeLocale = async (locale: SupportedLocale) => {
  await i18n.changeLanguage(locale);
  
  // Update document attributes for RTL/LTR support
  const localeInfo = getLocaleInfo(locale);
  document.documentElement.dir = localeInfo.rtl ? 'rtl' : 'ltr';
  document.documentElement.lang = locale;
};

export const getRegionForLocale = (locale: SupportedLocale) => {
  return SUPPORTED_LOCALES[locale].region;
};

export const getLocalesForRegion = (region: keyof typeof MARKET_REGIONS) => {
  return MARKET_REGIONS[region];
};

// Format numbers according to locale
export const formatNumber = (number: number, locale?: SupportedLocale) => {
  const currentLocale = locale || getCurrentLocale();
  return new Intl.NumberFormat(currentLocale).format(number);
};

// Format dates according to locale
export const formatDate = (date: Date, locale?: SupportedLocale, options?: Intl.DateTimeFormatOptions) => {
  const currentLocale = locale || getCurrentLocale();
  return new Intl.DateTimeFormat(currentLocale, options).format(date);
};

// Format currency according to locale
export const formatCurrency = (amount: number, currency?: string, locale?: SupportedLocale) => {
  const currentLocale = locale || getCurrentLocale();
  const localeInfo = getLocaleInfo(currentLocale);
  const currencyCode = currency || localeInfo.currency;
  
  return new Intl.NumberFormat(currentLocale, {
    style: 'currency',
    currency: currencyCode,
  }).format(amount);
};