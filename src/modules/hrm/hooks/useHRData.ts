import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Employee, AttendanceRecord, LeaveRequest, PerformanceReview, PayrollRecord } from '../types';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useHRData = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch employees from database
  const { data: employees = [], isLoading: employeesLoading } = useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as any[];
    },
    enabled: !!user,
  });

  // Fetch attendance records
  const { data: attendanceRecords = [], isLoading: attendanceLoading } = useQuery({
    queryKey: ['attendance_records'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance_records')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as any[];
    },
    enabled: !!user,
  });

  // Fetch leave requests
  const { data: leaveRequests = [], isLoading: leaveLoading } = useQuery({
    queryKey: ['leave_requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('leave_requests')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as any[];
    },
    enabled: !!user,
  });

  // Fetch performance reviews
  const { data: performanceReviews = [], isLoading: reviewsLoading } = useQuery({
    queryKey: ['performance_reviews'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('performance_reviews')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as any[];
    },
    enabled: !!user,
  });

  // Fetch payroll records
  const { data: payrollRecords = [], isLoading: payrollLoading } = useQuery({
    queryKey: ['payroll_records'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payroll_records')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as any[];
    },
    enabled: !!user,
  });

  const isLoading = employeesLoading || attendanceLoading || leaveLoading || reviewsLoading || payrollLoading;

  // Clock in/out mutation — uses SECURITY DEFINER RPCs (server-enforced identity)
  const clockInOutMutation = useMutation({
    mutationFn: async ({ type }: { employeeId?: string; type: 'clock_in' | 'clock_out' }) => {
      const rpcName = type === 'clock_in' ? 'rpc_staff_clock_in' : 'rpc_staff_clock_out';
      const { data, error } = await supabase.rpc(rpcName, {
        p_workspace_id: null,
        p_source: 'hrm_module',
      });

      if (error) throw error;

      const result = data as any;
      if (!result?.ok) {
        throw new Error(result?.message || `${type} failed`);
      }
      return result;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance_records'] });
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      queryClient.invalidateQueries({ queryKey: ['todays-attendance'] });
      queryClient.invalidateQueries({ queryKey: ['current-employee'] });
      toast.success(variables.type === 'clock_in' ? 'Clocked in successfully' : 'Clocked out successfully');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to record attendance');
    },
  });

  const clockInOut = (employeeId: string, type: 'clock_in' | 'clock_out') => {
    // employeeId param kept for API compatibility but is ignored — server derives identity
    clockInOutMutation.mutate({ employeeId, type });
  };

  // Submit leave request mutation - now with workflow integration
  const submitLeaveRequestMutation = useMutation({
    mutationFn: async (request: Partial<LeaveRequest>) => {
      // Get user's workspace ID from profiles
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      const { data, error } = await supabase
        .from('leave_requests')
        .insert({
          employee_id: request.employee_id,
          workspace_id: profile?.workspace_id || '',
          leave_type: request.leave_type,
          start_date: request.start_date,
          end_date: request.end_date,
          days_requested: request.days_requested,
          reason: request.reason,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      // Build approval workflow for the new request (Sprint 1.5 integration)
      try {
        await supabase.rpc('build_leave_request_workflow', {
          p_leave_request_id: data.id,
        });
      } catch (workflowError) {
        // Log but don't fail - workflow creation is enhancement, not blocker
        console.warn('Failed to create approval workflow:', workflowError);
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave-workflows'] });
      toast.success('Leave request submitted for approval');
    },
    onError: (error: any) => {
      toast.error(`Failed to submit leave request: ${error.message}`);
    },
  });

  const submitLeaveRequest = (request: Partial<LeaveRequest>) => {
    submitLeaveRequestMutation.mutate(request);
  };

  // Approve leave request mutation - NOW USES WORKFLOW SYSTEM (NO BYPASS)
  const approveLeaveRequestMutation = useMutation({
    mutationFn: async ({ requestId, reviewNotes }: { requestId: string; reviewNotes?: string }) => {
      // First, ensure workflow exists for this request
      let workflowId: string | null = null;
      
      // Check if workflow already exists
      const { data: existingWorkflow } = await supabase
        .from('leave_request_workflows')
        .select('id')
        .eq('leave_request_id', requestId)
        .single();
      
      if (existingWorkflow) {
        workflowId = existingWorkflow.id;
      } else {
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
        p_note: reviewNotes || null,
      });

      if (error) throw error;
      
      const response = result as { success: boolean; error?: string; workflow_status?: string };
      if (!response.success) {
        throw new Error(response.error || 'Approval failed');
      }
      
      return response;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave_workflows_pending'] });
      queryClient.invalidateQueries({ queryKey: ['my_pending_approvals'] });
      
      const response = result as { workflow_status?: string };
      if (response.workflow_status === 'approved') {
        toast.success('Leave request fully approved');
      } else {
        toast.success('Step approved, moving to next approver');
      }
    },
    onError: (error: any) => {
      toast.error(`Failed to approve leave request: ${error.message}`);
    },
  });

  // Reject leave request mutation - NOW USES WORKFLOW SYSTEM (NO BYPASS)
  const rejectLeaveRequestMutation = useMutation({
    mutationFn: async ({ requestId, reviewNotes }: { requestId: string; reviewNotes?: string }) => {
      // First, ensure workflow exists for this request
      let workflowId: string | null = null;
      
      // Check if workflow already exists
      const { data: existingWorkflow } = await supabase
        .from('leave_request_workflows')
        .select('id')
        .eq('leave_request_id', requestId)
        .single();
      
      if (existingWorkflow) {
        workflowId = existingWorkflow.id;
      } else {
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
        p_note: reviewNotes || null,
      });

      if (error) throw error;
      
      const response = result as { success: boolean; error?: string };
      if (!response.success) {
        throw new Error(response.error || 'Rejection failed');
      }
      
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
      queryClient.invalidateQueries({ queryKey: ['leave_workflows_pending'] });
      queryClient.invalidateQueries({ queryKey: ['my_pending_approvals'] });
      toast.success('Leave request rejected');
    },
    onError: (error: any) => {
      toast.error(`Failed to reject leave request: ${error.message}`);
    },
  });

  const approveLeaveRequest = (requestId: string, reviewNotes?: string) => {
    approveLeaveRequestMutation.mutate({ requestId, reviewNotes });
  };

  const rejectLeaveRequest = (requestId: string, reviewNotes?: string) => {
    rejectLeaveRequestMutation.mutate({ requestId, reviewNotes });
  };

  const refetch = () => {
    queryClient.invalidateQueries({ queryKey: ['employees'] });
    queryClient.invalidateQueries({ queryKey: ['attendance_records'] });
    queryClient.invalidateQueries({ queryKey: ['leave_requests'] });
    queryClient.invalidateQueries({ queryKey: ['performance_reviews'] });
    queryClient.invalidateQueries({ queryKey: ['payroll_records'] });
  };

  return {
    employees,
    attendanceRecords,
    leaveRequests,
    performanceReviews,
    payrollRecords,
    isLoading,
    isSubmitting: clockInOutMutation.isPending || submitLeaveRequestMutation.isPending || 
                  approveLeaveRequestMutation.isPending || rejectLeaveRequestMutation.isPending,
    clockInOut,
    submitLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    refetch,
  };
};