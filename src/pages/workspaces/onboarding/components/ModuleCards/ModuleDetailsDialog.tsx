
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ModuleRecommendation } from "../../utils/recommendations/types";
import { CheckCircle } from "lucide-react";
import { ModuleDetailsTabContent } from "./ModuleDetailsTabContent";

interface ModuleDetailsDialogProps {
  module: ModuleRecommendation;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  industry: string;
  size: string;
  findSimilarModules?: (moduleId: string) => ModuleRecommendation[];
}

const ModuleDetailsDialog: React.FC<ModuleDetailsDialogProps> = ({
  module,
  isOpen,
  setIsOpen,
  industry,
  size,
  findSimilarModules = () => []
}) => {
  if (!module) return null;

  const similarModules = findSimilarModules(module.id);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{module.name}</span>
            <Badge variant={module.priority === "high" ? "default" : "outline"}>
              {module.priority.charAt(0).toUpperCase() + module.priority.slice(1)} Priority
            </Badge>
          </DialogTitle>
          <DialogDescription>
            {module.description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Price and selection status */}
          <div className="flex items-center justify-between bg-muted p-3 rounded-md">
            <div>
              <span className="text-2xl font-bold">
                ${module.pricing?.monthly ? module.pricing.monthly.toFixed(2) : '0.00'}
              </span>
              <span className="text-sm text-muted-foreground ml-1">/month</span>
            </div>
          </div>

          {/* Features list */}
          {module.features && module.features.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">Features</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {module.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="h-4 w-4 text-green-500 mr-2 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Visualizations */}
          <div className="pt-4">
            <ModuleDetailsTabContent 
              module={module}
              similarModules={similarModules}
            />
          </div>
          
          {/* AI insights */}
          {module.aiInsights && module.aiInsights.length > 0 && (
            <div className="border border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-900 p-3 rounded-md">
              <h3 className="text-sm font-medium mb-2">AI Insights</h3>
              <ul className="space-y-2">
                {module.aiInsights.map((insight, index) => (
                  <li key={index} className="text-sm">
                    <span className="font-medium">{insight.type.charAt(0).toUpperCase() + insight.type.slice(1)}:</span>{" "}
                    {insight.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Social proof section */}
          {module.socialProof?.testimonials && module.socialProof.testimonials.length > 0 && (
            <div>
              <h3 className="text-sm font-medium mb-2">What others say</h3>
              <div className="border p-3 rounded-md italic">
                "{module.socialProof.testimonials[0].quote}"
                <div className="text-sm text-muted-foreground mt-2">
                  — {module.socialProof.testimonials[0].author}
                  {module.socialProof.testimonials[0].position && `, ${module.socialProof.testimonials[0].position}`}
                  {module.socialProof.testimonials[0].company && `, ${module.socialProof.testimonials[0].company}`}
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ModuleDetailsDialog;
