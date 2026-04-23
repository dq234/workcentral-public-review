import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SupportedCurrency, CurrencyService, getCurrentCurrency } from '@/lib/currency';
import { useLanguage } from '@/lib/i18n';

interface PricingContextType {
  currency: SupportedCurrency;
  setCurrency: (currency: SupportedCurrency) => void;
  convertPrice: (amount: number, fromCurrency: SupportedCurrency) => Promise<number>;
  formatPrice: (amount: number, sourceCurrency?: SupportedCurrency) => Promise<string>;
  exchangeRates: Record<string, number>;
  isLoading: boolean;
  refreshRates: () => Promise<void>;
}

const PricingContext = createContext<PricingContextType | undefined>(undefined);

interface PricingProviderProps {
  children: ReactNode;
  defaultCurrency?: SupportedCurrency;
}

export function PricingProvider({ children, defaultCurrency }: PricingProviderProps) {
  const { currentLocale } = useLanguage();
  const [currency, setCurrencyState] = useState<SupportedCurrency>(
    defaultCurrency || getCurrentCurrency()
  );
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Auto-detect currency based on locale changes
  useEffect(() => {
    if (!defaultCurrency) {
      const localeBasedCurrency = CurrencyService.getCurrencyForLocale(currentLocale);
      setCurrencyState(localeBasedCurrency);
    }
  }, [currentLocale, defaultCurrency]);

  // Load exchange rates on mount and currency changes
  useEffect(() => {
    refreshRates();
  }, [currency]);

  const refreshRates = async () => {
    setIsLoading(true);
    try {
      const rates = await CurrencyService.getExchangeRates();
      setExchangeRates(rates.USD || {});
    } catch (error) {
      console.error('Failed to refresh exchange rates:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setCurrency = (newCurrency: SupportedCurrency) => {
    setCurrencyState(newCurrency);
    // Persist currency preference
    localStorage.setItem('workcentral_currency', newCurrency);
  };

  const convertPrice = async (amount: number, fromCurrency: SupportedCurrency): Promise<number> => {
    return await CurrencyService.convertCurrency(amount, fromCurrency, currency);
  };

  const formatPrice = async (amount: number, sourceCurrency: SupportedCurrency = currency): Promise<string> => {
    const convertedAmount = await convertPrice(amount, sourceCurrency);
    return CurrencyService.formatCurrency(convertedAmount, currency, currentLocale);
  };

  const contextValue: PricingContextType = {
    currency,
    setCurrency,
    convertPrice,
    formatPrice,
    exchangeRates,
    isLoading,
    refreshRates,
  };

  return (
    <PricingContext.Provider value={contextValue}>
      {children}
    </PricingContext.Provider>
  );
}

export function usePricing(): PricingContextType {
  const context = useContext(PricingContext);
  if (!context) {
    throw new Error('usePricing must be used within a PricingProvider');
  }
  return context;
}

// Hook for formatted pricing with automatic conversion
export function useFormattedPrice(amount: number, sourceCurrency: SupportedCurrency = 'USD') {
  const { formatPrice } = usePricing();
  const [formattedPrice, setFormattedPrice] = useState<string>('');
  const [isConverting, setIsConverting] = useState(false);

  useEffect(() => {
    let mounted = true;
    
    const convertAndFormat = async () => {
      setIsConverting(true);
      try {
        const formatted = await formatPrice(amount, sourceCurrency);
        if (mounted) {
          setFormattedPrice(formatted);
        }
      } catch (error) {
        console.error('Failed to format price:', error);
        if (mounted) {
          setFormattedPrice(`${amount} ${sourceCurrency}`);
        }
      } finally {
        if (mounted) {
          setIsConverting(false);
        }
      }
    };

    convertAndFormat();

    return () => {
      mounted = false;
    };
  }, [amount, sourceCurrency, formatPrice]);

  return { formattedPrice, isConverting };
}

// Hook for price with tax calculation
export function usePriceWithTax(
  baseAmount: number, 
  sourceCurrency: SupportedCurrency = 'USD',
  taxType: 'standard' | 'business' = 'standard'
) {
  const { currency, convertPrice } = usePricing();
  const [priceBreakdown, setPriceBreakdown] = useState({
    basePrice: 0,
    taxAmount: 0,
    totalPrice: 0,
    formattedBase: '',
    formattedTax: '',
    formattedTotal: '',
  });
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    let mounted = true;

    const calculatePricing = async () => {
      setIsCalculating(true);
      try {
        // Convert base price to user's currency
        const convertedBase = await convertPrice(baseAmount, sourceCurrency);
        
        // Calculate tax in user's currency
        const taxAmount = CurrencyService.calculateTax(convertedBase, currency, taxType);
        const totalAmount = convertedBase + taxAmount;

        if (mounted) {
          setPriceBreakdown({
            basePrice: convertedBase,
            taxAmount,
            totalPrice: totalAmount,
            formattedBase: CurrencyService.formatCurrency(convertedBase, currency),
            formattedTax: CurrencyService.formatCurrency(taxAmount, currency),
            formattedTotal: CurrencyService.formatCurrency(totalAmount, currency),
          });
        }
      } catch (error) {
        console.error('Failed to calculate pricing:', error);
      } finally {
        if (mounted) {
          setIsCalculating(false);
        }
      }
    };

    calculatePricing();

    return () => {
      mounted = false;
    };
  }, [baseAmount, sourceCurrency, taxType, currency, convertPrice]);

  return { ...priceBreakdown, isCalculating };
}

export default PricingProvider;