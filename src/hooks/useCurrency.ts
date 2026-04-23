
import { useState, useEffect } from 'react';
import { formatCurrency, getCurrencies, getCurrencyByCode, type Currency } from '../utils/currency';

/**
 * Custom hook for currency management and formatting
 * 
 * This hook provides utilities for managing currencies and formatting prices
 * Maintains backward compatibility with legacy components
 * 
 * @returns {Object} Currency utilities and state
 */
export const useCurrency = () => {
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [baseCurrency, setBaseCurrency] = useState<string>('NGN');
  const [isLoading, setIsLoading] = useState(true);
  const [currentCurrency, setCurrentCurrency] = useState<Currency | null>(null);

  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        setIsLoading(true);
        const currencyData = await getCurrencies();
        setCurrencies(currencyData);
        
        // Set current currency based on base currency
        const currency = await getCurrencyByCode(baseCurrency);
        setCurrentCurrency(currency);
      } catch (error) {
        console.error('Error loading currencies:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCurrencies();
  }, [baseCurrency]);

  /**
   * Format a price with currency symbol
   * 
   * @param {number} amount - Amount to format
   * @param {string|number} currencyCodeOrMinDigits - Currency code (new format) or minimumFractionDigits (legacy format)
   * @param {number} maximumFractionDigits - Legacy parameter for backward compatibility
   * @returns {string} Formatted price string
   */
  const formatPrice = (
    amount: number, 
    currencyCodeOrMinDigits: string | number = baseCurrency, 
    maximumFractionDigits?: number
  ): string => {
    // Handle legacy 3-parameter call format: formatPrice(amount, minDigits, maxDigits)
    if (typeof currencyCodeOrMinDigits === 'number') {
      // Old format: formatPrice(amount, minDigits, maxDigits)
      return formatCurrency(amount, baseCurrency);
    }
    // New format: formatPrice(amount, currencyCode)
    return formatCurrency(amount, currencyCodeOrMinDigits);
  };

  return {
    currencies,
    baseCurrency,
    setBaseCurrency,
    isLoading,
    formatPrice,
    // Legacy compatibility properties
    currencyCode: baseCurrency,
    currencySymbol: currentCurrency?.symbol || '₦',
    locale: 'en-US',
    exchangeRate: 1, // Simplified for legacy compatibility
    countryCode: 'US', // Default for legacy compatibility
  };
};
