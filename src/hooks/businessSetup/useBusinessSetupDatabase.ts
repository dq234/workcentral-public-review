
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { BusinessSetup } from './types';

/**
 * Fetch business setup data for a specific user
 */
export const fetchBusinessSetupData = async (userId: string, skipToast = false) => {
  try {
    const { data, error: fetchError } = await supabase
      .from('business_setups')
      .select('*')
      .eq('user_id', userId)
      .limit(1)
      .maybeSingle();

    if (fetchError) {
      throw new Error(`Error fetching business setup: ${fetchError.message}`);
    }

    return data as BusinessSetup;
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    
    if (!skipToast) {
      toast.error('Failed to load business information');
    }
    
    console.error('Error in fetchBusinessSetupData:', error);
    throw error;
  }
};

/**
 * Save or update business setup data
 */
export const saveBusinessSetupData = async (
  userId: string, 
  setupData: Partial<Omit<BusinessSetup, 'id' | 'created_at' | 'updated_at' | 'user_id'>>,
  skipToast = false
) => {
  try {
    // First check if a business setup already exists
    const { data: existingSetup } = await supabase
      .from('business_setups')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();

    let result;
    
    if (existingSetup) {
      // Update existing business setup
      const { data, error: updateError } = await supabase
        .from('business_setups')
        .update(setupData)
        .eq('id', existingSetup.id)
        .select('*')
        .single();

      if (updateError) {
        throw new Error(`Error updating business setup: ${updateError.message}`);
      }

      result = data;
    } else {
      // Make sure business_name, structure, and industry are provided when creating
      const requiredData = {
        business_name: setupData.business_name || 'Untitled Business',
        structure: setupData.structure || 'other',
        industry: setupData.industry || 'other',
        ...setupData
      };
      
      // Create new business setup
      const { data, error: insertError } = await supabase
        .from('business_setups')
        .insert({
          user_id: userId,
          ...requiredData
        })
        .select('*')
        .single();

      if (insertError) {
        throw new Error(`Error creating business setup: ${insertError.message}`);
      }

      result = data;
    }

    return result as BusinessSetup;
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    
    if (!skipToast) {
      toast.error('Failed to save business information');
    }
    
    console.error('Error saving business setup:', error);
    throw error;
  }
};

/**
 * Check if business setup exists for a specific user
 */
export const checkBusinessSetupExists = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .from('business_setups')
      .select('id')
      .eq('user_id', userId)
      .maybeSingle();
      
    if (error) throw error;
    
    return !!data;
  } catch (error) {
    console.error('Error checking business setup:', error);
    return false;
  }
};
