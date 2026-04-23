
import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { VirtualOfficePlan } from '../types';

interface PlanCardProps {
  plan: VirtualOfficePlan;
  billingCycle: 'monthly' | 'quarterly' | 'yearly';
  onSelectPlan: (plan: VirtualOfficePlan) => void;
}

const PlanCard: React.FC<PlanCardProps> = ({ plan, billingCycle, onSelectPlan }) => {
  // Get price based on billing cycle
  const getPlanPrice = (plan: VirtualOfficePlan) => {
    switch (billingCycle) {
      case 'quarterly':
        return plan.quarterlyPrice;
      case 'yearly':
        return plan.yearlyPrice;
      default:
        return plan.monthlyPrice;
    }
  };

  return (
    <Card className={plan.recommended ? 'border-primary' : ''}>
      {plan.recommended && (
        <div className="bg-primary text-primary-foreground text-center py-1 text-sm font-medium">
          Recommended
        </div>
      )}
      <CardHeader>
        <CardTitle>{plan.name}</CardTitle>
        <CardDescription>{plan.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <span className="text-3xl font-bold">₦{getPlanPrice(plan).toLocaleString()}</span>
          <span className="text-muted-foreground">/{billingCycle === 'monthly' ? 'month' : billingCycle === 'quarterly' ? 'quarter' : 'year'}</span>
        </div>
        
        <ul className="space-y-2">
          {plan.features.map((feature, index) => (
            <li key={index} className="flex items-start">
              <Check className="h-5 w-5 text-primary mr-2 shrink-0" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={() => onSelectPlan(plan)}
          variant={plan.recommended ? 'default' : 'outline'}
        >
          Select Plan
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PlanCard;
