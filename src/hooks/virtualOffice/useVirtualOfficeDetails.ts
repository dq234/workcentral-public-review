
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface VirtualOfficeDetails {
  id: string;
  plan: string;
  mail_handling: boolean;
  phone_service: boolean;
  reception_service: boolean;
  created_at: string;
  business_setup?: {
    id: string;
    business_name: string;
    status: string;
  };
}

export interface UseVirtualOfficeDetailsResult {
  virtualOffice: VirtualOfficeDetails | null;
  loading: boolean;
  error: Error | null;
  refreshData: () => Promise<void>;
}

export const useVirtualOfficeDetails = (id?: string): UseVirtualOfficeDetailsResult => {
  const { user } = useAuth();
  const [virtualOffice, setVirtualOffice] = useState<VirtualOfficeDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchVirtualOfficeData = async () => {
    if (!id || !user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await supabase
        .from('virtual_office_selections')
        .select(`
          *,
          business_setup:business_setup_id (
            id,
            business_name,
            status
          )
        `)
        .eq('id', id)
        .single();
        
      if (error) throw error;
      
      setVirtualOffice(data);
    } catch (err) {
      console.error('Error fetching virtual office data:', err);
      setError(err instanceof Error ? err : new Error('Failed to load virtual office data'));
      toast.error('Failed to load virtual office data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVirtualOfficeData();
  }, [id, user]);

  return {
    virtualOffice,
    loading,
    error,
    refreshData: fetchVirtualOfficeData
  };
};
