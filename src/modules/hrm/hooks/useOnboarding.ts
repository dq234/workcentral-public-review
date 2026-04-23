import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface OnboardingWorkflow {
  id: string;
  workspace_id: string;
  employee_id: string;
  name: string;
  description: string | null;
  status: string;
  progress: number | null;
  start_date: string | null;
  target_completion_date: string | null;
  template_id: string | null;
  buddy_id: string | null;
  created_by: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface OnboardingTask {
  id: string;
  workflow_id: string;
  title: string;
  description: string | null;
  category: string;
  status: string;
  priority: string;
  assigned_to: string | null;
  due_date: string | null;
  estimated_hours: number | null;
  order_index: number | null;
  completion_notes: string | null;
  dependencies: string[] | null;
  created_at: string | null;
  updated_at: string | null;
}

export const useOnboarding = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: workflows = [],
    isLoading: workflowsLoading,
    error: workflowsError,
  } = useQuery({
    queryKey: ['onboarding-workflows', workspaceId],
    queryFn: async () => {
      let query = supabase
        .from('hr_onboarding_workflows')
        .select('*')
        .order('created_at', { ascending: false });

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as OnboardingWorkflow[];
    },
    enabled: !!user,
  });

  const activeWorkflows = workflows.filter(w => w.status === 'active' || w.status === 'in_progress');
  const scheduledWorkflows = workflows.filter(w => w.status === 'scheduled' || w.status === 'pending');
  const avgProgress = activeWorkflows.length > 0
    ? Math.round(activeWorkflows.reduce((sum, w) => sum + (w.progress || 0), 0) / activeWorkflows.length)
    : 0;

  const createWorkflowMutation = useMutation({
    mutationFn: async (params: {
      employeeId: string;
      name: string;
      workspaceId: string;
      description?: string;
      startDate?: string;
      targetCompletionDate?: string;
    }) => {
      const { data, error } = await supabase
        .from('hr_onboarding_workflows')
        .insert({
          employee_id: params.employeeId,
          name: params.name,
          workspace_id: params.workspaceId,
          created_by: user!.id,
          description: params.description || null,
          start_date: params.startDate || new Date().toISOString().split('T')[0],
          target_completion_date: params.targetCompletionDate || null,
          status: 'active',
          progress: 0,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-workflows'] });
      toast.success('Onboarding workflow created');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create workflow: ${error.message}`);
    },
  });

  return {
    workflows,
    activeWorkflows,
    scheduledWorkflows,
    avgProgress,
    workflowsLoading,
    workflowsError,
    createWorkflow: createWorkflowMutation.mutateAsync,
    isCreating: createWorkflowMutation.isPending,
  };
};

export const useOnboardingWorkflow = (workflowId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: tasks = [],
    isLoading: tasksLoading,
    error: tasksError,
  } = useQuery({
    queryKey: ['onboarding-tasks', workflowId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hr_onboarding_tasks')
        .select('*')
        .eq('workflow_id', workflowId)
        .order('order_index', { ascending: true });

      if (error) throw error;
      return (data || []) as OnboardingTask[];
    },
    enabled: !!user && !!workflowId,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, status, notes }: { taskId: string; status: string; notes?: string }) => {
      const updateData: Record<string, unknown> = { status };
      if (notes) updateData.completion_notes = notes;
      
      const { error } = await supabase
        .from('hr_onboarding_tasks')
        .update(updateData)
        .eq('id', taskId);

      if (error) throw error;

      // Recalculate workflow progress
      const { data: allTasks } = await supabase
        .from('hr_onboarding_tasks')
        .select('status')
        .eq('workflow_id', workflowId);

      if (allTasks && allTasks.length > 0) {
        const completed = allTasks.filter(t => t.status === 'completed' || t.status === 'done').length;
        const progress = Math.round((completed / allTasks.length) * 100);
        await supabase
          .from('hr_onboarding_workflows')
          .update({ progress })
          .eq('id', workflowId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['onboarding-tasks', workflowId] });
      queryClient.invalidateQueries({ queryKey: ['onboarding-workflows'] });
      toast.success('Task updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update task: ${error.message}`);
    },
  });

  const progress = tasks.length > 0
    ? Math.round(
        (tasks.filter(t => t.status === 'completed' || t.status === 'done').length / tasks.length) * 100
      )
    : 0;

  return {
    tasks,
    tasksLoading,
    tasksError,
    progress,
    updateTask: updateTaskMutation.mutate,
    isUpdating: updateTaskMutation.isPending,
  };
};
