// @ts-nocheck
import { getCurrentLocale, getLocaleInfo } from '@/lib/i18n';

// Global currency configuration with regional payment methods
export const SUPPORTED_CURRENCIES = {
  // Major global currencies
  USD: {
    code: 'USD',
    name: 'US Dollar',
    symbol: '$',
    decimals: 2,
    regions: ['Americas'],
    paymentMethods: ['stripe', 'paypal', 'apple_pay', 'google_pay', 'bank_transfer'],
    taxRates: { standard: 0.0875, business: 0.08 }, // NY rates as example
  },
  EUR: {
    code: 'EUR',
    name: 'Euro',
    symbol: '€',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'paypal', 'sepa', 'sofort', 'ideal', 'giropay'],
    taxRates: { standard: 0.19, business: 0.19 }, // German VAT as example
  },
  GBP: {
    code: 'GBP',
    name: 'British Pound',
    symbol: '£',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'paypal', 'bacs', 'faster_payments', 'apple_pay'],
    taxRates: { standard: 0.20, business: 0.20 }, // UK VAT
  },
  CAD: {
    code: 'CAD',
    name: 'Canadian Dollar',
    symbol: 'C$',
    decimals: 2,
    regions: ['Americas'],
    paymentMethods: ['stripe', 'paypal', 'interac', 'apple_pay', 'google_pay'],
    taxRates: { standard: 0.13, business: 0.13 }, // Ontario HST
  },
  
  // Asian currencies
  CNY: {
    code: 'CNY',
    name: 'Chinese Yuan',
    symbol: '¥',
    decimals: 2,
    regions: ['APAC'],
    paymentMethods: ['alipay', 'wechat_pay', 'unionpay', 'bank_transfer'],
    taxRates: { standard: 0.06, business: 0.13 }, // Chinese VAT
  },
  JPY: {
    code: 'JPY',
    name: 'Japanese Yen',
    symbol: '¥',
    decimals: 0,
    regions: ['APAC'],
    paymentMethods: ['stripe', 'konbini', 'bank_transfer', 'jcb'],
    taxRates: { standard: 0.10, business: 0.10 }, // Japanese consumption tax
  },
  KRW: {
    code: 'KRW',
    name: 'South Korean Won',
    symbol: '₩',
    decimals: 0,
    regions: ['APAC'],
    paymentMethods: ['stripe', 'naver_pay', 'kakao_pay', 'bank_transfer'],
    taxRates: { standard: 0.10, business: 0.10 },
  },
  INR: {
    code: 'INR',
    name: 'Indian Rupee',
    symbol: '₹',
    decimals: 2,
    regions: ['APAC'],
    paymentMethods: ['razorpay', 'upi', 'paytm', 'bank_transfer', 'netbanking'],
    taxRates: { standard: 0.18, business: 0.18 }, // GST
  },
  SGD: {
    code: 'SGD',
    name: 'Singapore Dollar',
    symbol: 'S$',
    decimals: 2,
    regions: ['APAC'],
    paymentMethods: ['stripe', 'paypal', 'paynow', 'bank_transfer'],
    taxRates: { standard: 0.07, business: 0.07 }, // GST
  },
  AUD: {
    code: 'AUD',
    name: 'Australian Dollar',
    symbol: 'A$',
    decimals: 2,
    regions: ['APAC'],
    paymentMethods: ['stripe', 'paypal', 'bpay', 'afterpay', 'bank_transfer'],
    taxRates: { standard: 0.10, business: 0.10 }, // GST
  },
  
  // Middle East & Africa
  SAR: {
    code: 'SAR',
    name: 'Saudi Riyal',
    symbol: '﷼',
    decimals: 2,
    regions: ['MEA'],
    paymentMethods: ['stripe', 'stcpay', 'bank_transfer', 'mada'],
    taxRates: { standard: 0.15, business: 0.15 }, // VAT
  },
  AED: {
    code: 'AED',
    name: 'UAE Dirham',
    symbol: 'د.إ',
    decimals: 2,
    regions: ['MEA'],
    paymentMethods: ['stripe', 'paypal', 'bank_transfer', 'emirates_nbd'],
    taxRates: { standard: 0.05, business: 0.05 }, // VAT
  },
  ZAR: {
    code: 'ZAR',
    name: 'South African Rand',
    symbol: 'R',
    decimals: 2,
    regions: ['Africa'],
    paymentMethods: ['payfast', 'paygate', 'ozow', 'bank_transfer'],
    taxRates: { standard: 0.15, business: 0.15 }, // VAT
  },
  
  // African currencies
  NGN: {
    code: 'NGN',
    name: 'Nigerian Naira',
    symbol: '₦',
    decimals: 2,
    regions: ['Africa'],
    paymentMethods: ['paystack', 'flutterwave', 'bank_transfer', 'ussd', 'card'],
    taxRates: { standard: 0.075, business: 0.075 }, // VAT
  },
  KES: {
    code: 'KES',
    name: 'Kenyan Shilling',
    symbol: 'KSh',
    decimals: 2,
    regions: ['Africa'],
    paymentMethods: ['mpesa', 'paypal', 'bank_transfer', 'card'],
    taxRates: { standard: 0.16, business: 0.16 }, // VAT
  },
  GHS: {
    code: 'GHS',
    name: 'Ghanaian Cedi',
    symbol: 'GH₵',
    decimals: 2,
    regions: ['Africa'],
    paymentMethods: ['paystack', 'mtn_mobile_money', 'vodafone_cash', 'bank_transfer'],
    taxRates: { standard: 0.125, business: 0.125 }, // VAT
  },
  
  // Latin American currencies
  BRL: {
    code: 'BRL',
    name: 'Brazilian Real',
    symbol: 'R$',
    decimals: 2,
    regions: ['Americas'],
    paymentMethods: ['stripe', 'pix', 'boleto', 'bank_transfer'],
    taxRates: { standard: 0.17, business: 0.17 }, // ICMS varies by state
  },
  MXN: {
    code: 'MXN',
    name: 'Mexican Peso',
    symbol: '$',
    decimals: 2,
    regions: ['Americas'],
    paymentMethods: ['stripe', 'paypal', 'oxxo', 'spei', 'bank_transfer'],
    taxRates: { standard: 0.16, business: 0.16 }, // IVA
  },
  CLP: {
    code: 'CLP',
    name: 'Chilean Peso',
    symbol: '$',
    decimals: 0,
    regions: ['Americas'],
    paymentMethods: ['stripe', 'khipu', 'webpay', 'bank_transfer'],
    taxRates: { standard: 0.19, business: 0.19 }, // IVA
  },
  
  // Nordic currencies
  SEK: {
    code: 'SEK',
    name: 'Swedish Krona',
    symbol: 'kr',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'swish', 'klarna', 'bank_transfer'],
    taxRates: { standard: 0.25, business: 0.25 }, // MOMS
  },
  NOK: {
    code: 'NOK',
    name: 'Norwegian Krone',
    symbol: 'kr',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'vipps', 'bank_transfer'],
    taxRates: { standard: 0.25, business: 0.25 }, // MVA
  },
  DKK: {
    code: 'DKK',
    name: 'Danish Krone',
    symbol: 'kr',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'mobilepay', 'dankort', 'bank_transfer'],
    taxRates: { standard: 0.25, business: 0.25 }, // MOMS
  },
  
  // Other European currencies
  CHF: {
    code: 'CHF',
    name: 'Swiss Franc',
    symbol: 'CHF',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'twint', 'postfinance', 'bank_transfer'],
    taxRates: { standard: 0.077, business: 0.077 }, // VAT
  },
  PLN: {
    code: 'PLN',
    name: 'Polish Złoty',
    symbol: 'zł',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'przelewy24', 'blik', 'bank_transfer'],
    taxRates: { standard: 0.23, business: 0.23 }, // VAT
  },
  CZK: {
    code: 'CZK',
    name: 'Czech Koruna',
    symbol: 'Kč',
    decimals: 2,
    regions: ['Europe'],
    paymentMethods: ['stripe', 'csob', 'kb', 'bank_transfer'],
    taxRates: { standard: 0.21, business: 0.21 }, // DPH
  },
} as const;

