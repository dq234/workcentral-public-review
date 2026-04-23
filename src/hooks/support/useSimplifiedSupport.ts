import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export const useSimplifiedSupport = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenantIsolation();

  const useTickets = () => {
    return useQuery({
      queryKey: ['tickets', activeWorkspaceId],
      queryFn: async () => {
        if (!activeWorkspaceId) return [];
        
        const { data, error } = await supabase
          .from('support_tickets')
          .select('*')
          .eq('workspace_id', activeWorkspaceId)
          .limit(100);

        if (error) throw error;
        return data || [];
      },
      enabled: !!activeWorkspaceId,
    });
  };

  const useKnowledgeArticles = () => {
    return useQuery({
      queryKey: ['knowledge-articles', activeWorkspaceId],
      queryFn: async () => {
        if (!activeWorkspaceId) return [];
        
        const { data, error } = await supabase
          .from('knowledge_base_articles')
          .select('*')
          .eq('workspace_id', activeWorkspaceId)
          .limit(50);

        if (error) throw error;
        return data || [];
      },
      enabled: !!activeWorkspaceId,
    });
  };

  const useSurveys = () => {
    return useQuery({
      queryKey: ['surveys', activeWorkspaceId],
      queryFn: async () => {
        if (!activeWorkspaceId) return [];
        
        const { data, error } = await supabase
          .from('customer_satisfaction_surveys')
          .select('*')
          .eq('workspace_id', activeWorkspaceId)
          .limit(50);

        if (error) throw error;
        return data || [];
      },
      enabled: !!activeWorkspaceId,
    });
  };

  return {
    useTickets,
    useKnowledgeArticles,
    useSurveys
  };
};