
import { BusinessNameCheckResult } from "../pages/website/types/business-setup";

/**
 * Check business name availability against Nigeria CAC portal
 * Now using secure edge function to protect API credentials
 */
export const checkBusinessNameAvailability = async (
  businessName: string
): Promise<{ source: 'api' | 'fallback'; data: BusinessNameCheckResult }> => {
  try {
    console.log(`Checking business name availability for: ${businessName}`);
    
    const { supabase } = await import("@/integrations/supabase/client");
    
    const { data, error } = await supabase.functions.invoke('check-business-name', {
      body: { businessName }
    });
    
    if (error) {
      console.error("Edge function error:", error);
      throw new Error("Unable to connect to business name check service");
    }
    
    return {
      source: data.source === 'api' ? 'api' : 'fallback',
      data: {
        available: data.available ?? false,
        suggestions: data.suggestions ?? generateNameSuggestions(businessName),
        socialMediaAvailability: data.socialMediaAvailability ?? {}
      }
    };
    
  } catch (error) {
    console.error("Error in checkBusinessNameAvailability:", error);
    
    // Fallback — service unavailable, don't guess availability
    return {
      source: 'fallback',
      data: {
        available: false,
        suggestions: generateNameSuggestions(businessName),
        socialMediaAvailability: {}
      }
    };
  }
};

/**
 * Generate name suggestions based on the business name
 */
const generateNameSuggestions = (businessName: string): string[] => {
  return [
    `${businessName} Solutions`,
    `${businessName} Group`,
    `${businessName} Enterprises`,
    `${businessName} Limited`,
    `${businessName} Nigeria`
  ];
};
