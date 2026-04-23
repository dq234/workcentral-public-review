import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

// ===================================================================
// DB-BACKED HOOKS FOR TOOLS HR - Uses canonical tables
// ===================================================================

export interface LeaveRequestDisplay {
  id: string;
  employee_id: string;
  employee_name: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  days_requested: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reason?: string;
  created_at: string;
  approved_by?: string;
}

export interface LeaveBalance {
  id: string;
  employee_id: string;
  employee_name: string;
  leave_type: string;
  annual_entitlement: number;
  used_days: number;
  pending_days: number;
  available: number;
}

export interface HRSummary {
  totalEmployees: number;
  activeEmployees: number;
  pendingLeaveRequests: number;
  approvedThisMonth: number;
  departmentBreakdown: Record<string, number>;
}

/**
 * Hook to fetch leave requests with employee info from canonical tables
 */
export const useToolsLeaveRequests = (filters?: { status?: string; leaveType?: string }) => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['tools-leave-requests', filters],
    queryFn: async () => {
      let query = supabase
        .from('leave_requests')
        .select(`
          id,
          employee_id,
          leave_type,
          start_date,
          end_date,
          days_requested,
          total_days,
          status,
          reason,
          created_at,
          approved_by,
          employees!leave_requests_employee_id_fkey (
            id,
            first_name,
            last_name
          )
        `)
        .order('created_at', { ascending: false })
        .limit(100);

      // Apply status filter if provided (cast to proper type)
      if (filters?.status && filters.status !== 'all') {
        const statusValue = filters.status as 'pending' | 'approved' | 'rejected' | 'cancelled';
        query = query.eq('status', statusValue);
      }

      if (filters?.leaveType && filters.leaveType !== 'all') {
        query = query.eq('leave_type', filters.leaveType);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching leave requests:', error);
        throw error;
      }

      // Map to display format
      const requests: LeaveRequestDisplay[] = (data || []).map((lr: any) => ({
        id: lr.id,
        employee_id: lr.employee_id,
        employee_name: lr.employees
          ? `${lr.employees.first_name} ${lr.employees.last_name}`.trim()
          : 'Unknown Employee',
        leave_type: lr.leave_type,
        start_date: lr.start_date,
        end_date: lr.end_date,
        days_requested: lr.days_requested || lr.total_days || 1,
        status: lr.status || 'pending',
        reason: lr.reason,
        created_at: lr.created_at,
        approved_by: lr.approved_by,
      }));

      return requests;
    },
    enabled: !!user,
  });
};

/**
 * Hook to fetch leave balances from canonical table
 */
export const useToolsLeaveBalances = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['tools-leave-balances'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leave_balances')
        .select(`
          id,
          employee_id,
          leave_type,
          annual_entitlement,
          used_days,
          pending_days,
          year,
          employees!leave_balances_employee_id_fkey (
            id,
            first_name,
            last_name
          )
        `)
        .eq('year', new Date().getFullYear())
        .order('leave_type');

      if (error) {
        console.error('Error fetching leave balances:', error);
        throw error;
      }

      const balances: LeaveBalance[] = (data || []).map((lb: any) => ({
        id: lb.id,
        employee_id: lb.employee_id,
        employee_name: lb.employees
          ? `${lb.employees.first_name} ${lb.employees.last_name}`.trim()
          : 'Unknown Employee',
        leave_type: lb.leave_type,
        annual_entitlement: lb.annual_entitlement,
        used_days: lb.used_days,
        pending_days: lb.pending_days,
        available: lb.annual_entitlement - lb.used_days - lb.pending_days,
      }));

      return balances;
    },
    enabled: !!user,
  });
};

/**
 * Hook to get HR summary statistics from canonical tables
 */
