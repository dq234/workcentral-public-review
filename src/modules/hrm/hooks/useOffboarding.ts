import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

// Types
export interface OffboardingCase {
  id: string;
  workspace_id: string;
  employee_id: string;
  initiated_by: string | null;
  initiated_at: string;
  reason: string | null;
  last_day: string | null;
  status: 'open' | 'in_progress' | 'blocked' | 'ready_to_close' | 'closed' | 'cancelled';
  closure_requested_by: string | null;
  closure_requested_at: string | null;
  closed_by: string | null;
  closed_at: string | null;
  closure_note: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  // Joined data
  employee?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    department: string | null;
    position: string | null;
    position_title: string | null;
  };
}

export interface OffboardingTask {
  id: string;
  workspace_id: string;
  case_id: string;
  task_key: string | null;
  title: string;
  description: string | null;
  owner_type: 'role' | 'user';
  owner_role: string | null;
  owner_user_id: string | null;
  due_date: string | null;
  status: 'pending' | 'in_progress' | 'done' | 'skipped' | 'blocked';
  completed_by: string | null;
  completed_at: string | null;
  completion_note: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OffboardingEvent {
  id: string;
  workspace_id: string;
  case_id: string;
  task_id: string | null;
  actor_id: string | null;
  event_type: string;
  event_payload: Record<string, unknown> | null;
  created_at: string;
}

export const useOffboarding = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all offboarding cases
  const {
    data: cases = [],
    isLoading: casesLoading,
    error: casesError,
  } = useQuery({
    queryKey: ['offboarding-cases', workspaceId],
    queryFn: async () => {
      let query = supabase
        .from('offboarding_cases')
        .select(`
          *,
          employee:employees!offboarding_cases_employee_id_fkey (
            id, first_name, last_name, email, department, position, position_title
          )
        `)
        .order('created_at', { ascending: false });

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as OffboardingCase[];
    },
    enabled: !!user,
  });

  // Create offboarding case
  const createCaseMutation = useMutation({
    mutationFn: async ({
      employeeId,
      reason,
      lastDay,
    }: {
      employeeId: string;
      reason?: string;
      lastDay?: string;
    }) => {
      const { data, error } = await supabase.rpc('create_offboarding_case', {
        p_employee_id: employeeId,
        p_reason: reason || null,
        p_last_day: lastDay || null,
      });

      if (error) throw error;
      return data as string;
    },
    onSuccess: (caseId) => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-cases'] });
      toast.success('Offboarding case created successfully');
      return caseId;
    },
    onError: (error: Error) => {
      toast.error(`Failed to create offboarding case: ${error.message}`);
    },
  });

  // Cancel offboarding case
  const cancelCaseMutation = useMutation({
    mutationFn: async ({ caseId, note }: { caseId: string; note?: string }) => {
      const { error } = await supabase.rpc('cancel_offboarding_case', {
        p_case_id: caseId,
        p_note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-cases'] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-events'] });
      toast.success('Offboarding case cancelled');
    },
    onError: (error: Error) => {
      toast.error(`Failed to cancel case: ${error.message}`);
    },
  });

  // Request closure
  const requestClosureMutation = useMutation({
    mutationFn: async ({ caseId, note }: { caseId: string; note?: string }) => {
      const { error } = await supabase.rpc('request_offboarding_closure', {
        p_case_id: caseId,
        p_note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-cases'] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-events'] });
      toast.success('Closure requested');
    },
    onError: (error: Error) => {
      toast.error(`Failed to request closure: ${error.message}`);
    },
  });

  // Close case
  const closeCaseMutation = useMutation({
    mutationFn: async ({
      caseId,
      closureNote,
      forceClose = false,
    }: {
      caseId: string;
      closureNote?: string;
      forceClose?: boolean;
    }) => {
      const { error } = await supabase.rpc('close_offboarding_case', {
        p_case_id: caseId,
        p_closure_note: closureNote || null,
        p_force_close: forceClose,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-cases'] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-events'] });
      toast.success('Offboarding case closed');
    },
    onError: (error: Error) => {
      toast.error(`Failed to close case: ${error.message}`);
    },
  });

  return {
    cases,
    casesLoading,
    casesError,
    createCase: createCaseMutation.mutateAsync,
    cancelCase: cancelCaseMutation.mutate,
    requestClosure: requestClosureMutation.mutate,
    closeCase: closeCaseMutation.mutate,
    isCreating: createCaseMutation.isPending,
    isCancelling: cancelCaseMutation.isPending,
    isClosing: closeCaseMutation.isPending,
  };
};

