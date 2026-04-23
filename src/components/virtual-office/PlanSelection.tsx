
import React from "react";
import { Check } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { VirtualOfficePlan } from "./types";
import { formatPrice } from "./utils";

interface PlanSelectionProps {
  plans: VirtualOfficePlan[];
  selectedPlan: string;
  billingCycle: "monthly" | "yearly";
  onPlanChange: (planId: string) => void;
}

const PlanSelection: React.FC<PlanSelectionProps> = ({
  plans,
  selectedPlan,
  billingCycle,
  onPlanChange
}) => {
  return (
    <RadioGroup 
      value={selectedPlan} 
      onValueChange={onPlanChange}
      className="grid grid-cols-1 md:grid-cols-3 gap-6"
    >
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={`relative p-6 rounded-lg border-2 transition-all duration-300 hover:shadow-md ${
            selectedPlan === plan.id
              ? "border-brand-yellow bg-brand-yellow/5"
              : "border-border"
          }`}
        >
          {plan.popular && (
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-brand-yellow text-black text-xs font-bold py-1 px-3 rounded-full">
              Most Popular
            </div>
          )}
          
          <RadioGroupItem
            value={plan.id}
            id={plan.id}
            className="sr-only"
          />
          <Label
            htmlFor={plan.id}
            className="block cursor-pointer"
          >
            <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
            <p className="text-sm text-muted-foreground mb-4">{plan.description}</p>
            <div className="mb-4">
              <span className="text-3xl font-bold">
                {formatPrice(billingCycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice)}
              </span>
              <span className="text-sm text-muted-foreground">
                /{billingCycle === "yearly" ? "year" : "month"}
              </span>
            </div>
            <ul className="space-y-2">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-brand-yellow" />
                  {feature}
                </li>
              ))}
            </ul>
          </Label>
        </div>
      ))}
    </RadioGroup>
  );
};

export default PlanSelection;
