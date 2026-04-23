
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ModuleRecommendation } from "../../utils/recommendations/types";
import { CalendarDays, CheckCircle, Clock } from "lucide-react";

interface ImplementationDashboardProps {
  selectedModules: ModuleRecommendation[];
  formatPrice: (amount: number) => string;
}

export const ImplementationDashboard: React.FC<ImplementationDashboardProps> = ({
  selectedModules,
  formatPrice
}) => {
  // Group modules by implementation month
  const modulesByMonth: Record<number, ModuleRecommendation[]> = {};
  
  selectedModules.forEach(module => {
    const month = module.implementationMonth || 1;
    if (!modulesByMonth[month]) {
      modulesByMonth[month] = [];
    }
    modulesByMonth[month].push(module);
  });

  // Calculate monthly cost
  const monthlyCosts: Record<number, number> = {};
  let totalMonthlyCost = 0;
  
  Object.entries(modulesByMonth).forEach(([month, modules]) => {
    const monthNum = parseInt(month);
    const cost = modules.reduce((total, module) => 
      total + (module.pricing?.monthly || 0), 0);
    
    monthlyCosts[monthNum] = cost;
    totalMonthlyCost += cost;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-primary" />
          Implementation Roadmap
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Object.entries(modulesByMonth)
            .sort(([a], [b]) => parseInt(a) - parseInt(b))
            .map(([month, modules]) => (
              <Card key={month} className="overflow-hidden">
                <CardHeader className="pb-2 bg-muted">
                  <div className="flex justify-between items-center">
                    <h3 className="font-medium">Month {month}</h3>
                    <Badge variant="outline">
                      {formatPrice(monthlyCosts[parseInt(month)])}/mo
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-4">
                  <ul className="space-y-2">
                    {modules.map(module => (
                      <li key={module.id} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm">{module.name}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
        </div>
        
        <Separator />
        
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <span className="font-medium">Total Monthly Cost</span>
          </div>
          <div className="font-bold">{formatPrice(totalMonthlyCost)}/mo</div>
        </div>
      </CardContent>
    </Card>
  );
};
