// @ts-nocheck
// Enterprise API Marketplace exports
export { 
  APIMarketplaceService,
  API_CATEGORIES,
  API_PRICING_MODELS,
  type APIEndpoint,
  type DeveloperApp,
  type APIUsageMetrics,
  type MarketplaceStats
} from './lib/api-marketplace';

export { DeveloperPortal } from './components/api-marketplace/DeveloperPortal';
export { APIAnalytics } from './components/api-marketplace/APIAnalytics';

// Community platform exports
export { 
  CommunityService,
  type CommunityMember,
  type BusinessEvent,
  type CollaborationProject,
  type BusinessOpportunity,
  type CommunityForum,
  type ForumPost
} from './lib/community';

export { CommunityDashboard } from './components/community/CommunityDashboard';
export { NetworkingHub } from './components/community/NetworkingHub';
export { EventsSystem } from './components/community/EventsSystem';

// Global expansion exports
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

export { 
  RegionalComplianceService,
  COMPLIANCE_FRAMEWORKS,
  type ComplianceRegion
} from './lib/compliance';

export { useLanguage, type Language, type SupportedLocale } from './lib/i18n';
export { LanguageSelector } from './components/LanguageSelector';
export { CurrencySelector } from './components/ui/CurrencySelector';
export { CurrencyConverter } from './components/currency/CurrencyConverter';
export { PriceDisplay } from './components/pricing/PriceDisplay';
export { ComplianceDashboard } from './components/compliance/ComplianceDashboard';

export { 
  PricingProvider, 
  usePricing, 
  useFormattedPrice, 
  usePriceWithTax 
} from './contexts/PricingContext';

export { useGlobalExpansion } from './hooks/useGlobalExpansion';
export { GlobalExpansionProvider } from './providers/GlobalExpansionProvider';