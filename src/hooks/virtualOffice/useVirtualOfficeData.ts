
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessSetup } from '@/hooks/useBusinessSetup';
import { VirtualOfficeData } from './types';
import { createVirtualOfficeFromSelection } from './virtualOfficeUtils';

export const useVirtualOfficeData = () => {
  const { user } = useAuth();
  const { businessSetup } = useBusinessSetup();
  const [virtualOffice, setVirtualOffice] = useState<VirtualOfficeData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch virtual office data
  const fetchVirtualOffice = async () => {
    if (!user || !businessSetup) {
      setLoading(false);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      // In a real implementation, fetch from the database
      const { data: selectionData, error: selectionError } = await supabase
        .from('virtual_office_selections')
        .select('*')
        .eq('business_setup_id', businessSetup.id)
        .single();

      if (selectionError && selectionError.code !== 'PGRST116') {
        throw new Error(`Error fetching virtual office: ${selectionError.message}`);
      }

      if (!selectionData) {
        setVirtualOffice(null);
        setLoading(false);
        return null;
      }

      // Create virtual office data from selection
      const virtualOfficeResult = createVirtualOfficeFromSelection(selectionData);

      setVirtualOffice(virtualOfficeResult);
      return virtualOfficeResult;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      console.error('Error in useVirtualOffice:', error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when user or businessSetup changes
  useEffect(() => {
    fetchVirtualOffice();
  }, [user?.id, businessSetup?.id]);

  return {
    virtualOffice,
    setVirtualOffice,
    loading,
    error,
    fetchVirtualOffice,
  };
};