export const useOffboardingCase = (caseId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch single case with tasks
  const {
    data: caseData,
    isLoading: caseLoading,
    error: caseError,
  } = useQuery({
    queryKey: ['offboarding-case', caseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('offboarding_cases')
        .select(`
          *,
          employee:employees!offboarding_cases_employee_id_fkey (
            id, first_name, last_name, email, department, position, position_title
          )
        `)
        .eq('id', caseId)
        .single();

      if (error) throw error;
      return data as OffboardingCase;
    },
    enabled: !!user && !!caseId,
  });

  // Fetch tasks for case
  const {
    data: tasks = [],
    isLoading: tasksLoading,
    error: tasksError,
  } = useQuery({
    queryKey: ['offboarding-tasks', caseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('offboarding_tasks')
        .select('*')
        .eq('case_id', caseId)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as OffboardingTask[];
    },
    enabled: !!user && !!caseId,
  });

  // Fetch events for case
  const {
    data: events = [],
    isLoading: eventsLoading,
    error: eventsError,
  } = useQuery({
    queryKey: ['offboarding-events', caseId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('offboarding_task_events')
        .select('*')
        .eq('case_id', caseId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as OffboardingEvent[];
    },
    enabled: !!user && !!caseId,
  });

  // Complete task
  const completeTaskMutation = useMutation({
    mutationFn: async ({ taskId, note }: { taskId: string; note?: string }) => {
      const { error } = await supabase.rpc('complete_offboarding_task', {
        p_task_id: taskId,
        p_note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-tasks', caseId] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-events', caseId] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-cases'] });
      toast.success('Task completed');
    },
    onError: (error: Error) => {
      toast.error(`Failed to complete task: ${error.message}`);
    },
  });

  // Skip task
  const skipTaskMutation = useMutation({
    mutationFn: async ({ taskId, note }: { taskId: string; note?: string }) => {
      const { error } = await supabase.rpc('skip_offboarding_task', {
        p_task_id: taskId,
        p_note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-tasks', caseId] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-events', caseId] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-cases'] });
      toast.success('Task skipped');
    },
    onError: (error: Error) => {
      toast.error(`Failed to skip task: ${error.message}`);
    },
  });

  // Update task status
  const updateTaskStatusMutation = useMutation({
    mutationFn: async ({
      taskId,
      status,
      note,
    }: {
      taskId: string;
      status: 'pending' | 'in_progress' | 'blocked';
      note?: string;
    }) => {
      const { error } = await supabase.rpc('update_offboarding_task_status', {
        p_task_id: taskId,
        p_status: status,
        p_note: note || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['offboarding-tasks', caseId] });
      queryClient.invalidateQueries({ queryKey: ['offboarding-events', caseId] });
      toast.success('Task status updated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update task: ${error.message}`);
    },
  });

  // Calculate progress
  const progress = tasks.length > 0
    ? Math.round(
        (tasks.filter((t) => t.status === 'done' || t.status === 'skipped').length /
          tasks.length) *
          100
      )
    : 0;

  // Group tasks by owner role
  const tasksByRole = tasks.reduce((acc, task) => {
    const role = task.owner_role || 'other';
    if (!acc[role]) acc[role] = [];
    acc[role].push(task);
    return acc;
  }, {} as Record<string, OffboardingTask[]>);

  return {
    caseData,
    caseLoading,
    caseError,
    tasks,
    tasksLoading,
    tasksError,
    events,
    eventsLoading,
    eventsError,
    progress,
    tasksByRole,
    completeTask: completeTaskMutation.mutate,
    skipTask: skipTaskMutation.mutate,
    updateTaskStatus: updateTaskStatusMutation.mutate,
    isCompletingTask: completeTaskMutation.isPending,
    isSkippingTask: skipTaskMutation.isPending,
    isUpdatingTask: updateTaskStatusMutation.isPending,
  };
};
