// Currency utilities for formatting and conversion

import { supabase } from '@/integrations/supabase/client';

export interface Currency {
  id: string;
  code: string;
  name: string;
  symbol: string;
  decimal_places: number;
  is_active: boolean;
}

export interface ExchangeRate {
  id: string;
  from_currency: string;
  to_currency: string;
  rate: number;
  rate_date: string;
  source: string;
}

// Cache for currencies and exchange rates
let currenciesCache: Currency[] | null = null;
let exchangeRatesCache: Map<string, number> = new Map();

export function formatCurrency(
  amount: number,
  currencyCode: string = 'USD',
  locale: string = 'en-US'
): string {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
    }).format(amount);
  } catch (error) {
    // Fallback for unsupported currencies
    const currency = currenciesCache?.find(c => c.code === currencyCode);
    const symbol = currency?.symbol || currencyCode;
    return `${symbol}${amount.toFixed(currency?.decimal_places || 2)}`;
  }
}

export const formatCurrencyWithSymbol = (
  amount: number,
  currency: Currency
): string => {
  const decimals = currency.decimal_places;
  return `${currency.symbol}${amount.toFixed(decimals)}`;
};

export const getCurrencies = async (): Promise<Currency[]> => {
  if (currenciesCache) {
    return currenciesCache;
  }

  const { data, error } = await supabase
    .from('currencies')
    .select('*')
    .eq('is_active', true)
    .order('code');

  if (error) {
    console.error('Error fetching currencies:', error);
    return [];
  }

  currenciesCache = data || [];
  return currenciesCache;
};

export const getExchangeRate = async (
  fromCurrency: string,
  toCurrency: string,
  date?: string
): Promise<number> => {
  if (fromCurrency === toCurrency) {
    return 1.0;
  }

  const cacheKey = `${fromCurrency}-${toCurrency}-${date || 'latest'}`;
  if (exchangeRatesCache.has(cacheKey)) {
    return exchangeRatesCache.get(cacheKey)!;
  }

  // Query the exchange_rates table directly
  const { data, error } = await supabase
    .from('exchange_rates')
    .select('rate')
    .eq('from_currency', fromCurrency)
    .eq('to_currency', toCurrency)
    .eq('rate_date', date || new Date().toISOString().split('T')[0])
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (error || !data) {
    // Try to find reverse rate and calculate
    const { data: reverseData, error: reverseError } = await supabase
      .from('exchange_rates')
      .select('rate')
      .eq('from_currency', toCurrency)
      .eq('to_currency', fromCurrency)
      .eq('rate_date', date || new Date().toISOString().split('T')[0])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (reverseError || !reverseData) {
      console.error('Error fetching exchange rate:', error);
      return 1.0;
    }

    const rate = 1 / parseFloat(reverseData.rate.toString());
    exchangeRatesCache.set(cacheKey, rate);
    return rate;
  }

  const rate = parseFloat(data.rate.toString()) || 1.0;
  exchangeRatesCache.set(cacheKey, rate);
  return rate;
};

export const convertCurrency = async (
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  date?: string
): Promise<number> => {
  const rate = await getExchangeRate(fromCurrency, toCurrency, date);
  return amount * rate;
};

export const updateExchangeRates = async (rates: Array<{
  from_currency: string;
  to_currency: string;
  rate: number;
  source?: string;
}>): Promise<void> => {
  const { error } = await supabase
    .from('exchange_rates')
    .upsert(
      rates.map(rate => ({
        ...rate,
        rate_date: new Date().toISOString().split('T')[0],
        source: rate.source || 'manual',
      })),
      {
        onConflict: 'from_currency,to_currency,rate_date',
      }
    );

  if (error) {
    console.error('Error updating exchange rates:', error);
    throw error;
  }

  // Clear cache
  exchangeRatesCache.clear();
};

export const getPopularCurrencies = (): string[] => {
  return ['USD', 'EUR', 'GBP', 'NGN', 'JPY', 'CAD', 'AUD'];
};

export const getCurrencyByCode = async (code: string): Promise<Currency | null> => {
  const currencies = await getCurrencies();
  return currencies.find(c => c.code === code) || null;
};

// Clear cache functions
export const clearCurrencyCache = (): void => {
  currenciesCache = null;
  exchangeRatesCache.clear();
};