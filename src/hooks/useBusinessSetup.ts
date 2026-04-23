
import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { 
  BusinessSetup, 
  UseBusinessSetupProps, 
  BusinessSetupHookResult 
} from './businessSetup/types';
import { 
  fetchBusinessSetupData, 
  saveBusinessSetupData, 
  checkBusinessSetupExists as checkSetupExists 
} from './businessSetup/useBusinessSetupDatabase';
import { 
  validateBusinessSetup as validateSetup 
} from './businessSetup/useBusinessSetupValidation';
import { 
  getBusinessSetupCompletionStatus 
} from './businessSetup/useBusinessSetupProgress';

/**
 * Hook for fetching and managing business setup data
 */
export const useBusinessSetup = (
  props?: UseBusinessSetupProps
): BusinessSetupHookResult => {
  const { skipToast, onError, autoFetch = true } = props || {};
  const { user } = useAuth();
  const [businessSetup, setBusinessSetup] = useState<BusinessSetup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  /**
   * Fetch business setup data for the current user
   */
  const fetchBusinessSetup = async () => {
    if (!user) {
      setLoading(false);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await fetchBusinessSetupData(user.id, skipToast);
      setBusinessSetup(data);
      return data;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      
      if (onError) {
        onError(error);
      }
      
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Create or update business setup for the current user
   */
  const saveBusinessSetup = async (
    setupData: Partial<Omit<BusinessSetup, 'id' | 'created_at' | 'updated_at' | 'user_id'>>
  ) => {
    if (!user) {
      return null;
    }

    try {
      // Validate the data before saving
      const validation = validateSetup(setupData);
      if (!validation.success) {
        const firstError = Object.values(validation.errors)[0];
        throw new Error(firstError || 'Invalid business information');
      }

      const result = await saveBusinessSetupData(user.id, setupData, skipToast);
      setBusinessSetup(result);
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      
      if (onError) {
        onError(error);
      }
      
      return null;
    }
  };

  /**
   * Check if business setup exists for the current user
   */
  const checkBusinessSetupExists = async (): Promise<boolean> => {
    if (!user) return false;
    return await checkSetupExists(user.id);
  };

  /**
   * Get the completion status of the business setup
   */
  const getCompletionStatus = () => {
    return getBusinessSetupCompletionStatus(businessSetup);
  };

  // Fetch business setup on mount if autoFetch is true
  useEffect(() => {
    if (autoFetch && user?.id) {
      fetchBusinessSetup();
    }
  }, [user?.id, autoFetch]);

  return {
    businessSetup,
    loading,
    error,
    fetchBusinessSetup,
    saveBusinessSetup,
    checkBusinessSetupExists,
    getCompletionStatus,
    validateBusinessSetup: validateSetup,
  };
};

// Re-export all business setup related utilities for easy access
export * from './businessSetup/types';
export * from './businessSetup/useBusinessSetupValidation';
