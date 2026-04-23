
// Export all public utilities and types
export * from './types';
export * from './moduleRecommendations';
export * from './similarBusinessData';
export * from './socialProofData';
export * from './bundleUtils';
export * from './serviceImplementation';
export * from './businessSizeUtils';

import { ModuleRecommendation } from './types';
import { getAIRecommendations, getLaunchReadinessRecommendations } from './moduleRecommendations';
import { enrichWithSocialProof } from './socialProofData';
import { applyBundleDiscounts, determineBusinessType } from './bundleUtils';

// Generate recommendations based on user answers
export const generateRecommendations = (
  answers: Record<string, string | string[]>,
  userSource: string = "direct"
): ModuleRecommendation[] => {
  // Combine recommendations from different sources
  let recommendations: ModuleRecommendation[] = [
    ...getLaunchReadinessRecommendations(answers),
    ...getAIRecommendations(
      answers.industry as string || 'General',
      answers.size as string || 'Small Business'
    )
  ];
  
  // Enrich recommendations with social proof
  recommendations = recommendations.map(rec => enrichWithSocialProof(rec));
  
  // Apply business type-specific bundle discounts
  const businessType = determineBusinessType(answers);
  recommendations = applyBundleDiscounts(recommendations, businessType);
  
  return recommendations;
};

// Get similar businesses recommendations
export const getSimilarBusinessRecommendations = (
  industry: string,
  size: string
) => {
  // Mock implementation - in a real app, this would fetch from an API or database
  return {
    contextInfo: {
      title: `Similar ${industry} Businesses (${size} employees)`,
      description: `Based on data from other ${industry} businesses of your size, here are the most common service selections.`
    },
    recommendedModules: ["virtual_office", "business_setup", "crm"],
    caseStudies: [
      {
        businessName: `${industry} Growth Co.`,
        description: `A ${size} employee business in the ${industry} industry`,
        results: "Increased efficiency by 40% within 6 months",
        services: ["virtual_office", "business_setup"]
      }
    ]
  };
};
