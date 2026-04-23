// @ts-nocheck
// Global expansion infrastructure exports
export { LanguageSelector } from './components/LanguageSelector';
export { useLanguage, type Language, type SupportedLocale } from './lib/i18n';

// Currency system exports
export { 
  CurrencyService, 
  SUPPORTED_CURRENCIES, 
  PAYMENT_METHODS,
  formatPrice,
  getCurrentCurrency,
  convertAndFormat,
  type SupportedCurrency,
  type PaymentMethod 
} from './lib/currency';

export { CurrencySelector } from './components/ui/CurrencySelector';
export { CurrencyConverter } from './components/currency/CurrencyConverter';
export { PriceDisplay } from './components/pricing/PriceDisplay';
export { 
  PricingProvider, 
  usePricing, 
  useFormattedPrice, 
  usePriceWithTax 
} from './contexts/PricingContext';

// Regional compliance exports
export { 
  RegionalComplianceService,
  COMPLIANCE_FRAMEWORKS,
  type ComplianceRegion
} from './lib/compliance';

export { ComplianceDashboard } from './components/compliance/ComplianceDashboard';

// Unified global expansion hook
export { useGlobalExpansion } from './hooks/useGlobalExpansion';

// Global expansion provider
export { GlobalExpansionProvider } from './providers/GlobalExpansionProvider';