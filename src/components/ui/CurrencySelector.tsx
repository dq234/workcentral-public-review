import React, { useState, useEffect } from 'react';
import { Globe, DollarSign, CreditCard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  SUPPORTED_CURRENCIES, 
  PAYMENT_METHODS, 
  CurrencyService, 
  SupportedCurrency,
  formatPrice,
  getCurrentCurrency 
} from '@/lib/currency';
import { useLanguage } from '@/lib/i18n';

interface CurrencySelectorProps {
  selectedCurrency?: SupportedCurrency;
  onCurrencyChange: (currency: SupportedCurrency) => void;
  showPaymentMethods?: boolean;
  showExchangeRates?: boolean;
  className?: string;
}

export function CurrencySelector({ 
  selectedCurrency, 
  onCurrencyChange, 
  showPaymentMethods = false,
  showExchangeRates = false,
  className = '' 
}: CurrencySelectorProps) {
  const { t, currentLocale } = useLanguage();
  const [currency, setCurrency] = useState<SupportedCurrency>(selectedCurrency || getCurrentCurrency());
  const [exchangeRates, setExchangeRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedCurrency && selectedCurrency !== currency) {
      setCurrency(selectedCurrency);
    }
  }, [selectedCurrency, currency]);

  useEffect(() => {
    if (showExchangeRates) {
      loadExchangeRates();
    }
  }, [showExchangeRates, currency]);

  const loadExchangeRates = async () => {
    setLoading(true);
    try {
      const rates = await CurrencyService.getExchangeRates();
      setExchangeRates(rates.USD || {});
    } catch (error) {
      console.error('Failed to load exchange rates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCurrencyChange = (newCurrency: SupportedCurrency) => {
    setCurrency(newCurrency);
    onCurrencyChange(newCurrency);
  };

  const currencyInfo = SUPPORTED_CURRENCIES[currency];
  const paymentMethods = currencyInfo.paymentMethods;

  return (
    <Card className={`w-full max-w-2xl ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Globe className="w-5 h-5" />
          {t('currency.selector.title', 'Currency & Payment Settings')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Currency Selection */}
        <div className="space-y-3">
          <label className="text-sm font-medium">
            {t('currency.selector.currency_label', 'Select Currency')}
          </label>
          <Select value={currency} onValueChange={handleCurrencyChange}>
            <SelectTrigger>
              <SelectValue>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{currencyInfo.symbol}</span>
                  <span>{currency}</span>
                  <span className="text-muted-foreground">- {currencyInfo.name}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-80">
              {Object.entries(SUPPORTED_CURRENCIES).map(([code, info]) => (
                <SelectItem key={code} value={code}>
                  <div className="flex items-center gap-2 w-full">
                    <span className="text-lg min-w-[2rem]">{info.symbol}</span>
                    <span className="font-mono text-sm min-w-[3rem]">{code}</span>
                    <span className="text-muted-foreground truncate">{info.name}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Currency Info */}
        <div className="p-3 bg-muted/30 rounded-lg space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {t('currency.selector.tax_rate', 'Standard Tax Rate')}
            </span>
            <span className="text-sm font-medium">
              {(currencyInfo.taxRates.standard * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Exchange Rates */}
        {showExchangeRates && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {t('currency.selector.exchange_rates', 'Exchange Rates')}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={loadExchangeRates}
                disabled={loading}
              >
                {loading ? t('common.loading', 'Loading...') : t('common.refresh', 'Refresh')}
              </Button>
            </div>
            
            {Object.keys(exchangeRates).length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm">
                {['EUR', 'GBP', 'JPY', 'CNY', 'INR', 'NGN'].map(code => {
                  const rate = exchangeRates[code];
                  if (!rate) return null;
                  
                  return (
                    <div key={code} className="flex justify-between p-2 bg-muted/20 rounded">
                      <span className="font-mono">{code}</span>
                      <span>{rate.toFixed(currency === 'JPY' || code === 'JPY' ? 0 : 4)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Payment Methods */}
        {showPaymentMethods && (
          <>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4" />
                <span className="text-sm font-medium">
                  {t('currency.selector.payment_methods', 'Available Payment Methods')}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {paymentMethods.map(method => {
                  const methodInfo = PAYMENT_METHODS[method];
                  return (
                    <div 
                      key={method} 
                      className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/20 transition-colors"
                    >
                      <div className="w-8 h-8 bg-muted/50 rounded flex items-center justify-center">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{methodInfo.name}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* Sample Pricing */}
        <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
          <div className="text-sm font-medium mb-2">
            {t('currency.selector.sample_pricing', 'Sample Pricing')}
          </div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>{t('services.workspace.hot_desk', 'Hot Desk (Daily)')}</span>
              <span className="font-medium">{formatPrice(25, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('services.workspace.private_office', 'Private Office (Monthly)')}</span>
              <span className="font-medium">{formatPrice(500, currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>{t('services.business_setup.basic', 'Business Setup (Basic)')}</span>
              <span className="font-medium">{formatPrice(1500, currency)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default CurrencySelector;