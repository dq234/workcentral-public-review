// @ts-nocheck
import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/i18n';
import { usePricing } from '@/contexts/PricingContext';
import { RegionalComplianceService, ComplianceRegion } from '@/lib/compliance';
import { SupportedCurrency, CurrencyService } from '@/lib/currency';

/**
 * Unified hook for global expansion features
 * Combines internationalization, currency, and compliance management
 */
export function useGlobalExpansion() {
  const { currentLocale, changeLanguage, t } = useLanguage();
  const { currency, setCurrency, exchangeRates, isLoading: isCurrencyLoading } = usePricing();
  
  const [complianceRegion, setComplianceRegion] = useState<ComplianceRegion>('US');
  const [isInitialized, setIsInitialized] = useState(false);

  // Auto-detect region based on locale
  useEffect(() => {
    const compliance = RegionalComplianceService.getComplianceForLocale(currentLocale);
    
    // Map compliance frameworks back to regions
    const regionMap: Record<string, ComplianceRegion> = {
      'United States': 'US',
      'European Union': 'EU', 
      'United Kingdom': 'UK',
      'Singapore': 'APAC_SG',
      'China': 'APAC_CN',
      'United Arab Emirates': 'MEA_AE'
    };
    
    const detectedRegion = regionMap[compliance.region] || 'US';
    setComplianceRegion(detectedRegion);
    setIsInitialized(true);
  }, [currentLocale]);

  // Auto-detect currency based on locale
  useEffect(() => {
    if (isInitialized) {
      const localeCurrency = CurrencyService.getCurrencyForLocale(currentLocale);
      if (localeCurrency !== currency) {
        setCurrency(localeCurrency);
      }
    }
  }, [currentLocale, isInitialized, currency, setCurrency]);

  const changeRegion = (newRegion: ComplianceRegion) => {
    setComplianceRegion(newRegion);
    
    // Auto-adjust currency based on region
    const regionToCurrency: Record<ComplianceRegion, SupportedCurrency> = {
      US: 'USD',
      EU: 'EUR',
      UK: 'GBP', 
      APAC_SG: 'SGD',
      APAC_CN: 'CNY',
      MEA_AE: 'AED'
    };
    
    const suggestedCurrency = regionToCurrency[newRegion];
    if (suggestedCurrency) {
      setCurrency(suggestedCurrency);
    }
  };

  const getMarketInfo = () => {
    const compliance = RegionalComplianceService.getComplianceForRegion(complianceRegion);
    const businessSetup = RegionalComplianceService.getBusinessRegistrationRequirements(complianceRegion);
    const taxation = RegionalComplianceService.getTaxationInfo(complianceRegion);
    
    return {
      region: compliance.region,
      businessSetup,
      taxation,
      frameworks: compliance.frameworks,
      marketReadiness: {
        legal: compliance.frameworks.length > 0,
        financial: Object.keys(taxation).length > 3,
        operational: businessSetup.timeframe !== 'Unknown'
      }
    };
  };

  const getLocalizationStatus = () => {
    const hasTranslations = currentLocale !== 'en-US'; // Simplified check
    const hasCurrency = currency !== 'USD';
    const hasCompliance = complianceRegion !== 'US';
    
    return {
      locale: currentLocale,
      currency,
      region: complianceRegion,
      completeness: {
        language: hasTranslations,
        pricing: hasCurrency,
        legal: hasCompliance,
        overall: (Number(hasTranslations) + Number(hasCurrency) + Number(hasCompliance)) / 3
      }
    };
  };

  const getSupportedMarkets = () => {
    return Object.keys(RegionalComplianceService.getComplianceForRegion('US')).length > 0 
      ? ['US', 'EU', 'UK', 'APAC_SG', 'APAC_CN', 'MEA_AE'] as ComplianceRegion[]
      : [];
  };

  const formatLocalizedPrice = async (amount: number, sourceCurrency: SupportedCurrency = 'USD') => {
    try {
      const converted = await CurrencyService.convertCurrency(amount, sourceCurrency, currency);
      return CurrencyService.formatCurrency(converted, currency, currentLocale);
    } catch (error) {
      console.error('Price formatting error:', error);
      return `${amount} ${sourceCurrency}`;
    }
  };

  const getPaymentMethodsForRegion = () => {
    return CurrencyService.getPaymentMethodsForCurrency(currency);
  };

  const calculateLocalizedTax = (amount: number, taxType: 'standard' | 'business' = 'standard') => {
    return CurrencyService.calculateTax(amount, currency, taxType);
  };

  return {
    // Core state
    locale: currentLocale,
    currency,
    region: complianceRegion,
    isLoading: isCurrencyLoading || !isInitialized,
    
    // Actions
    changeLanguage,
    changeCurrency: setCurrency,
    changeRegion,
    
    // Data
    exchangeRates,
    marketInfo: getMarketInfo(),
    localizationStatus: getLocalizationStatus(),
    supportedMarkets: getSupportedMarkets(),
    paymentMethods: getPaymentMethodsForRegion(),
    
    // Utilities
    t,
    formatPrice: formatLocalizedPrice,
    calculateTax: calculateLocalizedTax,
    
    // Compliance shortcuts
    getComplianceFrameworks: () => RegionalComplianceService.getRequiredFrameworks(complianceRegion),
    getBusinessRequirements: () => RegionalComplianceService.getBusinessRegistrationRequirements(complianceRegion),
    getTaxInfo: () => RegionalComplianceService.getTaxationInfo(complianceRegion),
    getEmploymentLaw: () => RegionalComplianceService.getEmploymentLawInfo(complianceRegion),
  };
}

export default useGlobalExpansion;