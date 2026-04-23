
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowRight, Zap, Filter } from "lucide-react";
import { useCurrency } from "@/hooks/useCurrency";
import { generateRecommendations, getBundleInfo, getSimilarBusinessRecommendations } from "../utils/recommendations";
import { ModuleRecommendation } from "../utils/recommendations/types";

// Import the refactored and new components
import { ModuleCard } from "./ModuleCards/ModuleCard";
import { SimilarBusinessCard } from "./ModuleCards/SimilarBusinessCard";
import { StageGroup } from "./ModuleCards/StageGroup";
import { BundledRecommendations } from "./ModuleCards/BundledRecommendations";
import { OrderSummary } from "./ModuleCards/OrderSummary";
import { BillingSelector } from "./ModuleCards/BillingSelector";
import { ViewSelector } from "./ModuleCards/ViewSelector";
import FilterSortControls from "./ModuleCards/FilterSortControls";
import { ImplementationDashboard } from "./ServiceVisualizations/ImplementationDashboard";
import { BeforeAfterComparison } from "./ServiceVisualizations/BeforeAfterComparison";

interface ModuleRecommendationsProps {
  onComplete: () => void;
  answers: Record<string, string | string[]>;
  userSource?: "direct" | "invite";
}

export const ModuleRecommendations = ({ 
  onComplete, 
  answers,
  userSource = "direct"
}: ModuleRecommendationsProps) => {
  const { formatPrice } = useCurrency();
  const recommendations = generateRecommendations(answers, userSource);
  const [selectedModules, setSelectedModules] = useState<Record<string, boolean>>(
    recommendations.reduce((acc, rec) => ({
      ...acc,
      [rec.id]: rec.selected
    }), {})
  );
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [implementationView, setImplementationView] = useState<"all" | "staged">("staged");
  const [selectedModuleDetails, setSelectedModuleDetails] = useState<string | null>(null);
  
  // Filtering and sorting states
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("priority");
  const [showDashboard, setShowDashboard] = useState<boolean>(false);

  // Extract available categories from recommendations
  const availableCategories = [...new Set(recommendations.map(rec => rec.category))];

  // Apply filters and sorting
  const filteredRecommendations = recommendations.filter(rec => {
    const categoryMatch = categoryFilter === "all" || rec.category === categoryFilter;
    const priorityMatch = priorityFilter === "all" || rec.priority === priorityFilter;
    return categoryMatch && priorityMatch;
  });

  const sortedRecommendations = [...filteredRecommendations].sort((a, b) => {
    if (sortBy === "priority") {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    } else if (sortBy === "price-asc") {
      return (a.pricing?.monthly || 0) - (b.pricing?.monthly || 0);
    } else if (sortBy === "price-desc") {
      return (b.pricing?.monthly || 0) - (a.pricing?.monthly || 0);
    } else if (sortBy === "name") {
      return a.name.localeCompare(b.name);
    } else if (sortBy === "timeline") {
      const timelineOrder = { immediate: 0, "short-term": 1, "long-term": 2 };
      return timelineOrder[a.timeline] - timelineOrder[b.timeline];
    }
    return 0;
  });

  // Group the recommendations by implementation stage
  const stageGroups = sortedRecommendations.reduce(
    (acc, recommendation) => {
      const stage = recommendation.implementationStage || "optimization";
      if (!acc[stage]) {
        acc[stage] = [];
      }
      acc[stage].push(recommendation);
      return acc;
    },
    {} as Record<string, typeof sortedRecommendations>
  );

  // Group the recommendations by bundle
  const [bundledRecommendations, standardRecommendations] = sortedRecommendations.reduce(
    ([bundled, standard], recommendation) => {
      if (recommendation.bundle || recommendation.id.includes('_')) {
        return [[...bundled, recommendation], standard];
      }
      return [bundled, [...standard, recommendation]];
    },
    [[] as typeof sortedRecommendations, [] as typeof sortedRecommendations]
  );

  // Get the selected modules as an array
  const selectedModulesList = recommendations.filter(mod => selectedModules[mod.id]);

  // Get similar business recommendations for context
  const industry = answers.industry as string || '';
  const size = answers.size as string || '1-10';
  const similarBusinessRecs = getSimilarBusinessRecommendations(industry, size);

  const handleToggleModule = (moduleId: string) => {
    setSelectedModules((prev) => {
      const newState = { ...prev, [moduleId]: !prev[moduleId] };
      
      // If moduleId is a bundle, select/deselect all associated services
      const bundleInfo = getBundleInfo(moduleId);
      if (bundleInfo) {
        bundleInfo.services.forEach(serviceId => {
          newState[serviceId] = newState[moduleId];
        });
      }
      
      return newState;
    });
  };

  // Find a module by ID
  const findModuleById = (id: string) => {
    return recommendations.find(module => module.id === id);
  };

  // Find similar modules for comparison
  const findSimilarModules = (moduleId: string) => {
    const currentModule = findModuleById(moduleId);
    if (!currentModule) return [];
    
    // Find modules in the same category
    return recommendations
      .filter(mod => 
        mod.id !== moduleId && 
        mod.category === currentModule.category &&
        !mod.id.includes('_') // Exclude bundles
      )
      .slice(0, 2); // Limit to 2 for comparison
  };

  // Find modules with before/after comparisons
  const moduleWithBeforeAfter = recommendations.find(mod => mod.beforeAfter && mod.beforeAfter.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Recommended Services</h2>
        <p className="text-muted-foreground mt-2">
          Based on your needs assessment, we've curated these service recommendations for you.
        </p>
      </div>

      {/* Social proof section for similar businesses */}
      {similarBusinessRecs.contextInfo && (
        <SimilarBusinessCard 
          contextInfo={similarBusinessRecs.contextInfo}
          recommendedModules={similarBusinessRecs.recommendedModules}
          industry={industry}
          size={size}
          findModuleById={findModuleById}
        />
      )}

      {/* Show dashboard toggle */}
      <div className="flex justify-end">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => setShowDashboard(!showDashboard)}
          className="mb-2"
        >
          {showDashboard ? "Hide Implementation Plan" : "View Implementation Plan"}
        </Button>
      </div>

      {/* Implementation Dashboard */}
      {showDashboard && selectedModulesList.length > 0 && (
        <ImplementationDashboard
          selectedModules={selectedModulesList}
          formatPrice={formatPrice}
        />
      )}

      {/* Service Impact Visualization */}
      {moduleWithBeforeAfter && (
        <BeforeAfterComparison module={moduleWithBeforeAfter} />
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <BillingSelector 
          billingCycle={billingCycle} 
          setBillingCycle={setBillingCycle} 
        />
        <ViewSelector 
          implementationView={implementationView} 
          setImplementationView={setImplementationView} 
        />
      </div>

      {/* Filtering and sorting controls */}
      <FilterSortControls
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        priorityFilter={priorityFilter}
        setPriorityFilter={setPriorityFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        totalCount={recommendations.length}
        filteredCount={filteredRecommendations.length}
        availableCategories={availableCategories}
      />

      {implementationView === "staged" ? (
        <div className="space-y-8">
          {/* Staged implementation view */}
          {Object.entries(stageGroups)
            .sort(([stageA], [stageB]) => {
              const stageOrder = { "essential": 0, "next-phase": 1, "growth": 2, "optimization": 3 };
              return stageOrder[stageA as keyof typeof stageOrder] - stageOrder[stageB as keyof typeof stageOrder];
            })
            .filter(([_, modules]) => modules.length > 0)
            .map(([stage, modules], index, array) => (
              <StageGroup
                key={stage}
                stage={stage}
                modules={modules}
                selectedModules={selectedModules}
                handleToggleModule={handleToggleModule}
                billingCycle={billingCycle}
                formatPrice={formatPrice}
                industry={industry}
                size={size}
                setSelectedModuleDetails={setSelectedModuleDetails}
                isLastGroup={index === array.length - 1}
                findSimilarModules={findSimilarModules}
              />
            ))}
        </div>
      ) : (
        <>
          {/* Traditional view */}
          <BundledRecommendations
            bundledRecommendations={bundledRecommendations}
            selectedModules={selectedModules}
            handleToggleModule={handleToggleModule}
            billingCycle={billingCycle}
            formatPrice={formatPrice}
            industry={industry}
            size={size}
            setSelectedModuleDetails={setSelectedModuleDetails}
            findSimilarModules={findSimilarModules}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {standardRecommendations.map(module => (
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
        </>
      )}

      <OrderSummary
        selectedModules={selectedModules}
        recommendations={recommendations}
        billingCycle={billingCycle}
        formatPrice={formatPrice}
      />

      <Alert className="bg-blue-50 border-blue-200">
        <Zap className="h-4 w-4 text-blue-500" />
        <AlertDescription className="text-blue-800">
          We recommend a staged implementation approach to help you get the most value quickly. Start with essential services, then add more as your business grows.
        </AlertDescription>
      </Alert>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => window.history.back()}>
          Reassess My Needs
        </Button>
        <Button onClick={onComplete}>
          Continue <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
