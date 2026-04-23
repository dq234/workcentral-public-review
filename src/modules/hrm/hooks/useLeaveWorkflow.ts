import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

// Types for approval chain configuration
export interface ApprovalChainStep {
  type: 'manager' | 'hr' | 'founder' | 'explicit';
  mode: 'direct_manager' | 'role' | 'explicit_user';
  role?: string;
  user_id?: string;
  required: boolean;
  when?: {
    min_days?: number;
  };
}

export interface ApprovalChainConfig {
  version: number;
  steps: ApprovalChainStep[];
  options: {
    auto_skip_if_missing_approver: boolean;
    require_all_steps: boolean;
  };
}

export interface WorkflowStep {
  id: string;
  workflow_id: string;
  step_index: number;
  step_type: 'manager' | 'hr' | 'founder' | 'explicit';
  required: boolean;
  resolver: Record<string, unknown>;
  approver_user_id: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'skipped';
  decided_by: string | null;
  decided_at: string | null;
  decision_note: string | null;
  created_at: string;
}

export interface Workflow {
  id: string;
  workspace_id: string;
  leave_request_id: string;
  policy_id: string | null;
  policy_rule_id: string | null;
  status: 'pending' | 'in_review' | 'approved' | 'rejected' | 'cancelled';
  current_step_index: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  leave_request_workflow_steps?: WorkflowStep[];
}

export interface WorkflowEvent {
  id: string;
  workflow_id: string;
  actor_id: string | null;
  event_type: string;
  event_payload: Record<string, unknown> | null;
  created_at: string;
}

export interface WorkflowWithDetails extends Workflow {
  leave_requests?: {
    id: string;
    employee_id: string;
    leave_type: string;
    start_date: string;
    end_date: string;
    days_requested: number | null;
    total_days: number | null;
    status: string;
    reason: string | null;
    employees?: {
      id: string;
      first_name: string;
      last_name: string;
      email: string;
      department: string | null;
    };
  };
}

