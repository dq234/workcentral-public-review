import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

export interface ReceptionWorkflow {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  trigger_conditions: Record<string, any>;
  actions: any[];
  is_active: boolean;
  execution_count: number;
  last_executed_at?: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
}

export interface WorkflowExecution {
  id: string;
  workflow_id: string;
  visitor_id?: string;
  execution_data: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  started_at: string;
  completed_at?: string;
  error_message?: string;
}

export const useReceptionWorkflows = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get user's workspace
  const { data: profile } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      return data;
    },
    enabled: !!user,
  });

  // Fetch workflows
  const {
    data: workflows = [],
    isLoading: isLoadingWorkflows,
  } = useQuery({
    queryKey: ['reception_workflows', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reception_workflows')
        .select('*')
        .eq('workspace_id', profile.workspace_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ReceptionWorkflow[];
    },
    enabled: !!profile?.workspace_id,
  });

  // Fetch workflow executions
  const {
    data: executions = [],
    isLoading: isLoadingExecutions,
  } = useQuery({
    queryKey: ['workflow_executions', profile?.workspace_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reception_workflow_executions')
        .select(`
          *,
          reception_workflows!inner(workspace_id)
        `)
        .eq('reception_workflows.workspace_id', profile.workspace_id)
        .order('started_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as WorkflowExecution[];
    },
    enabled: !!profile?.workspace_id,
  });

  // Create workflow
  const createWorkflow = useMutation({
    mutationFn: async (newWorkflow: Omit<ReceptionWorkflow, 'id' | 'created_at' | 'updated_at' | 'execution_count'>) => {
      const { data, error } = await supabase
        .from('reception_workflows')
        .insert({
          ...newWorkflow,
          workspace_id: profile.workspace_id,
          created_by: user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_workflows'] });
      toast({
        title: "Workflow created",
        description: "Workflow has been successfully created.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create workflow",
        variant: "destructive",
      });
    },
  });

  // Update workflow
  const updateWorkflow = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ReceptionWorkflow> & { id: string }) => {
      const { data, error } = await supabase
        .from('reception_workflows')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_workflows'] });
      toast({
        title: "Workflow updated",
        description: "Workflow has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update workflow",
        variant: "destructive",
      });
    },
  });

  // Execute workflow
  const executeWorkflow = useMutation({
    mutationFn: async ({ workflowId, visitorId, triggerData }: {
      workflowId: string;
      visitorId?: string;
      triggerData?: Record<string, any>;
    }) => {
      const { data, error } = await supabase.rpc('execute_reception_workflow', {
        p_workflow_id: workflowId,
        p_visitor_id: visitorId,
        p_trigger_data: triggerData || {},
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow_executions'] });
      queryClient.invalidateQueries({ queryKey: ['reception_workflows'] });
      toast({
        title: "Workflow executed",
        description: "Workflow has been executed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to execute workflow",
        variant: "destructive",
      });
    },
  });

  // Delete workflow
  const deleteWorkflow = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('reception_workflows')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reception_workflows'] });
      toast({
        title: "Workflow deleted",
        description: "Workflow has been deleted.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete workflow",
        variant: "destructive",
      });
    },
  });

  return {
    workflows,
    executions,
    isLoadingWorkflows,
    isLoadingExecutions,
    createWorkflow: createWorkflow.mutate,
    updateWorkflow: updateWorkflow.mutate,
    executeWorkflow: executeWorkflow.mutate,
    deleteWorkflow: deleteWorkflow.mutate,
    isCreating: createWorkflow.isPending,
    isUpdating: updateWorkflow.isPending,
    isExecuting: executeWorkflow.isPending,
    isDeleting: deleteWorkflow.isPending,
  };
};