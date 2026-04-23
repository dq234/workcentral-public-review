/**
 * useStaffClockRpc — Calls SECURITY DEFINER RPCs for attendance clock in/out.
 * No client-trust inserts. Server derives identity from auth.uid().
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface ClockRpcResult {
  ok: boolean;
  action?: 'clock_in' | 'clock_out';
  session_id?: string;
  clock_in?: string;
  clock_out?: string;
  duration_minutes?: number;
  error?: string;
  message?: string;
}

const FRIENDLY_ERRORS: Record<string, string> = {
  not_authenticated: 'Session expired. Please sign in again.',
  already_clocked_in: "You're already clocked in. Clock out first.",
  not_clocked_in: "You're not clocked in yet.",
  not_workspace_member: 'You are not a member of this workspace.',
  no_workspace: 'No workspace found for your account.',
  employee_not_found: 'No employee profile found. Clock in first to create one.',
};

export const useStaffClockIn = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (workspaceId?: string): Promise<ClockRpcResult> => {
      const { data, error } = await supabase.rpc('rpc_staff_clock_in', {
        p_workspace_id: workspaceId ?? null,
        p_source: 'internal_portal',
      });

      if (error) throw error;

      const result = data as unknown as ClockRpcResult;
      if (!result.ok) {
        const msg = FRIENDLY_ERRORS[result.error || ''] || result.message || 'Clock-in failed.';
        throw new Error(msg);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      queryClient.invalidateQueries({ queryKey: ['todays-attendance'] });
      queryClient.invalidateQueries({ queryKey: ['current-employee'] });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });
};

export const useStaffClockOut = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (workspaceId?: string): Promise<ClockRpcResult> => {
      const { data, error } = await supabase.rpc('rpc_staff_clock_out', {
        p_workspace_id: workspaceId ?? null,
        p_source: 'internal_portal',
      });

      if (error) throw error;

      const result = data as unknown as ClockRpcResult;
      if (!result.ok) {
        const msg = FRIENDLY_ERRORS[result.error || ''] || result.message || 'Clock-out failed.';
        throw new Error(msg);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      queryClient.invalidateQueries({ queryKey: ['todays-attendance'] });
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });
};
