import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Building2, Calendar, MapPin } from 'lucide-react';
import { format } from 'date-fns';

interface CheckoutOrderSummaryProps {
  selectedSuite: any | null;
  termMonths: number;
  startDate: Date;
  selectedAddons: string[];
  totals: { deposit: number; rent: number; addons: number; total: number };
}

const CheckoutOrderSummary: React.FC<CheckoutOrderSummaryProps> = ({
  selectedSuite,
  termMonths,
  startDate,
  selectedAddons,
  totals
}) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <Card className="sticky top-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {selectedSuite ? (
          <>
            {/* Suite Info */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="h-4 w-4 text-primary" />
                <span className="font-medium">Suite {selectedSuite.suite_number}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{selectedSuite.location_name}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar className="h-4 w-4" />
                <span>{termMonths} months starting {format(startDate, 'MMM d, yyyy')}</span>
              </div>
            </div>

            <Separator />

            {/* Price Breakdown */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly Rent</span>
                <span>{formatPrice(selectedSuite.price_monthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Term ({termMonths} months)</span>
                <span>{formatPrice(totals.rent)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Security Deposit</span>
                <span>{formatPrice(totals.deposit)}</span>
              </div>
              {totals.addons > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Add-ons ({selectedAddons.length})
                  </span>
                  <span>{formatPrice(totals.addons)}</span>
                </div>
              )}
            </div>

            <Separator />

            {/* Total */}
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total Due</span>
              <span className="text-xl font-bold text-primary">
                {formatPrice(totals.total)}
              </span>
            </div>

            <Badge variant="secondary" className="w-full justify-center py-1">
              Includes deposit + first term rent
            </Badge>
          </>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Building2 className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Select a suite to see pricing</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CheckoutOrderSummary;
