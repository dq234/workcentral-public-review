
import { ModuleRecommendation, BusinessType } from './types';

// Determine implementation stage based on assessment answers
export const determineImplementationStage = (
  rec: ModuleRecommendation, 
  businessType: BusinessType
): ModuleRecommendation => {
  
  // For all bundles, set them as essential
  if (rec.id.includes('_')) {
    return {
      ...rec,
      implementationStage: "essential",
      implementationMonth: 1
    };
  }
  
  // If already has an implementation stage, don't change it
  if (rec.implementationStage) {
    return rec;
  }
  
  // Base stage on priority and business type
  if (rec.priority === "high") {
    return {
      ...rec,
      implementationStage: "essential",
      implementationMonth: 1
    };
  } else if (rec.priority === "medium") {
    return {
      ...rec,
      implementationStage: "next-phase",
      implementationMonth: 2
    };
  } else {
    const month = businessType === "startup" ? 3 : 2;
    return {
      ...rec,
      implementationStage: "growth",
      implementationMonth: month
    };
  }
};
