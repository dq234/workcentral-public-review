
import { CommonIndustries, BusinessStructures } from '@/hooks/businessSetup/useBusinessSetupValidation';

// Re-export the business structures and industries
export { BusinessStructures, CommonIndustries };

// Get a descriptive label for a business structure type
export const getBusinessStructureLabel = (structure: string): string => {
  const labels: Record<string, string> = {
    'startup': 'Startup',
    'small-business': 'Small Business',
    'consulting': 'Consulting',
    'e-commerce': 'E-commerce',
    'other': 'Other'
  };

  return labels[structure] || structure.replace(/-/g, ' ');
};

// Get a descriptive label for an industry type
export const getIndustryLabel = (industry: string): string => {
  const labels: Record<string, string> = {
    'technology': 'Technology',
    'healthcare': 'Healthcare',
    'education': 'Education',
    'finance': 'Finance',
    'retail': 'Retail',
    'manufacturing': 'Manufacturing',
    'construction': 'Construction',
    'hospitality': 'Hospitality',
    'real-estate': 'Real Estate',
    'logistics': 'Logistics',
    'professional-services': 'Professional Services',
    'media': 'Media',
    'entertainment': 'Entertainment',
    'agriculture': 'Agriculture',
    'energy': 'Energy',
    'other': 'Other'
  };

  return labels[industry] || industry.replace(/-/g, ' ');
};
