
import React from 'react';
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

interface BillingSelectorProps {
  billingCycle: "monthly" | "annual";
  setBillingCycle: (cycle: "monthly" | "annual") => void;
}

export const BillingSelector: React.FC<BillingSelectorProps> = ({ 
  billingCycle, 
  setBillingCycle 
}) => {
  const handleToggle = () => {
    setBillingCycle(billingCycle === "monthly" ? "annual" : "monthly");
  };

  return (
    <div className="flex items-center space-x-4">
      <div className="flex items-center space-x-2">
        <Label htmlFor="billing-cycle" className="text-sm font-medium">Monthly</Label>
        <Switch
          id="billing-cycle"
          checked={billingCycle === "annual"}
          onCheckedChange={handleToggle}
        />
        <Label htmlFor="billing-cycle" className="text-sm font-medium">Annual</Label>
        {billingCycle === "annual" && (
          <Badge variant="outline" className="ml-2 bg-green-50 text-green-700 border-green-200">
            Save 16%
          </Badge>
        )}
      </div>
    </div>
  );
};
