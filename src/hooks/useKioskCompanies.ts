import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface KioskCompany {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export const useKioskCompanies = () => {
  return useQuery({
    queryKey: ['kiosk-companies'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_kiosk_companies');
      if (error) throw error;
      return (data || []) as KioskCompany[];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
    retry: 2,
    retryDelay: 1000
  });
};
