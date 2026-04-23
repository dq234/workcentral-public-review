
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ModuleRecommendation } from "../../utils/recommendations/types";
import { CheckCircle2, Package } from "lucide-react";

interface OrderSummaryProps {
  selectedModules: Record<string, boolean>;
  recommendations: ModuleRecommendation[];
  billingCycle: "monthly" | "annual";
  formatPrice: (amount: number) => string;
}

export const OrderSummary: React.FC<OrderSummaryProps> = ({
  selectedModules,
  recommendations,
  billingCycle,
  formatPrice
}) => {
  const selectedModulesList = recommendations.filter(mod => selectedModules[mod.id]);
  
  if (selectedModulesList.length === 0) {
    return null;
  }
  
  // Calculate total monthly cost
  const monthlyCost = selectedModulesList.reduce((total, module) => {
    if (!module.pricing) return total;
    
    return total + (
      billingCycle === "annual" && module.pricing.annual 
        ? module.pricing.annual / 12 
        : module.pricing.monthly
    );
  }, 0);
  
  // Calculate total annual cost
  const annualCost = selectedModulesList.reduce((total, module) => {
    if (!module.pricing) return total;
    
    return total + (
      billingCycle === "annual" && module.pricing.annual 
        ? module.pricing.annual 
        : module.pricing.monthly * 12
    );
  }, 0);
  
  // Find bundle discounts
  const bundleDiscounts = selectedModulesList
    .filter(module => module.bundleDiscount)
    .map(module => ({
      name: module.name,
      discount: module.bundleDiscount || 0
    }));

  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          Order Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="space-y-2">
          {selectedModulesList.map(module => (
            <li key={module.id} className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">{module.name}</span>
              </div>
              <span className="text-sm">
                {formatPrice(
                  billingCycle === "annual" && module.pricing?.annual 
                    ? module.pricing.annual / 12 
                    : module.pricing?.monthly || 0
                )}/mo
              </span>
            </li>
          ))}
        </ul>
        
        <Separator />
        
        <div className="space-y-2">
          {bundleDiscounts.length > 0 && (
            <div className="bg-green-50 p-3 rounded-md text-sm text-green-800 mb-4">
              <div className="font-medium">Bundle Discounts Applied:</div>
              <ul className="mt-1 space-y-1">
                {bundleDiscounts.map((bundle, index) => (
                  <li key={index}>
                    {bundle.name}: {bundle.discount}% discount
                  </li>
                ))}
              </ul>
            </div>
          )}
          
          <div className="flex justify-between items-center">
            <span className="text-sm">Total Monthly Cost:</span>
            <span className="font-medium">{formatPrice(monthlyCost)}/month</span>
          </div>
          
          <div className="flex justify-between items-center">
            <span className="text-sm">Total Annual Cost:</span>
            <span className="font-medium">{formatPrice(annualCost)}/year</span>
          </div>
          
          {billingCycle === "annual" && (
            <div className="flex justify-between items-center text-green-600">
              <span className="text-sm">Annual Savings:</span>
              <span className="font-medium">
                {formatPrice(monthlyCost * 12 - annualCost)}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
