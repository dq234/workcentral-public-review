import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface RetentionPolicy {
  id: string;
  workspace_id: string;
  messages_retention_days: number;
  files_retention_days: number;
  docs_retention_days: number;
  audit_logs_retention_days: number;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export function useRetentionPolicies(workspaceId: string | undefined) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch retention policy for workspace
  const { data: policy, isLoading } = useQuery({
    queryKey: ['retention-policy', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return null;
      
      const { data, error } = await (supabase
        .from('workspace_retention_policies' as any)
        .select('*')
        .eq('workspace_id', workspaceId)
        .maybeSingle() as any);

      if (error) throw error;
      return data as RetentionPolicy | null;
    },
    enabled: !!workspaceId,
  });

  // Create or update retention policy
  const upsertPolicy = useMutation({
    mutationFn: async (updates: Partial<Omit<RetentionPolicy, 'id' | 'created_at' | 'updated_at'>>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !workspaceId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('workspace_retention_policies' as any)
        .upsert({
          workspace_id: workspaceId,
          ...updates,
          created_by: user.id,
        }, {
          onConflict: 'workspace_id',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['retention-policy', workspaceId] });
      toast({ title: 'Retention policy updated' });
    },
    onError: (error: any) => {
      toast({
        title: 'Failed to update retention policy',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    policy,
    isLoading,
    upsertPolicy,
  };
}
