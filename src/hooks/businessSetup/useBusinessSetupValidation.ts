
import { z } from 'zod';
import { BusinessSetup } from './types';

// Define the valid business structures
export const BusinessStructures = [
  'startup', 
  'small-business', 
  'consulting', 
  'e-commerce', 
  'other'
] as const;

// Define common industries
export const CommonIndustries = [
  'technology',
  'healthcare',
  'education',
  'finance',
  'retail',
  'manufacturing',
  'construction',
  'hospitality',
  'real-estate',
  'logistics',
  'professional-services',
  'media',
  'entertainment',
  'agriculture',
  'energy',
  'other'
] as const;

// Define the business setup schema using Zod
export const businessSetupSchema = z.object({
  business_name: z.string()
    .min(1, 'Business name is required')
    .max(100, 'Business name must be less than 100 characters'),
  
  structure: z.enum(BusinessStructures, {
    errorMap: () => ({ message: 'Please select a valid business structure' })
  }),
  
  industry: z.enum(CommonIndustries, {
    errorMap: () => ({ message: 'Please select a valid industry' })
  }),
  
  description: z.string()
    .max(500, 'Description must be less than 500 characters')
    .optional(),
    
  status: z.enum(['in_progress', 'completed', 'pending'])
    .default('in_progress'),
    
  current_step: z.string().optional()
});

// Type inference from the Zod schema
export type BusinessSetupFormData = z.infer<typeof businessSetupSchema>;

/**
 * Validate business setup data using the Zod schema
 */
export const validateBusinessSetup = (
  data: Partial<BusinessSetupFormData>
): { success: boolean; errors: Record<string, string> } => {
  try {
    // Only validate the fields that are present in the data
    const partialSchema = businessSetupSchema.partial();
    partialSchema.parse(data);
    return { success: true, errors: {} };
  } catch (error) {
    if (error instanceof z.ZodError) {
      // Convert ZodError format to simple key-value error messages
      const errors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path.length > 0) {
          errors[err.path.join('.')] = err.message;
        }
      });
      return { success: false, errors };
    }
    // If it's not a ZodError, something else went wrong
    return { 
      success: false, 
      errors: { _general: 'An unexpected error occurred during validation' } 
    };
  }
};

/**
 * Get a descriptive label for a business structure type
 */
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

/**
 * Get a descriptive label for an industry type
 */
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
