import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useHRAnalytics = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['hr_analytics'],
    queryFn: async () => {
      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('No workspace found');
      }

      // Get comprehensive HR metrics
      const { data, error } = await supabase
        .rpc('calculate_hr_metrics', { p_workspace_id: profile.workspace_id });

      if (error) throw error;

      return data || {};
    },
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    retry: 3,
    retryDelay: 1000,
  });
};