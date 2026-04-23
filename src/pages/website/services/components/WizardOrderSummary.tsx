
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Check } from 'lucide-react';
import { virtualOfficeAddOns, BILLING_MONTHS } from '@/components/virtual-office/constants';
import { BillingCycle, VirtualOfficePlan } from '@/components/virtual-office/types';

interface WizardOrderSummaryProps {
  selectedPlan: VirtualOfficePlan;
  billingCycle: BillingCycle;
  selectedAddOns: string[];
  total: number;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

const getBillingLabel = (cycle: BillingCycle): string => {
  switch (cycle) {
    case 'quarterly':
      return 'Quarterly';
    case 'biannual':
      return 'Bi-Annual';
    case 'yearly':
      return 'Yearly';
    default:
      return 'Monthly';
  }
};

const getPlanPrice = (plan: VirtualOfficePlan, cycle: BillingCycle): number => {
  switch (cycle) {
    case 'quarterly':
      return plan.quarterlyPrice;
    case 'biannual':
      return plan.biannualPrice;
    case 'yearly':
      return plan.yearlyPrice;
    default:
      return plan.monthlyPrice;
  }
};

const WizardOrderSummary: React.FC<WizardOrderSummaryProps> = ({
  selectedPlan,
  billingCycle,
  selectedAddOns,
  total
}) => {
  const planPrice = getPlanPrice(selectedPlan, billingCycle);
  const addOnItems = selectedAddOns.map(id => virtualOfficeAddOns.find(a => a.id === id)).filter(Boolean);
  
  const addOnsTotal = addOnItems.reduce((sum, addOn) => {
    return sum + ((addOn?.price || 0) * BILLING_MONTHS[billingCycle]);
  }, 0);

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle className="text-lg">Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="font-medium">{selectedPlan.name} Plan</p>
              <Badge variant="secondary" className="text-xs mt-1">
                {getBillingLabel(billingCycle)}
              </Badge>
            </div>
            <p className="font-semibold">{formatPrice(planPrice)}</p>
          </div>
          <ul className="space-y-1 mt-3">
            {selectedPlan.features.slice(0, 4).map((feature, index) => (
              <li key={index} className="flex items-center gap-2 text-xs text-muted-foreground">
                <Check className="h-3 w-3 text-primary shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
            {selectedPlan.features.length > 4 && (
              <li className="text-xs text-muted-foreground pl-5">
                +{selectedPlan.features.length - 4} more features
              </li>
            )}
          </ul>
        </div>

        {/* Add-ons */}
        {addOnItems.length > 0 && (
          <>
            <Separator />
            <div>
              <p className="font-medium mb-2">Add-ons</p>
              <div className="space-y-2">
                {addOnItems.map((addOn) => (
                  <div key={addOn!.id} className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">{addOn!.name}</span>
                    <span>{formatPrice(addOn!.price * BILLING_MONTHS[billingCycle])}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <Separator />

        {/* Subtotals */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Plan Subtotal</span>
            <span>{formatPrice(planPrice)}</span>
          </div>
          {addOnItems.length > 0 && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Add-ons Subtotal</span>
              <span>{formatPrice(addOnsTotal)}</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Total */}
        <div className="flex justify-between items-center">
          <div>
            <p className="font-bold text-lg">Total</p>
            <p className="text-xs text-muted-foreground">
              Billed {getBillingLabel(billingCycle).toLowerCase()}
            </p>
          </div>
          <p className="text-2xl font-bold text-primary">{formatPrice(total)}</p>
        </div>

        {/* Savings Note */}
        {billingCycle !== 'monthly' && (
          <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-3 text-center">
            <p className="text-sm text-green-700 dark:text-green-300">
              🎉 You're saving{' '}
              <strong>
                {billingCycle === 'quarterly' ? '5%' : '10%'}
              </strong>{' '}
              with {getBillingLabel(billingCycle).toLowerCase()} billing!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WizardOrderSummary;