export type SupportedCurrency = keyof typeof SUPPORTED_CURRENCIES;

// Payment method configurations
export const PAYMENT_METHODS = {
  // Global methods
  stripe: { name: 'Credit/Debit Card', icon: 'CreditCard', global: true },
  paypal: { name: 'PayPal', icon: 'Paypal', global: true },
  apple_pay: { name: 'Apple Pay', icon: 'Apple', global: true },
  google_pay: { name: 'Google Pay', icon: 'GooglePay', global: true },
  bank_transfer: { name: 'Bank Transfer', icon: 'Building', global: true },
  
  // Regional methods - Europe
  sepa: { name: 'SEPA Direct Debit', icon: 'Building', regions: ['Europe'] },
  sofort: { name: 'Sofort', icon: 'Zap', regions: ['Europe'] },
  ideal: { name: 'iDEAL', icon: 'CreditCard', regions: ['Europe'] },
  giropay: { name: 'Giropay', icon: 'CreditCard', regions: ['Europe'] },
  bacs: { name: 'BACS', icon: 'Building', regions: ['Europe'] },
  faster_payments: { name: 'Faster Payments', icon: 'Zap', regions: ['Europe'] },
  swish: { name: 'Swish', icon: 'Smartphone', regions: ['Europe'] },
  klarna: { name: 'Klarna', icon: 'CreditCard', regions: ['Europe'] },
  vipps: { name: 'Vipps', icon: 'Smartphone', regions: ['Europe'] },
  mobilepay: { name: 'MobilePay', icon: 'Smartphone', regions: ['Europe'] },
  dankort: { name: 'Dankort', icon: 'CreditCard', regions: ['Europe'] },
  twint: { name: 'TWINT', icon: 'Smartphone', regions: ['Europe'] },
  przelewy24: { name: 'Przelewy24', icon: 'CreditCard', regions: ['Europe'] },
  blik: { name: 'BLIK', icon: 'Smartphone', regions: ['Europe'] },
  
  // Asia-Pacific
  alipay: { name: 'Alipay', icon: 'Smartphone', regions: ['APAC'] },
  wechat_pay: { name: 'WeChat Pay', icon: 'MessageCircle', regions: ['APAC'] },
  unionpay: { name: 'UnionPay', icon: 'CreditCard', regions: ['APAC'] },
  razorpay: { name: 'Razorpay', icon: 'CreditCard', regions: ['APAC'] },
  upi: { name: 'UPI', icon: 'Smartphone', regions: ['APAC'] },
  paytm: { name: 'Paytm', icon: 'Smartphone', regions: ['APAC'] },
  netbanking: { name: 'Net Banking', icon: 'Building', regions: ['APAC'] },
  paynow: { name: 'PayNow', icon: 'Smartphone', regions: ['APAC'] },
  bpay: { name: 'BPAY', icon: 'Building', regions: ['APAC'] },
  afterpay: { name: 'Afterpay', icon: 'Calendar', regions: ['APAC'] },
  konbini: { name: 'Konbini', icon: 'Store', regions: ['APAC'] },
  jcb: { name: 'JCB', icon: 'CreditCard', regions: ['APAC'] },
  naver_pay: { name: 'Naver Pay', icon: 'Smartphone', regions: ['APAC'] },
  kakao_pay: { name: 'Kakao Pay', icon: 'MessageCircle', regions: ['APAC'] },
  
  // Middle East & Africa
  stcpay: { name: 'STC Pay', icon: 'Smartphone', regions: ['MEA'] },
  mada: { name: 'Mada', icon: 'CreditCard', regions: ['MEA'] },
  emirates_nbd: { name: 'Emirates NBD', icon: 'Building', regions: ['MEA'] },
  
  // Africa
  paystack: { name: 'Paystack', icon: 'CreditCard', regions: ['Africa'] },
  flutterwave: { name: 'Flutterwave', icon: 'CreditCard', regions: ['Africa'] },
  ussd: { name: 'USSD', icon: 'Smartphone', regions: ['Africa'] },
  mpesa: { name: 'M-Pesa', icon: 'Smartphone', regions: ['Africa'] },
  mtn_mobile_money: { name: 'MTN Mobile Money', icon: 'Smartphone', regions: ['Africa'] },
  vodafone_cash: { name: 'Vodafone Cash', icon: 'Smartphone', regions: ['Africa'] },
  payfast: { name: 'PayFast', icon: 'CreditCard', regions: ['Africa'] },
  paygate: { name: 'PayGate', icon: 'CreditCard', regions: ['Africa'] },
  ozow: { name: 'Ozow', icon: 'Building', regions: ['Africa'] },
  
  // Americas
  interac: { name: 'Interac', icon: 'CreditCard', regions: ['Americas'] },
  pix: { name: 'PIX', icon: 'Zap', regions: ['Americas'] },
  boleto: { name: 'Boleto', icon: 'FileText', regions: ['Americas'] },
  oxxo: { name: 'OXXO', icon: 'Store', regions: ['Americas'] },
  spei: { name: 'SPEI', icon: 'Building', regions: ['Americas'] },
  khipu: { name: 'Khipu', icon: 'CreditCard', regions: ['Americas'] },
  webpay: { name: 'Webpay', icon: 'CreditCard', regions: ['Americas'] },
} as const;

