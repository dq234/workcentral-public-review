
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { DollarSign, TrendingDown } from 'lucide-react';
import { PricingResult } from '@/types/booking';

interface PricingDisplayProps {
  pricing: PricingResult;
  className?: string;
}

export const PricingDisplay: React.FC<PricingDisplayProps> = ({
  pricing,
  className = ''
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: pricing.currency
    }).format(amount);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center">
            <DollarSign className="w-5 h-5 mr-2" />
            Pricing
          </span>
          {pricing.discount > 0 && (
            <Badge variant="secondary" className="text-green-600">
              <TrendingDown className="w-3 h-3 mr-1" />
              {pricing.discountType}
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Breakdown */}
        <div className="space-y-2">
          {pricing.breakdown.map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {item.quantity}x {item.duration} @ {formatCurrency(item.rate)}
              </span>
              <span>{formatCurrency(item.subtotal)}</span>
            </div>
          ))}
        </div>

        {/* Pricing Summary */}
        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal:</span>
            <span>{formatCurrency(pricing.basePrice)}</span>
          </div>
          
          {pricing.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount:</span>
              <span>-{formatCurrency(pricing.discount)}</span>
            </div>
          )}
          
          <div className="flex justify-between text-lg font-semibold">
            <span>Total:</span>
            <span className="text-primary">{formatCurrency(pricing.discountedPrice)}</span>
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          * VAT may apply at checkout
        </div>
      </CardContent>
    </Card>
  );
};
