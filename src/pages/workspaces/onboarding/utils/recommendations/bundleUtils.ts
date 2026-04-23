
import { ServiceBundle, BusinessType, ModuleRecommendation } from './types';
import { determineImplementationStage } from './serviceImplementation';

// Define simplified business types that match with our bundle logic
type SimplifiedBusinessType = "startup" | "growth" | "established";

// Define service bundles for these simplified business types
const serviceBundles: Record<SimplifiedBusinessType, ServiceBundle> = {
  startup: {
    id: "startup_essentials",
    name: "Startup Essentials",
    description: "Everything you need to launch your business",
    services: ["virtual_office", "business_setup", "email", "crm"],
    discount: 15, // 15% discount on bundled services
  },
  growth: {
    id: "growth_accelerator",
    name: "Growth Accelerator",
    description: "Scale your business with integrated tools",
    services: ["project_management", "marketing_tools", "hr_platform"],
    discount: 10, // 10% discount on bundled services
  },
  established: {
    id: "enterprise_solutions",
    name: "Enterprise Solutions",
    description: "Advanced services for established businesses",
    services: ["workflow_automation", "digital_transformation", "financial_analytics"],
    discount: 8, // 8% discount on bundled services
  }
};

// Map the full business types to simplified ones
const mapBusinessTypeToSimplified = (businessType: BusinessType): SimplifiedBusinessType => {
  // Tech and professional services typically start as startups
  if (["tech-startup", "professional-service", "consulting", "startup"].includes(businessType)) {
    return "startup";
  }
  
  // Retail and other growth-focused businesses
  if (["retail", "creative", "hospitality", "growth"].includes(businessType)) {
    return "growth";
  }
  
  // More established or regulated industries
  if (["manufacturing", "healthcare", "finance", "education", "established"].includes(businessType)) {
    return "established";
  }
  
  // Default to startup if unknown
  return "startup";
};

// Determine business type based on assessment answers
export const determineBusinessType = (
  answers: Record<string, string | string[]>
): BusinessType => {
  const size = answers.size as string || '';
  const longTermGoals = Array.isArray(answers.longterm_goals) ? answers.longterm_goals : [];
  const immediateNeeds = Array.isArray(answers.immediate_needs) ? answers.immediate_needs : [];
  
  // Startup indicators
  const startupIndicators = [
    size === "1-10",
    immediateNeeds.includes("Business registration"),
    immediateNeeds.includes("Remote work setup"),
  ];
  
  // Established business indicators
  const establishedIndicators = [
    size === "201-1000" || size === "1000+",
    longTermGoals.includes("Market expansion"),
    longTermGoals.includes("Digital transformation"),
  ];
  
  // Growth stage indicators
  const growthIndicators = [
    size === "11-50" || size === "51-200",
    longTermGoals.includes("Team growth"),
    longTermGoals.includes("Process automation"),
  ];
  
  // Count the indicators for each business type
  const startupCount = startupIndicators.filter(Boolean).length;
  const growthCount = growthIndicators.filter(Boolean).length;
  const establishedCount = establishedIndicators.filter(Boolean).length;
  
  // Determine the business type based on which has the most indicators
  if (startupCount >= growthCount && startupCount >= establishedCount) {
    return "startup";
  } else if (growthCount >= startupCount && growthCount >= establishedCount) {
    return "growth";
  } else {
    return "established";
  }
};

// Apply bundle discounts and markings to recommendations
export const applyBundleDiscounts = (
  recommendations: ModuleRecommendation[],
  businessType: BusinessType
): ModuleRecommendation[] => {
  const simplifiedType = mapBusinessTypeToSimplified(businessType);
  const bundle = serviceBundles[simplifiedType];
  
  return recommendations.map(rec => {
    // Apply implementation stages
    const stagedRec = determineImplementationStage(rec, businessType);
    
    if (bundle.services.includes(rec.id)) {
      return {
        ...stagedRec,
        bundle: bundle.id,
        bundleDiscount: bundle.discount,
        pricing: stagedRec.pricing ? {
          monthly: stagedRec.pricing.monthly * (1 - bundle.discount / 100),
          annual: stagedRec.pricing.annual ? stagedRec.pricing.annual * (1 - bundle.discount / 100) : undefined
        } : undefined
      };
    }
    return stagedRec;
  });
};

// Function to get bundle information
export const getBundleInfo = (bundleId: string): ServiceBundle | null => {
  for (const [, bundle] of Object.entries(serviceBundles)) {
    if (bundle.id === bundleId) {
      return bundle;
    }
  }
  return null;
};

// Export service bundles for use in UI
export const getServiceBundles = (): Record<SimplifiedBusinessType, ServiceBundle> => serviceBundles;