export const useToolsHRSummary = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['tools-hr-summary'],
    queryFn: async () => {
      // Fetch employees
      const { data: employees, error: empError } = await supabase
        .from('employees')
        .select('id, department, employment_status');

      if (empError) throw empError;

      // Fetch pending leave requests
      const { count: pendingCount } = await supabase
        .from('leave_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending');

      // Fetch approved this month
      const startOfMonth = new Date();
      startOfMonth.setDate(1);
      startOfMonth.setHours(0, 0, 0, 0);

      const { count: approvedThisMonth } = await supabase
        .from('leave_requests')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'approved')
        .gte('updated_at', startOfMonth.toISOString());

      const empList = employees || [];

      const departmentBreakdown = empList.reduce((acc, emp) => {
        const dept = emp.department || 'General';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Count active employees (status not terminated or on_leave)
      const activeEmployees = empList.filter(emp => {
        const status = (emp.employment_status as string | null)?.toLowerCase();
        return !status || (status !== 'terminated' && status !== 'on_leave' && status !== 'suspended');
      }).length;

      const summary: HRSummary = {
        totalEmployees: empList.length,
        activeEmployees,
        pendingLeaveRequests: pendingCount || 0,
        approvedThisMonth: approvedThisMonth || 0,
        departmentBreakdown,
      };

      return summary;
    },
    enabled: !!user,
  });
};

/**
 * Mutation to approve leave request via workflow system
 */
export const useApproveLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, notes }: { requestId: string; notes?: string }) => {
      // Check if workflow exists
      const { data: existingWorkflow } = await supabase
        .from('leave_request_workflows')
        .select('id')
        .eq('leave_request_id', requestId)
        .single();

      let workflowId = existingWorkflow?.id;

      if (!workflowId) {
        // Build workflow if it doesn't exist
        const { data: newWorkflowId, error: buildError } = await supabase.rpc('build_leave_request_workflow', {
          p_leave_request_id: requestId,
        });

        if (buildError) throw buildError;
        workflowId = newWorkflowId;
      }

      if (!workflowId) {
        throw new Error('Failed to get or create workflow for leave request');
      }

      // Approve through workflow system
      const { data: result, error } = await supabase.rpc('approve_leave_workflow_step', {
        p_workflow_id: workflowId,
        p_note: notes || null,
      });

      if (error) throw error;

      const response = result as { success: boolean; error?: string; workflow_status?: string };
      if (!response.success) {
        throw new Error(response.error || 'Approval failed');
      }

      return response;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['tools-leave-requests'] });
      queryClient.invalidateQueries({ queryKey: ['tools-hr-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });

      const response = result as { workflow_status?: string };
      if (response.workflow_status === 'approved') {
        toast.success('Leave request fully approved');
      } else {
        toast.success('Step approved, moving to next approver');
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to approve: ${error.message}`);
    },
  });
};

/**
 * Mutation to reject leave request via workflow system
 */
export const useRejectLeaveRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, notes }: { requestId: string; notes?: string }) => {
      // Check if workflow exists
      const { data: existingWorkflow } = await supabase
        .from('leave_request_workflows')
        .select('id')
        .eq('leave_request_id', requestId)
        .single();

      let workflowId = existingWorkflow?.id;

      if (!workflowId) {
        // Build workflow if it doesn't exist
        const { data: newWorkflowId, error: buildError } = await supabase.rpc('build_leave_request_workflow', {
          p_leave_request_id: requestId,
        });

        if (buildError) throw buildError;
        workflowId = newWorkflowId;
      }

      if (!workflowId) {
        throw new Error('Failed to get or create workflow for leave request');
      }

      // Reject through workflow system
      const { data: result, error } = await supabase.rpc('reject_leave_workflow_step', {
        p_workflow_id: workflowId,
        p_note: notes || null,
      });

      if (error) throw error;

      const response = result as { success: boolean; error?: string };
      if (!response.success) {
        throw new Error(response.error || 'Rejection failed');
      }

      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tools-leave-requests'] });
      queryClient.invalidateQueries({ queryKey: ['tools-hr-summary'] });
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
      toast.success('Leave request rejected');
    },
    onError: (error: any) => {
      toast.error(`Failed to reject: ${error.message}`);
    },
  });
};
