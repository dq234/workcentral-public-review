import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useComprehensiveHR = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['comprehensive_hr_data'],
    queryFn: async () => {
      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('No workspace found');
      }

      // Get comprehensive HR metrics
      const { data: metrics, error: metricsError } = await supabase
        .rpc('calculate_hr_metrics', { p_workspace_id: profile.workspace_id });

      if (metricsError) throw metricsError;

      // Get all HR-related data in parallel
      const [
        { data: employees },
        { data: attendanceRecords },
        { data: leaveRequests },
        { data: performanceReviews },
        { data: payrollRecords },
        { data: hrNotifications },
        { data: hrDocuments },
        { data: onboardingWorkflows },
        { data: trainingPrograms },
        { data: trainingEnrollments },
        { data: hrGoals }
      ] = await Promise.all([
        supabase
          .from('employees')
          .select('*')
          .eq('workspace_id', profile.workspace_id),
        
        supabase
          .from('attendance_records')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false })
          .limit(100),
        
        supabase
          .from('leave_requests')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('performance_reviews')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('payroll_records')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),

        supabase
          .from('hr_notifications')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),

        supabase
          .from('hr_documents')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),

        supabase
          .from('hr_onboarding_workflows')
          .select(`
            *,
            hr_onboarding_tasks(*)
          `)
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),

        supabase
          .from('hr_training_programs')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),

        supabase
          .from('hr_training_enrollments')
          .select(`
            *,
            hr_training_programs(title, category, level)
          `)
          .order('created_at', { ascending: false }),

        supabase
          .from('hr_goals')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false })
      ]);

      const departments = [
        { id: '1', name: 'Human Resources' },
        { id: '2', name: 'Engineering' },
        { id: '3', name: 'Sales' },
        { id: '4', name: 'Marketing' },
        { id: '5', name: 'Finance' }
      ];

      return {
        metrics: metrics || {},
        employees: employees || [],
        departments,
        attendanceRecords: attendanceRecords || [],
        leaveRequests: leaveRequests || [],
        performanceReviews: performanceReviews || [],
        payrollRecords: payrollRecords || [],
        hrNotifications: hrNotifications || [],
        hrDocuments: hrDocuments || [],
        onboardingWorkflows: onboardingWorkflows || [],
        trainingPrograms: trainingPrograms || [],
        trainingEnrollments: trainingEnrollments || [],
        hrGoals: hrGoals || [],
        workspaceId: profile.workspace_id
      };
    },
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000,
    retry: 3,
    retryDelay: 1000,
  });

  const createEmployeeMutation = useMutation({
    mutationFn: async (employeeData: any) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      const { data, error } = await supabase
        .from('employees')
        .insert({
          ...employeeData,
          workspace_id: profile?.workspace_id
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comprehensive_hr_data'] });
      toast.success('Employee created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create employee');
    }
  });

  const createLeaveRequestMutation = useMutation({
    mutationFn: async (leaveData: any) => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      const { data, error } = await supabase
        .from('leave_requests')
        .insert({
          ...leaveData,
          workspace_id: profile?.workspace_id
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comprehensive_hr_data'] });
      toast.success('Leave request created successfully');
    },
    onError: () => {
      toast.error('Failed to create leave request');
    }
  });

  const updateLeaveRequestMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from('leave_requests')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comprehensive_hr_data'] });
      toast.success('Leave request updated successfully');
    },
    onError: () => {
      toast.error('Failed to update leave request');
    }
  });

  return {
    ...query.data,
    isLoading: query.isLoading,
    error: query.error,
    createEmployee: createEmployeeMutation.mutate,
    isCreatingEmployee: createEmployeeMutation.isPending,
    createLeaveRequest: createLeaveRequestMutation.mutate,
    isCreatingLeaveRequest: createLeaveRequestMutation.isPending,
    updateLeaveRequest: updateLeaveRequestMutation.mutate,
    isUpdatingLeaveRequest: updateLeaveRequestMutation.isPending,
    getPendingLeaveRequests: () => query.data?.leaveRequests?.filter(req => req.status === 'pending') || [],
    getOverdueReviews: () => query.data?.performanceReviews?.filter(review => 
      review.review_period_end && new Date(review.review_period_end) < new Date() && review.review_status !== 'completed'
    ) || []
  };
};