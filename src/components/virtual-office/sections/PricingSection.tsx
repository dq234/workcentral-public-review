
import React, { useState } from 'react';
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { virtualOfficePlans } from "@/pages/website/constants/setup/virtual-office";

const PricingSection = () => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getBillingPrice = (monthlyPrice: number) => {
    switch(billingCycle) {
      case 'quarterly':
        return monthlyPrice * 3 * 0.95; // 5% discount for quarterly
      case 'yearly':
        return monthlyPrice * 12 * 0.85; // 15% discount for yearly
      default:
        return monthlyPrice;
    }
  };

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center mb-6">
          Choose Your Virtual Office Plan
        </h2>
        
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="bg-muted p-4 rounded-lg">
            <ToggleGroup 
              type="single" 
              value={billingCycle}
              onValueChange={(value) => value && setBillingCycle(value as 'monthly' | 'quarterly' | 'yearly')}
              className="flex gap-4"
            >
              <ToggleGroupItem value="monthly" className="px-4 py-2">
                Monthly
              </ToggleGroupItem>
              <ToggleGroupItem value="quarterly" className="px-4 py-2">
                Quarterly
                <span className="ml-2 text-xs text-primary">Save 5%</span>
              </ToggleGroupItem>
              <ToggleGroupItem value="yearly" className="px-4 py-2">
                Yearly
                <span className="ml-2 text-xs text-primary">Save 15%</span>
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {virtualOfficePlans.map((plan, index) => (
            <div key={plan.id} className={`p-6 rounded-lg border bg-card hover:shadow-lg transition-all ${index === 1 ? 'relative' : ''}`}>
              {index === 1 && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium">
                  Most Popular
                </div>
              )}
              <div className="mb-8">
                <h3 className="text-2xl font-bold">{plan.name}</h3>
                <div className="mt-4">
                  <span className="text-3xl font-bold">{formatPrice(getBillingPrice(plan.monthlyPrice))}</span>
                  <span className="text-muted-foreground">/{billingCycle === 'monthly' ? 'month' : billingCycle === 'quarterly' ? 'quarter' : 'year'}</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <svg className="h-5 w-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full" size="lg" asChild>
                <Link 
                  to={`/services/virtual-office/subscribe?plan=${plan.id}&billing=${billingCycle}`}
                >
                  Get Started
                </Link>
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
