
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ModuleRecommendation } from "../../utils/recommendations/types";
import { SocialProofSection } from "../SocialProofSection";
import { BeforeAfterComparison } from "../ServiceVisualizations/BeforeAfterComparison";
import { Progress } from "@/components/ui/progress";
import { TableIcon, BarChart2, Users, TrendingUp } from "lucide-react";

interface ModuleDetailsTabContentProps {
  module: ModuleRecommendation;
  similarModules?: ModuleRecommendation[];
}

export const ModuleDetailsTabContent: React.FC<ModuleDetailsTabContentProps> = ({ 
  module,
  similarModules = []
}) => {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid grid-cols-4 mb-4">
        <TabsTrigger value="overview" className="flex items-center gap-1.5">
          <TableIcon className="h-4 w-4" /> 
          Overview
        </TabsTrigger>
        {module.socialProof && (
          <TabsTrigger value="social-proof" className="flex items-center gap-1.5">
            <Users className="h-4 w-4" /> 
            Social Proof
          </TabsTrigger>
        )}
        {module.beforeAfter && module.beforeAfter.length > 0 && (
          <TabsTrigger value="impact" className="flex items-center gap-1.5">
            <BarChart2 className="h-4 w-4" /> 
            Impact
          </TabsTrigger>
        )}
        {similarModules.length > 0 && (
          <TabsTrigger value="comparison" className="flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4" /> 
            Comparison
          </TabsTrigger>
        )}
      </TabsList>

      <TabsContent value="overview">
        <div className="space-y-4">
          {/* Implementation timeline */}
          {module.implementationStage && (
            <div>
              <h3 className="text-sm font-medium mb-2">Implementation Timeline</h3>
              <div className="bg-muted p-3 rounded-md">
                <div className="flex justify-between text-sm">
                  <span>Month {module.implementationMonth || 1}</span>
                  <span>{module.implementationStage}</span>
                </div>
                <Progress 
                  value={module.implementationMonth ? (module.implementationMonth / 4) * 100 : 25} 
                  className="h-2 mt-2" 
                />
              </div>
            </div>
          )}

          {/* ROI information */}
          {module.roi && (
            <div>
              <h3 className="text-sm font-medium mb-2">Return on Investment</h3>
              <div className="bg-green-50 border border-green-100 p-3 rounded-md">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{module.roi.value}x ROI</span>
                  <span className="text-sm text-muted-foreground">
                    Expected in {module.roi.timeframe}
                  </span>
                </div>
                {module.roi.description && (
                  <p className="text-sm mt-2 text-muted-foreground">
                    {module.roi.description}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="social-proof">
        <SocialProofSection module={module} industry="" size="" />
      </TabsContent>

      <TabsContent value="impact">
        {module.beforeAfter && module.beforeAfter.length > 0 && (
          <BeforeAfterComparison module={module} />
        )}
      </TabsContent>

      <TabsContent value="comparison">
        {similarModules.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-sm font-medium">Alternative Solutions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {similarModules.map(similarModule => (
                <div key={similarModule.id} className="border p-3 rounded-md">
                  <h4 className="font-medium">{similarModule.name}</h4>
                  <p className="text-sm text-muted-foreground">{similarModule.description}</p>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm font-medium">
                      ${similarModule.pricing?.monthly.toFixed(2)}/mo
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      similarModule.priority === "high" 
                        ? "bg-red-100 text-red-800" 
                        : similarModule.priority === "medium"
                        ? "bg-orange-100 text-orange-800"
                        : "bg-blue-100 text-blue-800"
                    }`}>
                      {similarModule.priority} priority
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
};
