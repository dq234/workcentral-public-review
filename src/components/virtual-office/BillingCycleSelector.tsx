
import React from "react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

export type BillingCycle = 'monthly' | 'yearly';

interface BillingCycleSelectorProps {
  value: BillingCycle;
  onValueChange: (value: BillingCycle) => void;
}

const BillingCycleSelector: React.FC<BillingCycleSelectorProps> = ({
  value,
  onValueChange
}) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Choose Billing Cycle</h3>
      <RadioGroup
        value={value}
        onValueChange={onValueChange as (value: string) => void}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <div className="relative">
          <RadioGroupItem
            value="monthly"
            id="monthly"
            className="peer sr-only"
          />
          <Label
            htmlFor="monthly"
            className="flex flex-col gap-2 p-4 rounded-lg border-2 cursor-pointer hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
          >
            <span className="font-medium">Monthly</span>
            <span className="text-sm text-muted-foreground">
              Pay month-to-month
            </span>
          </Label>
        </div>

        <div className="relative">
          <RadioGroupItem
            value="yearly"
            id="yearly"
            className="peer sr-only"
          />
          <Label
            htmlFor="yearly"
            className="flex flex-col gap-2 p-4 rounded-lg border-2 cursor-pointer hover:bg-accent peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5"
          >
            <div className="absolute -top-2 right-2">
              <span className="bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                Best Value
              </span>
            </div>
            <span className="font-medium">Yearly</span>
            <span className="text-sm text-muted-foreground">
              Save 15% on regular pricing
            </span>
          </Label>
        </div>
      </RadioGroup>
    </div>
  );
};

export default BillingCycleSelector;
