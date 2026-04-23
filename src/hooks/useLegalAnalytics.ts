import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export const useLegalAnalytics = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['legal_analytics'],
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

      // Use direct queries since the function might not be available yet
      const { data: contracts } = await supabase
        .from('legal_contracts')
        .select('*')
        .eq('workspace_id', profile.workspace_id);
      
      const { data: compliance } = await supabase
        .from('legal_compliance_items')
        .select('*')
        .eq('workspace_id', profile.workspace_id);

      const metrics = {
        total_contracts: contracts?.length || 0,
        active_contracts: contracts?.filter(c => c.status === 'active').length || 0,
        pending_compliance: compliance?.filter(c => c.status === 'pending').length || 0,
        overdue_compliance: compliance?.filter(c => 
          c.status === 'pending' && c.due_date && new Date(c.due_date) < new Date()
        ).length || 0,
        total_contract_value: contracts?.reduce((sum, c) => sum + (c.contract_value || 0), 0) || 0,
        completion_rate: contracts?.length ? (contracts.filter(c => c.status === 'active').length / contracts.length) * 100 : 0,
        compliance_score: compliance?.length === 0 ? 100 : compliance?.filter(c => c.status === 'pending').length === 0 ? 80 : 60
      };

      return {
        total_contracts: metrics.total_contracts,
        active_contracts: metrics.active_contracts,
        pending_compliance: metrics.pending_compliance,
        overdue_compliance: metrics.overdue_compliance,
        total_contract_value: metrics.total_contract_value,
        completion_rate: metrics.completion_rate,
        compliance_score: metrics.compliance_score,
        total_cases: 0,
        active_cases: 0,
        total_case_value: 0,
        high_priority_cases: 0,
        avg_case_resolution_days: 0,
        expiring_contracts: 0,
        overall_compliance_score: metrics.compliance_score,
        overdue_compliance_items: metrics.overdue_compliance,
        compliance_percentage: 100
      };
    },
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    retry: 3,
    retryDelay: 1000,
  });
};