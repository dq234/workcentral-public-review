import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRightLeft, TrendingUp, RefreshCw } from 'lucide-react';
import { 
  SUPPORTED_CURRENCIES, 
  CurrencyService, 
  SupportedCurrency, 
  formatPrice 
} from '@/lib/currency';
import { useLanguage } from '@/lib/i18n';

interface CurrencyConverterProps {
  defaultFromCurrency?: SupportedCurrency;
  defaultToCurrency?: SupportedCurrency;
  defaultAmount?: number;
  className?: string;
  onConversion?: (result: { amount: number; from: SupportedCurrency; to: SupportedCurrency; converted: number; }) => void;
}

export function CurrencyConverter({
  defaultFromCurrency = 'USD',
  defaultToCurrency = 'EUR',
  defaultAmount = 100,
  className = '',
  onConversion
}: CurrencyConverterProps) {
  const { t } = useLanguage();
  const [amount, setAmount] = useState<string>(defaultAmount.toString());
  const [fromCurrency, setFromCurrency] = useState<SupportedCurrency>(defaultFromCurrency);
  const [toCurrency, setToCurrency] = useState<SupportedCurrency>(defaultToCurrency);
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Auto-convert on input changes with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (amount && !isNaN(Number(amount)) && Number(amount) > 0) {
        handleConversion();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [amount, fromCurrency, toCurrency]);

  const handleConversion = async () => {
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError(t('currency.converter.invalid_amount', 'Please enter a valid amount'));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const converted = await CurrencyService.convertCurrency(numAmount, fromCurrency, toCurrency);
      const rate = converted / numAmount;
      
      setConvertedAmount(converted);
      setExchangeRate(rate);

      if (onConversion) {
        onConversion({
          amount: numAmount,
          from: fromCurrency,
          to: toCurrency,
          converted
        });
      }
    } catch (err) {
      setError(t('currency.converter.conversion_error', 'Failed to convert currency'));
      console.error('Currency conversion error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const swapCurrencies = () => {
    const temp = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(temp);
  };

  const popularCurrencies = ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'INR', 'NGN', 'CAD', 'AUD'] as SupportedCurrency[];
  
  const renderCurrencyOptions = () => {
    return Object.entries(SUPPORTED_CURRENCIES).map(([code, info]) => (
      <SelectItem key={code} value={code}>
        <div className="flex items-center gap-2">
          <span className="text-base min-w-[1.5rem]">{info.symbol}</span>
          <span className="font-mono text-sm min-w-[3rem]">{code}</span>
          <span className="text-muted-foreground truncate">{info.name}</span>
        </div>
      </SelectItem>
    ));
  };

  return (
    <Card className={`w-full max-w-md ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5" />
          {t('currency.converter.title', 'Currency Converter')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Amount Input */}
        <div className="space-y-2">
          <Label htmlFor="amount">
            {t('currency.converter.amount', 'Amount')}
          </Label>
          <Input
            id="amount"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
          />
        </div>

        {/* From Currency */}
        <div className="space-y-2">
          <Label>{t('currency.converter.from', 'From')}</Label>
          <Select value={fromCurrency} onValueChange={(value) => setFromCurrency(value as SupportedCurrency)}>
            <SelectTrigger>
              <SelectValue>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{SUPPORTED_CURRENCIES[fromCurrency].symbol}</span>
                  <span>{fromCurrency}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {/* Popular currencies first */}
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                {t('currency.converter.popular', 'Popular')}
              </div>
              {popularCurrencies.map(code => {
                const info = SUPPORTED_CURRENCIES[code];
                return (
                  <SelectItem key={code} value={code}>
                    <div className="flex items-center gap-2">
                      <span className="text-base min-w-[1.5rem]">{info.symbol}</span>
                      <span className="font-mono text-sm min-w-[3rem]">{code}</span>
                      <span className="text-muted-foreground truncate">{info.name}</span>
                    </div>
                  </SelectItem>
                );
              })}
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                {t('currency.converter.all_currencies', 'All Currencies')}
              </div>
              {renderCurrencyOptions()}
            </SelectContent>
          </Select>
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={swapCurrencies}
            className="rounded-full w-10 h-10 p-0"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </Button>
        </div>

        {/* To Currency */}
        <div className="space-y-2">
          <Label>{t('currency.converter.to', 'To')}</Label>
          <Select value={toCurrency} onValueChange={(value) => setToCurrency(value as SupportedCurrency)}>
            <SelectTrigger>
              <SelectValue>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{SUPPORTED_CURRENCIES[toCurrency].symbol}</span>
                  <span>{toCurrency}</span>
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-60">
              {/* Popular currencies first */}
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                {t('currency.converter.popular', 'Popular')}
              </div>
              {popularCurrencies.map(code => {
                const info = SUPPORTED_CURRENCIES[code];
                return (
                  <SelectItem key={code} value={code}>
                    <div className="flex items-center gap-2">
                      <span className="text-base min-w-[1.5rem]">{info.symbol}</span>
                      <span className="font-mono text-sm min-w-[3rem]">{code}</span>
                      <span className="text-muted-foreground truncate">{info.name}</span>
                    </div>
                  </SelectItem>
                );
              })}
              <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground bg-muted/50">
                {t('currency.converter.all_currencies', 'All Currencies')}
              </div>
              {renderCurrencyOptions()}
            </SelectContent>
          </Select>
        </div>

        {/* Result */}
        <div className="p-4 bg-muted/30 rounded-lg space-y-2">
          {isLoading ? (
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span className="text-sm">{t('currency.converter.converting', 'Converting...')}</span>
            </div>
          ) : error ? (
            <div className="text-sm text-destructive">{error}</div>
          ) : convertedAmount !== null ? (
            <>
              <div className="text-2xl font-bold">
                {formatPrice(convertedAmount, toCurrency)}
              </div>
              {exchangeRate && (
                <div className="text-sm text-muted-foreground flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  <span>
                    1 {fromCurrency} = {formatPrice(exchangeRate, toCurrency)}
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="text-sm text-muted-foreground">
              {t('currency.converter.enter_amount', 'Enter amount to convert')}
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <Button 
          variant="outline" 
          onClick={handleConversion} 
          disabled={isLoading || !amount || isNaN(Number(amount))}
          className="w-full"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          {t('currency.converter.convert', 'Convert')}
        </Button>
      </CardContent>
    </Card>
  );
}

export default CurrencyConverter;