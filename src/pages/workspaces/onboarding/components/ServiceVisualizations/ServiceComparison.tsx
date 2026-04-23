
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, X } from "lucide-react";
import { ModuleRecommendation } from "../../utils/recommendations/types";

interface ServiceComparisonProps {
  mainModule: ModuleRecommendation;
  comparisonModules: ModuleRecommendation[];
  formatPrice: (price: number) => string;
  billingCycle: "monthly" | "annual";
}

export const ServiceComparison: React.FC<ServiceComparisonProps> = ({ 
  mainModule, 
  comparisonModules,
  formatPrice,
  billingCycle
}) => {
  // Combine all unique features across all modules
  const allFeatures = new Set<string>();
  
  // Add the main module's features
  if (mainModule.features) {
    mainModule.features.forEach(feature => allFeatures.add(feature));
  }
  
  // Add the comparison modules' features
  comparisonModules.forEach(module => {
    if (module.features) {
      module.features.forEach(feature => allFeatures.add(feature));
    }
  });
  
  const featuresArray = Array.from(allFeatures);
  
  // Check if a module has a specific feature
  const hasFeature = (module: ModuleRecommendation, feature: string) => {
    return module.features ? module.features.includes(feature) : false;
  };
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Service Comparison</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left py-2 pr-4">Features</th>
                <th className="text-center py-2 px-2 font-medium text-primary">
                  {mainModule.name}
                </th>
                {comparisonModules.map((module, index) => (
                  <th key={index} className="text-center py-2 px-2 font-medium">
                    {module.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="py-2 pr-4 font-medium">Price</td>
                <td className="text-center py-2 px-2 text-primary font-medium">
                  {formatPrice(billingCycle === "annual" && mainModule.pricing.annual 
                    ? mainModule.pricing.annual / 12 
                    : mainModule.pricing.monthly)}
                  <span className="text-xs text-muted-foreground">/mo</span>
                </td>
                {comparisonModules.map((module, index) => (
                  <td key={index} className="text-center py-2 px-2">
                    {formatPrice(billingCycle === "annual" && module.pricing.annual 
                      ? module.pricing.annual / 12 
                      : module.pricing.monthly)}
                    <span className="text-xs text-muted-foreground">/mo</span>
                  </td>
                ))}
              </tr>
              
              {featuresArray.map((feature, index) => (
                <tr key={index} className={index < featuresArray.length - 1 ? "border-b" : ""}>
                  <td className="py-2 pr-4">{feature}</td>
                  <td className="text-center py-2 px-2">
                    {hasFeature(mainModule, feature) ? (
                      <Check className="mx-auto h-5 w-5 text-green-500" />
                    ) : (
                      <X className="mx-auto h-5 w-5 text-red-500" />
                    )}
                  </td>
                  {comparisonModules.map((module, moduleIndex) => (
                    <td key={moduleIndex} className="text-center py-2 px-2">
                      {hasFeature(module, feature) ? (
                        <Check className="mx-auto h-5 w-5 text-green-500" />
                      ) : (
                        <X className="mx-auto h-5 w-5 text-red-500" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