export type PaymentMethod = keyof typeof PAYMENT_METHODS;

// Exchange rate service integration
export class CurrencyService {
  private static exchangeRates: Record<string, Record<string, number>> = {};
  private static lastUpdate: Date | null = null;
  private static readonly UPDATE_INTERVAL = 3600000; // 1 hour
  
  static async getExchangeRates(): Promise<Record<string, Record<string, number>>> {
    const now = new Date();
    
    // Check if we need to update rates
    if (!this.lastUpdate || (now.getTime() - this.lastUpdate.getTime()) > this.UPDATE_INTERVAL) {
      try {
        await this.fetchExchangeRates();
      } catch (error) {
        console.warn('Failed to fetch exchange rates, using cached rates:', error);
      }
    }
    
    return this.exchangeRates;
  }
  
  private static async fetchExchangeRates(): Promise<void> {
    // In production, integrate with services like:
    // - Fixer.io
    // - CurrencyAPI
    // - ExchangeRate-API
    // - Open Exchange Rates
    
    try {
      // Mock API call for demonstration
      const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
      const data = await response.json();
      
      // Transform to our format
      this.exchangeRates = {
        USD: data.rates,
        // Add other base currencies as needed
      };
      
      this.lastUpdate = new Date();
    } catch (error) {
      // Fallback to mock rates for development
      this.exchangeRates = this.getMockExchangeRates();
      this.lastUpdate = new Date();
    }
  }
  
