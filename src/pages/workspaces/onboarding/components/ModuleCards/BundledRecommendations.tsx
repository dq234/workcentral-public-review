
import { ModuleRecommendation } from "../../utils/recommendations/types";
import { ModuleCard } from "./ModuleCard";

interface BundledRecommendationsProps {
  bundledRecommendations: ModuleRecommendation[];
  selectedModules: Record<string, boolean>;
  handleToggleModule: (id: string) => void;
  billingCycle: "monthly" | "annual";
  formatPrice: (amount: number) => string;
  industry: string;
  size: string;
  setSelectedModuleDetails: (id: string | null) => void;
  findSimilarModules?: (moduleId: string) => ModuleRecommendation[];
}

export const BundledRecommendations: React.FC<BundledRecommendationsProps> = ({
  bundledRecommendations,
  selectedModules,
  handleToggleModule,
  billingCycle,
  formatPrice,
  industry,
  size,
  setSelectedModuleDetails,
  findSimilarModules = () => []
}) => {
  if (bundledRecommendations.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 mb-6">
      <h3 className="text-lg font-medium">Recommended Bundles</h3>
      <div className="grid grid-cols-1 gap-4">
        {bundledRecommendations.map((module) => (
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
