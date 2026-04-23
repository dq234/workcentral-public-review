import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

// Types for leave balance admin
export interface LeaveBalanceAdjustment {
  id: string;
  workspace_id: string;
  employee_id: string;
  leave_type: string;
  adjustment_amount: number;
  reason: string;
  requested_by: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'applied' | 'void';
  approved_by: string | null;
  approved_at: string | null;
  applied_at: string | null;
  metadata: any | null;
  created_at: string;
  updated_at: string;
}

export interface LeaveBalanceAdjustmentEvent {
  id: string;
  workspace_id: string;
  adjustment_id: string;
  actor_id: string | null;
  event_type: 'created' | 'approved' | 'rejected' | 'applied' | 'voided';
  event_note: string | null;
  event_payload: any | null;
  created_at: string;
}

export interface LeaveBalanceWithEmployee {
  id: string;
  employee_id: string;
  workspace_id: string;
  leave_type: string;
  annual_entitlement: number;
  used_days: number;
  pending_days: number;
  carried_over: number;
  year: number;
  employee?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    department: string;
    position: string;
  };
}

export interface CreateAdjustmentInput {
  employee_id: string;
  leave_type: string;
  adjustment_amount: number;
  reason: string;
  workspace_id: string;
}

export const useLeaveBalanceAdmin = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all leave balances with employee details
  const {
    data: balances = [],
    isLoading: balancesLoading,
    refetch: refetchBalances
  } = useQuery({
    queryKey: ['admin_leave_balances', workspaceId],
    queryFn: async () => {
      let query = supabase
        .from('leave_balances')
        .select(`
          *,
          employee:employees(id, first_name, last_name, email, department, position)
        `)
        .order('updated_at', { ascending: false });

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as LeaveBalanceWithEmployee[];
    },
    enabled: !!user,
  });

  // Fetch all adjustments
  const {
    data: adjustments = [],
    isLoading: adjustmentsLoading,
    refetch: refetchAdjustments
  } = useQuery({
    queryKey: ['leave_balance_adjustments', workspaceId],
    queryFn: async () => {
      let query = supabase
        .from('leave_balance_adjustments')
        .select(`
          *,
          employee:employees(id, first_name, last_name, email)
        `)
        .order('created_at', { ascending: false });

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as (LeaveBalanceAdjustment & { employee: any })[];
    },
    enabled: !!user,
  });

  // Fetch adjustment events for a specific adjustment
  const fetchAdjustmentEvents = async (adjustmentId: string) => {
    const { data, error } = await supabase
      .from('leave_balance_adjustment_events')
      .select('*')
      .eq('adjustment_id', adjustmentId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data as LeaveBalanceAdjustmentEvent[];
  };

  // Create adjustment request
  const createAdjustmentMutation = useMutation({
    mutationFn: async (input: CreateAdjustmentInput) => {
      const { data, error } = await supabase
        .from('leave_balance_adjustments')
        .insert({
          ...input,
          requested_by: user?.id,
          status: 'pending',
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_balance_adjustments'] });
      toast.success('Adjustment request submitted');
    },
    onError: (error: any) => {
      toast.error(`Failed to create adjustment: ${error.message}`);
    },
  });

  // Approve adjustment
  const approveAdjustmentMutation = useMutation({
    mutationFn: async ({ id, note }: { id: string; note?: string }) => {
      // Update adjustment status
      const { error: updateError } = await supabase
        .from('leave_balance_adjustments')
        .update({
          status: 'approved',
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Get adjustment for workspace_id
      const { data: adjustment } = await supabase
        .from('leave_balance_adjustments')
        .select('workspace_id')
        .eq('id', id)
        .single();

      // Log approved event
      await supabase
        .from('leave_balance_adjustment_events')
        .insert({
          adjustment_id: id,
          workspace_id: adjustment?.workspace_id,
          actor_id: user?.id,
          event_type: 'approved',
          event_note: note || 'Adjustment approved',
        });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_balance_adjustments'] });
      toast.success('Adjustment approved');
    },
    onError: (error: any) => {
      toast.error(`Failed to approve adjustment: ${error.message}`);
    },
  });

  // Reject adjustment
  const rejectAdjustmentMutation = useMutation({
    mutationFn: async ({ id, note }: { id: string; note?: string }) => {
      const { error: updateError } = await supabase
        .from('leave_balance_adjustments')
        .update({
          status: 'rejected',
          approved_by: user?.id,
          approved_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Get adjustment for workspace_id
      const { data: adjustment } = await supabase
        .from('leave_balance_adjustments')
        .select('workspace_id')
        .eq('id', id)
        .single();

      // Log rejected event
      await supabase
        .from('leave_balance_adjustment_events')
        .insert({
          adjustment_id: id,
          workspace_id: adjustment?.workspace_id,
          actor_id: user?.id,
          event_type: 'rejected',
          event_note: note || 'Adjustment rejected',
        });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_balance_adjustments'] });
      toast.success('Adjustment rejected');
    },
    onError: (error: any) => {
      toast.error(`Failed to reject adjustment: ${error.message}`);
    },
  });

  // Apply approved adjustment (calls DB function)
  const applyAdjustmentMutation = useMutation({
    mutationFn: async (adjustmentId: string) => {
      const { data, error } = await supabase.rpc('apply_leave_balance_adjustment', {
        p_adjustment_id: adjustmentId,
      });

      if (error) throw error;
      
      const result = data as { success: boolean; error?: string };
      if (!result.success) {
        throw new Error(result.error || 'Failed to apply adjustment');
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_balance_adjustments'] });
      queryClient.invalidateQueries({ queryKey: ['admin_leave_balances'] });
      queryClient.invalidateQueries({ queryKey: ['leave_balances'] });
      toast.success('Adjustment applied to balance');
    },
    onError: (error: any) => {
      toast.error(`Failed to apply adjustment: ${error.message}`);
    },
  });

  // Void adjustment
  const voidAdjustmentMutation = useMutation({
    mutationFn: async ({ id, note }: { id: string; note?: string }) => {
      const { error: updateError } = await supabase
        .from('leave_balance_adjustments')
        .update({ status: 'void' })
        .eq('id', id);

      if (updateError) throw updateError;

      // Get adjustment for workspace_id
      const { data: adjustment } = await supabase
        .from('leave_balance_adjustments')
        .select('workspace_id')
        .eq('id', id)
        .single();

      // Log voided event
      await supabase
        .from('leave_balance_adjustment_events')
        .insert({
          adjustment_id: id,
          workspace_id: adjustment?.workspace_id,
          actor_id: user?.id,
          event_type: 'voided',
          event_note: note || 'Adjustment voided',
        });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_balance_adjustments'] });
      toast.success('Adjustment voided');
    },
    onError: (error: any) => {
      toast.error(`Failed to void adjustment: ${error.message}`);
    },
  });

  // Stats
  const pendingCount = adjustments.filter(a => a.status === 'pending').length;
  const approvedCount = adjustments.filter(a => a.status === 'approved').length;
  const appliedCount = adjustments.filter(a => a.status === 'applied').length;

  return {
    balances,
    adjustments,
    isLoading: balancesLoading || adjustmentsLoading,
    refetch: () => {
      refetchBalances();
      refetchAdjustments();
    },
    fetchAdjustmentEvents,
    createAdjustment: createAdjustmentMutation.mutate,
    approveAdjustment: approveAdjustmentMutation.mutate,
    rejectAdjustment: rejectAdjustmentMutation.mutate,
    applyAdjustment: applyAdjustmentMutation.mutate,
    voidAdjustment: voidAdjustmentMutation.mutate,
    isCreating: createAdjustmentMutation.isPending,
    isApproving: approveAdjustmentMutation.isPending,
    isApplying: applyAdjustmentMutation.isPending,
    pendingCount,
    approvedCount,
    appliedCount,
  };
};
