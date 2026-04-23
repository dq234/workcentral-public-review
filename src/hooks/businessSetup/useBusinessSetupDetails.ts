
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { BusinessSetup } from './types';

export interface UseBusinessSetupDetailsResult {
  businessSetup: BusinessSetup | null;
  documents: Record<string, boolean> | null;
  loading: boolean;
  error: Error | null;
  refreshData: () => Promise<void>;
}

export const useBusinessSetupDetails = (id?: string): UseBusinessSetupDetailsResult => {
  const { user } = useAuth();
  const [businessSetup, setBusinessSetup] = useState<BusinessSetup | null>(null);
  const [documents, setDocuments] = useState<Record<string, boolean> | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchBusinessSetupData = async () => {
    if (!id || !user) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Fetch business setup data
      const { data: setupData, error: setupError } = await supabase
        .from('business_setups')
        .select('*')
        .eq('id', id)
        .single();
        
      if (setupError) throw setupError;
      
      setBusinessSetup(setupData as BusinessSetup);
      
      // Fetch associated documents if they exist
      const { data: documentData, error: documentError } = await supabase
        .from('business_registration_documents')
        .select('*')
        .eq('business_setup_id', id)
        .maybeSingle();
        
      if (documentError && documentError.code !== 'PGRST116') {
        throw documentError;
      }
      
      if (documentData) {
        setDocuments({
          "ein-form": documentData.ein_form_uploaded,
          "articles": documentData.articles_uploaded,
          "operating-agreement": documentData.operating_agreement_uploaded
        });
      }
    } catch (err) {
      console.error('Error fetching business setup data:', err);
      setError(err instanceof Error ? err : new Error('Failed to load business setup data'));
      toast.error('Failed to load business setup data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinessSetupData();
  }, [id, user]);

  return {
    businessSetup,
    documents,
    loading,
    error,
    refreshData: fetchBusinessSetupData
  };
};