export const useLeaveWorkflow = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch pending workflows for approval inbox
  const { data: pendingWorkflows = [], isLoading: isLoadingWorkflows, refetch: refetchWorkflows } = useQuery({
    queryKey: ['leave_workflows_pending', workspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leave_request_workflows')
        .select(`
          *,
          leave_request_workflow_steps (*),
          leave_requests (
            id, employee_id, leave_type, start_date, end_date, 
            days_requested, total_days, status, reason,
            employees (id, first_name, last_name, email, department)
          )
        `)
        .in('status', ['pending', 'in_review'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as WorkflowWithDetails[];
    },
    enabled: !!user,
  });

  // Fetch workflows where current user is the pending approver
  const { data: myPendingApprovals = [], isLoading: isLoadingMyApprovals } = useQuery({
    queryKey: ['my_pending_approvals', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('leave_request_workflows')
        .select(`
          *,
          leave_request_workflow_steps!inner (*),
          leave_requests (
            id, employee_id, leave_type, start_date, end_date, 
            days_requested, total_days, status, reason,
            employees (id, first_name, last_name, email, department)
          )
        `)
        .eq('leave_request_workflow_steps.approver_user_id', user.id)
        .eq('leave_request_workflow_steps.status', 'pending')
        .in('status', ['pending', 'in_review'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as WorkflowWithDetails[];
    },
    enabled: !!user?.id,
  });

  // Fetch workflow events for audit trail
  const fetchWorkflowEvents = async (workflowId: string): Promise<WorkflowEvent[]> => {
    const { data, error } = await supabase
      .from('leave_request_workflow_events')
      .select('*')
      .eq('workflow_id', workflowId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return (data || []) as WorkflowEvent[];
  };

  // Build workflow for a leave request
  const buildWorkflowMutation = useMutation({
    mutationFn: async (leaveRequestId: string) => {
      const { data, error } = await supabase.rpc('build_leave_request_workflow', {
        p_leave_request_id: leaveRequestId,
      });

      if (error) throw error;
      return data as string;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_workflows_pending'] });
      queryClient.invalidateQueries({ queryKey: ['my_pending_approvals'] });
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
    },
    onError: (error: Error) => {
      toast.error(`Failed to create workflow: ${error.message}`);
    },
  });

  // Approve workflow step
  const approveStepMutation = useMutation({
    mutationFn: async ({ workflowId, note }: { workflowId: string; note?: string }) => {
      const { data, error } = await supabase.rpc('approve_leave_workflow_step', {
        p_workflow_id: workflowId,
        p_note: note || null,
      });

      if (error) throw error;
      return data as { success: boolean; workflow_status?: string; error?: string };
    },
    onSuccess: (result) => {
      if (result.success) {
        toast.success(
          result.workflow_status === 'approved' 
            ? 'Leave request fully approved!' 
            : 'Step approved, moving to next approver'
        );
        queryClient.invalidateQueries({ queryKey: ['leave_workflows_pending'] });
        queryClient.invalidateQueries({ queryKey: ['my_pending_approvals'] });
        queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
      } else {
        toast.error(result.error || 'Failed to approve step');
      }
    },
    onError: (error: Error) => {
      toast.error(`Approval failed: ${error.message}`);
    },
  });

  // Reject workflow step
  const rejectStepMutation = useMutation({
    mutationFn: async ({ workflowId, note }: { workflowId: string; note?: string }) => {
      const { data, error } = await supabase.rpc('reject_leave_workflow_step', {
        p_workflow_id: workflowId,
        p_note: note || null,
      });

      if (error) throw error;
      return data as { success: boolean; workflow_status?: string; error?: string };
    },
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Leave request rejected');
        queryClient.invalidateQueries({ queryKey: ['leave_workflows_pending'] });
        queryClient.invalidateQueries({ queryKey: ['my_pending_approvals'] });
        queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
      } else {
        toast.error(result.error || 'Failed to reject');
      }
    },
    onError: (error: Error) => {
      toast.error(`Rejection failed: ${error.message}`);
    },
  });

  // Get current approver for a workflow
  const getCurrentApprover = async (workflowId: string): Promise<string | null> => {
    const { data, error } = await supabase.rpc('get_current_leave_approver', {
      p_workflow_id: workflowId,
    });

    if (error) return null;
    return data as string | null;
  };

  return {
    pendingWorkflows,
    myPendingApprovals,
    isLoading: isLoadingWorkflows || isLoadingMyApprovals,
    isApproving: approveStepMutation.isPending,
    isRejecting: rejectStepMutation.isPending,
    buildWorkflow: buildWorkflowMutation.mutateAsync,
    approveStep: (workflowId: string, note?: string) => 
      approveStepMutation.mutate({ workflowId, note }),
    rejectStep: (workflowId: string, note?: string) => 
      rejectStepMutation.mutate({ workflowId, note }),
    fetchWorkflowEvents,
    getCurrentApprover,
    refetch: refetchWorkflows,
  };
};

// Helper function to create default approval chain
export const createDefaultApprovalChain = (): ApprovalChainConfig => ({
  version: 1,
  steps: [
    { type: 'manager', mode: 'direct_manager', required: true },
  ],
  options: {
    auto_skip_if_missing_approver: true,
    require_all_steps: true,
  },
});

// Helper to validate approval chain
export const validateApprovalChain = (chain: ApprovalChainConfig): string[] => {
  const errors: string[] = [];
  
  if (!chain.steps || chain.steps.length === 0) {
    errors.push('At least one approval step is required');
  }
  
  chain.steps?.forEach((step, index) => {
    if (!['manager', 'hr', 'founder', 'explicit'].includes(step.type)) {
      errors.push(`Step ${index + 1}: Invalid step type`);
    }
    if (step.type === 'explicit' && !step.user_id) {
      errors.push(`Step ${index + 1}: Explicit approver requires a user ID`);
    }
  });
  
  return errors;
};
