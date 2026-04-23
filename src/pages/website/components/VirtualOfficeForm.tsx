
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CheckIcon } from "lucide-react";
import { useCurrency } from '@/hooks/useCurrency';
import { virtualOfficePlans } from '../constants/setup/virtual-office';

interface VirtualOfficeFormProps {
  selectedPlan: string;
  onPlanChange: (plan: string) => void;
  billingCycle?: string;
  onBillingCycleChange?: (cycle: string) => void;
}

const VirtualOfficeForm: React.FC<VirtualOfficeFormProps> = ({
  selectedPlan = '',
  onPlanChange,
  billingCycle = 'monthly',
  onBillingCycleChange
}) => {
  const { formatPrice, isLoading, currencySymbol } = useCurrency();
  
  const handlePlanChange = (value: string) => {
    if (onPlanChange && typeof onPlanChange === 'function') {
      onPlanChange(value);
    } else {
      console.error("onPlanChange callback is undefined or not a function");
    }
  };

  const handleBillingCycleChange = (value: string) => {
    if (onBillingCycleChange && typeof onBillingCycleChange === 'function') {
      onBillingCycleChange(value);
    } else {
      console.error("onBillingCycleChange callback is undefined or not a function");
    }
  };

  // Get plans from the constants file
  const plans = virtualOfficePlans.map(plan => {
    const price = billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice;
    return {
      id: plan.id,
      title: `${plan.name} Plan`,
      price: isLoading ? `${currencySymbol}...` : formatPrice(price),
      features: plan.features
    };
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold mb-2">Select a Virtual Office Plan</h3>
        <p className="text-muted-foreground">
          Choose the plan that best meets your business needs
        </p>
      </div>

      {/* Billing cycle selector (if provided) */}
      {onBillingCycleChange && (
        <div className="mb-6">
          <div className="text-center mb-3">
            <h4 className="text-lg font-medium">Billing Cycle</h4>
          </div>
          <RadioGroup 
            value={billingCycle || 'monthly'} 
            onValueChange={handleBillingCycleChange}
            className="flex justify-center gap-4"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="monthly" id="monthly" />
              <Label htmlFor="monthly">Monthly</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="annually" id="annually" />
              <Label htmlFor="annually">Annually (10% discount)</Label>
            </div>
          </RadioGroup>
        </div>
      )}

      <RadioGroup 
        value={selectedPlan} 
        onValueChange={handlePlanChange}
        className="grid gap-4 md:grid-cols-3"
      >
        {plans.map((plan) => (
          <div key={plan.id}>
            <RadioGroupItem 
              value={plan.id} 
              id={plan.id} 
              className="peer sr-only" 
            />
            <Label 
              htmlFor={plan.id}
              className="block cursor-pointer"
            >
              <Card className={`h-full transition-all ${selectedPlan === plan.id ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground/20'}`}>
                <CardContent className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-lg">{plan.title}</h3>
                      <p className="text-2xl font-bold">{plan.price}<span className="text-sm font-normal text-muted-foreground">/{billingCycle === 'monthly' ? 'month' : 'year'}</span></p>
                    </div>
                    {selectedPlan === plan.id && (
                      <div className="h-6 w-6 rounded-full bg-primary flex items-center justify-center">
                        <CheckIcon className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  
                  <ul className="space-y-2 pt-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                          <CheckIcon className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  );
};

export default VirtualOfficeForm;
