
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  BusinessSetup, 
  UseBusinessSetupProps, 
  BusinessSetupHookResult 
} from '@/hooks/businessSetup/types';
import { validateBusinessSetup } from '@/hooks/businessSetup/useBusinessSetupValidation';

// Define the context type
interface BusinessSetupContextType {
  businessSetup: BusinessSetup | null;
  loading: boolean;
  error: Error | null;
  updateBusinessSetup: (data: Partial<BusinessSetup>) => Promise<void>;
  validateSetup: (data: Partial<BusinessSetup>) => { valid: boolean; errors: Record<string, string> };
}

// Create context with default values
const BusinessSetupContext = createContext<BusinessSetupContextType>({
  businessSetup: null,
  loading: false,
  error: null,
  updateBusinessSetup: async () => {},
  validateSetup: () => ({ valid: false, errors: {} }),
});

// Hook to use the business setup context
export const useBusinessSetupContext = () => useContext(BusinessSetupContext);

export const BusinessSetupProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [businessSetup, setBusinessSetup] = useState<BusinessSetup | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch business setup data when the component mounts or user changes
  useEffect(() => {
    const fetchBusinessSetup = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const { data, error: supabaseError } = await supabase
          .from('business_setups')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (supabaseError) throw new Error(supabaseError.message);
        
        // Make sure data has the correct type structure
        if (data) {
          const typedData: BusinessSetup = {
            ...data,
            // Ensure the enum types are properly assigned
            structure: data.structure as BusinessSetup['structure'],
            industry: data.industry as BusinessSetup['industry'],
            status: data.status as BusinessSetup['status']
          };
          setBusinessSetup(typedData);
        } else {
          setBusinessSetup(null);
        }
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        toast.error('Failed to load business setup data');
        console.error('Error fetching business setup:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBusinessSetup();
  }, [user]);

  // Update business setup data
  const updateBusinessSetup = async (data: Partial<BusinessSetup>) => {
    if (!user) {
      toast.error('You must be logged in to update business information');
      return;
    }

    try {
      setLoading(true);
      let result;

      // If business_name is required for inserts, we need to ensure it's present
      const updateData = { ...data };
      
      // Check if we need to update an existing record or create a new one
      if (businessSetup) {
        // Update existing record
        const { data: updatedData, error: updateError } = await supabase
          .from('business_setups')
          .update(updateData)
          .eq('id', businessSetup.id)
          .select()
          .single();

        if (updateError) throw new Error(updateError.message);
        result = updatedData;
      } else {
        // For new records, ensure required fields are present
        const requiredData = {
          business_name: updateData.business_name || 'Untitled Business',
          structure: updateData.structure || 'other',
          industry: updateData.industry || 'other',
          ...updateData
        };
        
        // Create new record
        const { data: newData, error: insertError } = await supabase
          .from('business_setups')
          .insert({ 
            ...requiredData,
            user_id: user.id 
          })
          .select()
          .single();

        if (insertError) throw new Error(insertError.message);
        result = newData;
      }

      // Make sure result has the correct type structure
      const typedResult: BusinessSetup = {
        ...result,
        // Ensure the enum types are properly assigned
        structure: result.structure as BusinessSetup['structure'],
        industry: result.industry as BusinessSetup['industry'],
        status: result.status as BusinessSetup['status']
      };
      
      setBusinessSetup(typedResult);
      toast.success('Business information updated successfully');
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      toast.error('Failed to update business information');
      console.error('Error updating business setup:', error);
    } finally {
      setLoading(false);
    }
  };

  // Adapter function to convert validateBusinessSetup response format
  const validateSetup = (data: Partial<BusinessSetup>) => {
    const result = validateBusinessSetup(data);
    return {
      valid: result.success,
      errors: result.errors
    };
  };

  const contextValue: BusinessSetupContextType = {
    businessSetup,
    loading,
    error,
    updateBusinessSetup,
    validateSetup,
  };

  return (
    <BusinessSetupContext.Provider value={contextValue}>
      {children}
    </BusinessSetupContext.Provider>
  );
};

export default BusinessSetupProvider;
