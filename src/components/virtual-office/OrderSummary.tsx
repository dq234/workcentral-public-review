
import React from "react";
import { VirtualOfficePlan } from "./types";
import { formatPrice, calculateTotalPrice } from "./utils";

interface OrderSummaryProps {
  selectedPlan: string;
  billingCycle: "monthly" | "quarterly" | "yearly";
  selectedAddOns: string[];
  plans: VirtualOfficePlan[];
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  selectedPlan,
  billingCycle,
  selectedAddOns,
  plans
}) => {
  // Function to display the appropriate billing cycle text
  const getBillingCycleText = () => {
    switch(billingCycle) {
      case "quarterly": return "Quarterly (3 months)";
      case "yearly": return "Yearly (12 months)";
      default: return "Monthly";
    }
  };
  
  // Function to display the appropriate price suffix
  const getPriceSuffix = () => {
    switch(billingCycle) {
      case "quarterly": return "/quarter";
      case "yearly": return "/year";
      default: return "/month";
    }
  };

  return (
    <div className="bg-muted/30 p-6 rounded-lg">
      <h3 className="text-lg font-medium mb-4">Order Summary</h3>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span>Selected Plan:</span>
          <span>{plans.find(p => p.id === selectedPlan)?.name}</span>
        </div>
        <div className="flex justify-between">
          <span>Billing Cycle:</span>
          <span>{getBillingCycleText()}</span>
        </div>
        {selectedAddOns.length > 0 && (
          <div className="flex justify-between">
            <span>Add-ons:</span>
            <span>{selectedAddOns.length} selected</span>
          </div>
        )}
        <div className="border-t pt-2 mt-2">
          <div className="flex justify-between font-semibold">
            <span>Total Price:</span>
            <span>
              {formatPrice(calculateTotalPrice(selectedPlan, billingCycle, selectedAddOns))}
              {getPriceSuffix()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