  private static getMockExchangeRates(): Record<string, Record<string, number>> {
    // Mock exchange rates for development
    return {
      USD: {
        USD: 1,
        EUR: 0.85,
        GBP: 0.73,
        CAD: 1.35,
        CNY: 7.1,
        JPY: 110,
        KRW: 1180,
        INR: 82,
        SGD: 1.35,
        AUD: 1.45,
        SAR: 3.75,
        AED: 3.67,
        ZAR: 18.5,
        NGN: 790,
        KES: 145,
        GHS: 12,
        BRL: 5.2,
        MXN: 18,
        CLP: 800,
        SEK: 10.5,
        NOK: 10.2,
        DKK: 6.8,
        CHF: 0.91,
        PLN: 4.3,
        CZK: 23.5,
      }
    };
  }
  
  static async convertCurrency(
    amount: number, 
    fromCurrency: SupportedCurrency, 
    toCurrency: SupportedCurrency
  ): Promise<number> {
    if (fromCurrency === toCurrency) return amount;
    
    const rates = await this.getExchangeRates();
    
    // Convert through USD if direct rate not available
    let convertedAmount = amount;
    
    if (fromCurrency !== 'USD') {
      const usdRate = rates.USD[fromCurrency];
      if (!usdRate) throw new Error(`Exchange rate not found for ${fromCurrency}`);
      convertedAmount = amount / usdRate;
    }
    
    if (toCurrency !== 'USD') {
      const targetRate = rates.USD[toCurrency];
      if (!targetRate) throw new Error(`Exchange rate not found for ${toCurrency}`);
      convertedAmount = convertedAmount * targetRate;
    }
    
    return convertedAmount;
  }
  
  static formatCurrency(
    amount: number, 
    currency: SupportedCurrency, 
    locale?: string
  ): string {
    const currencyInfo = SUPPORTED_CURRENCIES[currency];
    const currentLocale = locale || getCurrentLocale();
    
    return new Intl.NumberFormat(currentLocale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currencyInfo.decimals,
      maximumFractionDigits: currencyInfo.decimals,
    }).format(amount);
  }
  
  static getCurrencyForLocale(locale?: string): SupportedCurrency {
    const currentLocale = locale || getCurrentLocale();
    const localeInfo = getLocaleInfo(currentLocale as any);
    return (localeInfo?.currency as SupportedCurrency) || 'USD';
  }
  
  static getPaymentMethodsForCurrency(currency: SupportedCurrency): PaymentMethod[] {
    const currencyInfo = SUPPORTED_CURRENCIES[currency];
    return currencyInfo.paymentMethods as PaymentMethod[];
  }
  
  static calculateTax(amount: number, currency: SupportedCurrency, taxType: 'standard' | 'business' = 'standard'): number {
    const currencyInfo = SUPPORTED_CURRENCIES[currency];
    const taxRate = currencyInfo.taxRates[taxType];
    return amount * taxRate;
  }
  
  static getTotalWithTax(amount: number, currency: SupportedCurrency, taxType: 'standard' | 'business' = 'standard'): number {
    const tax = this.calculateTax(amount, currency, taxType);
    return amount + tax;
  }
}

// Utility functions
export const getCurrentCurrency = (): SupportedCurrency => {
  return CurrencyService.getCurrencyForLocale();
};

export const formatPrice = (amount: number, currency?: SupportedCurrency, locale?: string): string => {
  const targetCurrency = currency || getCurrentCurrency();
  return CurrencyService.formatCurrency(amount, targetCurrency, locale);
};

export const convertAndFormat = async (
  amount: number, 
  fromCurrency: SupportedCurrency, 
  toCurrency?: SupportedCurrency,
  locale?: string
): Promise<string> => {
  const targetCurrency = toCurrency || getCurrentCurrency();
  const convertedAmount = await CurrencyService.convertCurrency(amount, fromCurrency, targetCurrency);
  return formatPrice(convertedAmount, targetCurrency, locale);
};

export default CurrencyService;