import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, CreditCard, Shield, Globe } from 'lucide-react';
import { usePriceWithTax, usePricing } from '@/contexts/PricingContext';
import { useLanguage } from '@/lib/i18n';
import { SupportedCurrency, SUPPORTED_CURRENCIES, PAYMENT_METHODS } from '@/lib/currency';

interface PriceDisplayProps {
  basePrice: number;
  sourceCurrency?: SupportedCurrency;
  title: string;
  description?: string;
  features?: string[];
  taxType?: 'standard' | 'business';
  onPurchase?: () => void;
  className?: string;
  showPaymentMethods?: boolean;
  popular?: boolean;
}

export function PriceDisplay({
  basePrice,
  sourceCurrency = 'USD',
  title,
  description,
  features = [],
  taxType = 'standard',
  onPurchase,
  className = '',
  showPaymentMethods = false,
  popular = false
}: PriceDisplayProps) {
  const { t } = useLanguage();
  const { currency } = usePricing();
  const {
    formattedBase,
    formattedTax,
    formattedTotal,
    taxAmount,
    isCalculating
  } = usePriceWithTax(basePrice, sourceCurrency, taxType);

  const currencyInfo = SUPPORTED_CURRENCIES[currency];
  const paymentMethods = currencyInfo.paymentMethods.slice(0, 4); // Show top 4 methods

  return (
    <Card className={`relative ${popular ? 'border-primary shadow-lg' : ''} ${className}`}>
      {popular && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-primary text-primary-foreground px-3 py-1">
            {t('pricing.popular', 'Most Popular')}
          </Badge>
        </div>
      )}
      
      <CardHeader className="text-center pb-4">
        <CardTitle className="text-xl">{title}</CardTitle>
        {description && (
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        )}
        
        <div className="space-y-2 mt-4">
          {isCalculating ? (
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-32 mx-auto"></div>
            </div>
          ) : (
            <>
              <div className="text-3xl font-bold">{formattedTotal}</div>
              {taxAmount > 0 && (
                <div className="text-sm text-muted-foreground space-y-1">
                  <div className="flex justify-between items-center max-w-xs mx-auto">
                    <span>{t('pricing.base_price', 'Base Price')}</span>
                    <span>{formattedBase}</span>
                  </div>
                  <div className="flex justify-between items-center max-w-xs mx-auto">
                    <span>
                      {t('pricing.tax', 'Tax')} ({(currencyInfo.taxRates[taxType] * 100).toFixed(1)}%)
                    </span>
                    <span>{formattedTax}</span>
                  </div>
                </div>
              )}
            </>
          )}
          
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Globe className="w-3 h-3" />
            <span>{t('pricing.currency_note', 'Prices shown in')} {currency}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Features */}
        {features.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">{t('pricing.features', 'Features')}</h4>
            <ul className="space-y-1">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0"></div>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Payment Methods */}
        {showPaymentMethods && (
          <>
            <Separator />
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <CreditCard className="w-4 h-4" />
                <span>{t('pricing.payment_methods', 'Payment Methods')}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {paymentMethods.map(method => {
                  const methodInfo = PAYMENT_METHODS[method];
                  return (
                    <div key={method} className="flex items-center gap-2 text-xs p-2 bg-muted/30 rounded">
                      <CreditCard className="w-3 h-3" />
                      <span>{methodInfo.name}</span>
                    </div>
                  );
                })}
              </div>
              {paymentMethods.length < currencyInfo.paymentMethods.length && (
                <p className="text-xs text-muted-foreground">
                  {t('pricing.more_methods', 'And {{count}} more methods', {
                    count: currencyInfo.paymentMethods.length - paymentMethods.length
                  })}
                </p>
              )}
            </div>
          </>
        )}

        {/* Security & Trust */}
        <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Shield className="w-3 h-3" />
            <span>{t('pricing.secure', 'Secure')}</span>
          </div>
          <div className="flex items-center gap-1">
            <CreditCard className="w-3 h-3" />
            <span>{t('pricing.encrypted', 'Encrypted')}</span>
          </div>
        </div>

        {/* Purchase Button */}
        {onPurchase && (
          <Button 
            onClick={onPurchase} 
            className="w-full" 
            size="lg"
            disabled={isCalculating}
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {isCalculating 
              ? t('pricing.calculating', 'Calculating...') 
              : t('pricing.get_started', 'Get Started')
            }
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default PriceDisplay;