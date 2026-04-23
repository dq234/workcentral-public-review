// Currency utilities and services for WorkCentral
// Provides formatting, conversion, and metadata needed by UI components

import { convertCurrency as convertViaDB, getExchangeRate as getRateViaDB } from '@/utils/currency';

export type SupportedCurrency =
  | 'USD' | 'EUR' | 'GBP' | 'NGN' | 'JPY' | 'CAD' | 'AUD' | 'CNY' | 'INR';

export const SUPPORTED_CURRENCIES: Record<SupportedCurrency, {
  symbol: string;
  name: string;
  taxRates: { standard: number; business: number };
  paymentMethods: string[];
}> = {
  USD: { symbol: '$', name: 'US Dollar', taxRates: { standard: 0.07, business: 0.0 }, paymentMethods: ['card', 'bank', 'paypal', 'apple_pay'] },
  EUR: { symbol: '€', name: 'Euro', taxRates: { standard: 0.20, business: 0.0 }, paymentMethods: ['card', 'bank', 'paypal'] },
  GBP: { symbol: '£', name: 'British Pound', taxRates: { standard: 0.20, business: 0.0 }, paymentMethods: ['card', 'bank'] },
  NGN: { symbol: '₦', name: 'Nigerian Naira', taxRates: { standard: 0.075, business: 0.0 }, paymentMethods: ['bank', 'transfer'] },
  JPY: { symbol: '¥', name: 'Japanese Yen', taxRates: { standard: 0.10, business: 0.0 }, paymentMethods: ['card', 'bank'] },
  CAD: { symbol: 'C$', name: 'Canadian Dollar', taxRates: { standard: 0.13, business: 0.0 }, paymentMethods: ['card', 'bank', 'paypal'] },
  AUD: { symbol: 'A$', name: 'Australian Dollar', taxRates: { standard: 0.10, business: 0.0 }, paymentMethods: ['card', 'bank'] },
  CNY: { symbol: '¥', name: 'Chinese Yuan', taxRates: { standard: 0.13, business: 0.0 }, paymentMethods: ['card', 'bank'] },
  INR: { symbol: '₹', name: 'Indian Rupee', taxRates: { standard: 0.18, business: 0.0 }, paymentMethods: ['card', 'upi', 'bank'] },
};

export const PAYMENT_METHODS: Record<string, { name: string }> = {
  card: { name: 'Credit/Debit Card' },
  bank: { name: 'Bank Transfer' },
  paypal: { name: 'PayPal' },
  apple_pay: { name: 'Apple Pay' },
  transfer: { name: 'Local Transfer' },
  upi: { name: 'UPI' },
};

export const getCurrentCurrency = (): SupportedCurrency => {
  const stored = localStorage.getItem('workcentral_currency') as SupportedCurrency | null;
  if (stored && SUPPORTED_CURRENCIES[stored]) return stored;
  const locale = navigator.language || 'en-US';
  return CurrencyService.getCurrencyForLocale(locale);
};

export const formatPrice = (amount: number, currency: SupportedCurrency = 'USD', locale?: string): string => {
  try {
    return new Intl.NumberFormat(locale || navigator.language || 'en-US', {
      style: 'currency',
      currency,
      currencyDisplay: 'symbol'
    }).format(amount);
  } catch {
    return `${SUPPORTED_CURRENCIES[currency].symbol}${amount.toFixed(2)}`;
  }
};

export const CurrencyService = {
  async convertCurrency(amount: number, from: SupportedCurrency, to: SupportedCurrency): Promise<number> {
    if (from === to) return amount;
    try {
      const converted = await convertViaDB(amount, from, to);
      return typeof converted === 'number' ? converted : Number(converted) || amount;
    } catch {
      // Fallback: naive no-conversion
      return amount;
    }
  },

  async getExchangeRate(from: SupportedCurrency, to: SupportedCurrency, date?: string): Promise<number> {
    if (from === to) return 1;
    try {
      const rate = await getRateViaDB(from, to, date);
      return typeof rate === 'number' ? rate : Number(rate) || 1;
    } catch {
      return 1;
    }
  },

  async getExchangeRates(): Promise<Record<string, Record<string, number>>> {
    // Minimal shape used by PricingContext (expects .USD mapping)
    const codes = Object.keys(SUPPORTED_CURRENCIES) as SupportedCurrency[];
    const result: Record<string, Record<string, number>> = { USD: {} };
    await Promise.all(codes.map(async (code) => {
      const rate = await this.getExchangeRate('USD', code);
      (result.USD as any)[code] = rate;
    }));
    return result;
  },

  calculateTax(amount: number, currency: SupportedCurrency, type: 'standard' | 'business' = 'standard'): number {
    const rate = SUPPORTED_CURRENCIES[currency]?.taxRates?.[type] ?? 0;
    return amount * rate;
  },

  formatCurrency(amount: number, currency: SupportedCurrency, locale?: string): string {
    return formatPrice(amount, currency, locale);
  },

  getCurrencyForLocale(locale: string): SupportedCurrency {
    const map: Record<string, SupportedCurrency> = {
      'en-US': 'USD', 'fr-FR': 'EUR', 'de-DE': 'EUR', 'es-ES': 'EUR', 'en-GB': 'GBP',
      'ja-JP': 'JPY', 'zh-CN': 'CNY', 'hi-IN': 'INR', 'en-CA': 'CAD', 'en-AU': 'AUD', 'en-NG': 'NGN'
    };
    return map[locale] || 'USD';
  },
};

export default CurrencyService;
