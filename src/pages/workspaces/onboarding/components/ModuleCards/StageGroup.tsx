
import React from "react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ModuleRecommendation } from "../../utils/recommendations/types";
import { Rocket } from "lucide-react"; // Using Rocket instead of RocketLaunch which doesn't exist
import { ModuleCard } from "./ModuleCard";

interface StageGroupProps {
  stage: string;
  modules: ModuleRecommendation[];
  selectedModules: Record<string, boolean>;
  handleToggleModule: (id: string) => void;
  formatPrice: (amount: number) => string;
  billingCycle: "monthly" | "annual";
  industry: string;
  size: string;
  setSelectedModuleDetails: (id: string | null) => void;
  findSimilarModules?: (moduleId: string) => ModuleRecommendation[];
  isLastGroup?: boolean;
}

export const StageGroup: React.FC<StageGroupProps> = ({
  stage,
  modules,
  selectedModules,
  handleToggleModule,
  formatPrice,
  billingCycle,
  industry,
  size,
  setSelectedModuleDetails,
  findSimilarModules = () => [],
  isLastGroup = false
}) => {
  const stageNameMap: Record<string, string> = {
    "essential": "Essential Setup",
    "next-phase": "Next Phase",
    "growth": "Growth Strategy",
    "optimization": "Optimization"
  };

  const stageName = stageNameMap[stage] || stage;
  
  if (modules.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <div className="flex items-center mb-2">
        <Rocket className="h-4 w-4 mr-2 text-primary" />
        <h3 className="font-medium">{stageName}</h3>
        <Badge variant="outline" className="ml-2 text-xs">
          {modules.length} {modules.length === 1 ? 'service' : 'services'}
        </Badge>
      </div>
      <Separator className="mb-4" />
      <div className="grid grid-cols-1 gap-4">
        {modules.map(module => (
          <ModuleCard
            key={module.id}
            module={module}
            billingCycle={billingCycle}
            isSelected={selectedModules[module.id]}
            onToggle={handleToggleModule}
            formatPrice={formatPrice}
            industry={industry}
            size={size}
            setSelectedModuleDetails={setSelectedModuleDetails}
            findSimilarModules={findSimilarModules}
          />
        ))}
      </div>
    </div>
  );
};
