
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { ModuleRecommendation, BeforeAfterComparison as BeforeAfterType } from "../../utils/recommendations/types";

interface BeforeAfterComparisonProps {
  module: ModuleRecommendation;
}

export const BeforeAfterComparison: React.FC<BeforeAfterComparisonProps> = ({ module }) => {
  if (!module.beforeAfter || module.beforeAfter.length === 0) {
    return null;
  }
  
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">Impact Analysis: {module.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {module.beforeAfter.map((comparison, index) => (
          <div key={index} className="space-y-2">
            <div className="text-sm font-medium">{comparison.metric}</div>
            <div className="grid grid-cols-[1fr,auto,1fr] items-center gap-2">
              <div className="bg-muted p-3 rounded-lg">
                <div className="font-semibold">Before</div>
                <div className="text-muted-foreground">{comparison.before}</div>
              </div>
              <ArrowRight className="w-6 h-6 text-primary" />
              <div className="bg-primary/10 p-3 rounded-lg">
                <div className="font-semibold">After</div>
                <div className="text-primary-foreground">{comparison.after}</div>
              </div>
            </div>
            
            {comparison.improvementPercentage && (
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>Improvement</span>
                  <span className="font-medium">{comparison.improvementPercentage}%</span>
                </div>
                <Progress value={comparison.improvementPercentage} max={100} className="h-2" />
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
