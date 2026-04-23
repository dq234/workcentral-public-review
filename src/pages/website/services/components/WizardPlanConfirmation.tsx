
import React from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Star } from 'lucide-react';
import { virtualOfficePlans } from '@/components/virtual-office/constants';
import { BillingCycle } from '@/components/virtual-office/types';

interface WizardPlanConfirmationProps {
  selectedPlan: string;
  billingCycle: BillingCycle;
  onPlanChange: (plan: string) => void;
  onBillingChange: (billing: BillingCycle) => void;
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
};

const WizardPlanConfirmation: React.FC<WizardPlanConfirmationProps> = ({
  selectedPlan,
  billingCycle,
  onPlanChange,
  onBillingChange
}) => {
  const getBillingPrice = (plan: typeof virtualOfficePlans[0]) => {
    switch (billingCycle) {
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

  const getBillingLabel = () => {
    switch (billingCycle) {
      case 'quarterly':
        return 'quarter';
      case 'biannual':
        return '6 months';
      case 'yearly':
        return 'year';
      default:
        return 'month';
    }
  };

  return (
    <div className="space-y-6">
      {/* Billing Cycle Selection */}
      <div>
        <h3 className="text-lg font-medium mb-4">Select Billing Cycle</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { id: 'monthly', label: 'Monthly', discount: null },
            { id: 'quarterly', label: 'Quarterly', discount: '5% off' },
            { id: 'biannual', label: 'Bi-Annual', discount: '10% off' },
            { id: 'yearly', label: 'Yearly', discount: '15% off' }
          ].map((option) => (
            <button
              key={option.id}
              onClick={() => onBillingChange(option.id as BillingCycle)}
              className={`p-4 rounded-lg border-2 transition-all text-center ${
                billingCycle === option.id
                  ? 'border-primary bg-primary/5'
                  : 'border-border hover:border-primary/50'
              }`}
            >
              <p className="font-medium">{option.label}</p>
              {option.discount && (
                <Badge variant="secondary" className="mt-1 text-xs">
                  {option.discount}
                </Badge>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Plan Selection */}
      <div>
        <h3 className="text-lg font-medium mb-4">Select Your Plan</h3>
        <RadioGroup
          value={selectedPlan}
          onValueChange={onPlanChange}
          className="space-y-4"
        >
          {virtualOfficePlans.map((plan) => (
            <Card
              key={plan.id}
              className={`relative p-4 cursor-pointer transition-all ${
                selectedPlan === plan.id
                  ? 'border-primary ring-2 ring-primary/20'
                  : 'hover:border-primary/50'
              }`}
              onClick={() => onPlanChange(plan.id)}
            >
              {plan.popular && (
                <Badge className="absolute -top-2 right-4 bg-primary">
                  <Star className="h-3 w-3 mr-1" />
                  Most Popular
                </Badge>
              )}
              
              <div className="flex items-start gap-4">
                <RadioGroupItem value={plan.id} id={plan.id} className="mt-1" />
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <Label htmlFor={plan.id} className="text-lg font-semibold cursor-pointer">
                      {plan.name}
                    </Label>
                    <div className="text-right">
                      <p className="text-xl font-bold text-primary">
                        {formatPrice(getBillingPrice(plan))}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        per {getBillingLabel()}
                      </p>
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">{plan.description}</p>
                  
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {plan.features.slice(0, 6).map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-primary shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  {plan.features.length > 6 && (
                    <p className="text-sm text-muted-foreground mt-2">
                      +{plan.features.length - 6} more features
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </RadioGroup>
      </div>
    </div>
  );
};

export default WizardPlanConfirmation;
