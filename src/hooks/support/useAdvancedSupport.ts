import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export const useAdvancedSupport = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeWorkspaceId } = useTenantIsolation();

  const useAdvancedTickets = () => {
    return useQuery({
      queryKey: ['advanced-tickets', activeWorkspaceId],
      queryFn: async () => {
        if (!activeWorkspaceId) return [];
        
        const { data, error } = await supabase
          .from('support_tickets')
          .select('*')
          .eq('workspace_id', activeWorkspaceId)
          .order('created_at', { ascending: false });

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

  const useSatisfactionSurveys = () => {
    return useQuery({
      queryKey: ['satisfaction-surveys', activeWorkspaceId],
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

  // Mock functions for compatibility
  const submitSatisfactionSurvey = () => console.log('Submit survey');
  const useAIKnowledgeSuggestions = () => ({ data: null, isLoading: false });
  const createKnowledgeArticle = () => console.log('Create article');
  const useTicketAnalytics = () => ({ data: null, isLoading: false });
  const updateTicket = () => console.log('Update ticket');
  const assignTicket = () => console.log('Assign ticket');
  const escalateTicket = () => console.log('Escalate ticket');

  return {
    useAdvancedTickets,
    useKnowledgeArticles,
    useSatisfactionSurveys,
    submitSatisfactionSurvey,
    useAIKnowledgeSuggestions,
    createKnowledgeArticle,
    useTicketAnalytics,
    updateTicket,
    assignTicket,
    escalateTicket
  };
};