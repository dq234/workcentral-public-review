
import { CaseStudy } from './types';

// Helper function to create a properly formatted CaseStudy with all required fields
export const createCaseStudy = (
  data: {
    businessName: string;
    industry: string;
    challenge?: string;
    solution?: string;
    results: string;
    roi?: number;
    services?: string[];
  }
): CaseStudy => {
  return {
    businessName: data.businessName,
    industry: data.industry,
    // Always include a description based on the challenge if available
    description: data.challenge ? 
      `${data.businessName} faced challenges with ${data.challenge}` : 
      `${data.businessName} is a business in the ${data.industry} industry`,
    challenge: data.challenge,
    solution: data.solution,
    results: data.results,
    roi: data.roi,
    // Always ensure services array exists
    services: data.services || []
  };
};
