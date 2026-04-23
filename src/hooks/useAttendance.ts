import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useWorkspace } from '@/hooks/useWorkspace';

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  workspace_id: string;
  check_in: string | null;
  check_out: string | null;
  break_duration: string | null;
  total_hours: number | null;
  notes: string | null;
  location: any | null;
  ip_address?: string | null;
  ip_verified?: boolean;
  mode?: 'hub' | 'remote';
  verification_meta?: any | null;
  lateness_minutes?: number | null;
  status?: 'active' | 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  employee?: {
    id: string;
    user_id: string;
    first_name: string;
    last_name: string;
    email: string;
    department: string;
    position: string;
  };
  computed_status?: 'present' | 'late' | 'absent' | 'wfh' | 'weekend' | 'holiday' | 'halfDay';
  work_hours?: number;
}

export interface AttendanceFilters {
  employee_id?: string;
  start_date?: string;
  end_date?: string;
  department?: string;
}

export interface AttendanceStats {
  present: number;
  absent: number;
  late: number;
  onLeave: number;
  total: number;
  averageWorkHours: number;
  attendanceRate: number;
}

export type ClockMode = 'hub' | 'remote';

export interface ClockInResult {
  success: boolean;
  action: string;
  record_id?: string;
  ip_verified?: boolean;
  mode?: ClockMode;
  status?: string;
  lateness_minutes?: number;
  message?: string;
  error?: string;
}

// Get attendance records with optional filters
export const useAttendanceRecords = (filters?: AttendanceFilters) => {
  return useQuery({
    queryKey: ['attendance-records', filters],
    queryFn: async () => {
      let query = supabase
        .from('attendance_records')
        .select(`
          *,
          employee:employees(
            id,
            user_id,
            first_name,
            last_name,
            email,
            department,
            position
          )
        `)
        .order('created_at', { ascending: false });

      if (filters?.employee_id) {
        query = query.eq('employee_id', filters.employee_id);
      }
      if (filters?.start_date) {
        query = query.gte('created_at', filters.start_date);
      }
      if (filters?.end_date) {
        query = query.lte('created_at', filters.end_date);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching attendance records:', error);
        throw error;
      }

      return data?.map(record => ({
        ...record,
        computed_status: calculateAttendanceStatus(record),
        work_hours: calculateWorkHours(record)
      })) || [];
    },
  });
};

// Get employees for attendance tracking
export const useEmployees = () => {
  return useQuery({
    queryKey: ['employees'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('first_name');

      if (error) {
        console.error('Error fetching employees:', error);
        throw error;
      }

      return data || [];
    },
  });
};

// Secure clock in/out via edge function
export const useSecureClockInOut = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();

  return useMutation({
    mutationFn: async ({ 
      employee_id, 
      action, 
      mode = 'hub',
      location, 
      notes 
    }: { 
      employee_id: string; 
      action: 'check_in' | 'check_out'; 
      mode?: ClockMode;
      location?: { latitude?: number; longitude?: number }; 
      notes?: string; 
    }): Promise<ClockInResult> => {
      if (!activeWorkspace?.id) {
        throw new Error('No active workspace selected');
      }

      const { data, error } = await supabase.functions.invoke('attendance-clock', {
        body: {
          action,
          employee_id,
          workspace_id: activeWorkspace.id,
          mode,
          location,
          notes,
        },
      });

      if (error) {
        console.error('Clock function error:', error);
        throw new Error(error.message || 'Failed to record attendance');
      }

      // Handle IP_NOT_ALLOWED response
      if (data?.error === 'IP_NOT_ALLOWED') {
        return {
          success: false,
          action,
          error: 'IP_NOT_ALLOWED',
          message: data.message,
          mode: data.mode,
        };
      }

      if (!data?.success) {
        throw new Error(data?.error || data?.message || 'Clock operation failed');
      }

      return data as ClockInResult;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      
      if (data.success) {
        if (data.status === 'pending') {
          toast.info(data.message || 'Check-in pending manager approval');
        } else {
          toast.success(
            variables.action === 'check_in' 
              ? 'Successfully checked in' 
              : 'Successfully checked out'
          );
        }
      }
    },
    onError: (error: Error) => {
      console.error('Clock in/out error:', error);
      toast.error(error.message || 'Failed to record attendance');
    },
  });
};

/**
 * @deprecated Use useSecureClockInOut instead. This legacy hook bypasses IP gating.
 * Will be removed in a future release.
 */
export const useClockInOut = () => {
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  
  // Deprecation warning in development
  if (import.meta.env.DEV) {
    console.warn(
      '[DEPRECATED] useClockInOut is deprecated. Use useSecureClockInOut for IP-gated attendance.'
    );
  }

  return useMutation({
    mutationFn: async ({ 
      employee_id, 
      action, 
      location, 
      notes 
    }: { 
      employee_id: string; 
      action: 'check_in' | 'check_out'; 
      location?: any; 
      notes?: string; 
    }) => {
      const now = new Date().toISOString();
      const workspaceId = activeWorkspace?.id;

      if (!workspaceId) {
        throw new Error('No active workspace selected');
      }
      
      if (action === 'check_in') {
        const { data, error } = await supabase
          .from('attendance_records')
          .insert({
            employee_id,
            workspace_id: workspaceId,
            check_in: now,
            location,
            notes,
            mode: 'hub',
            ip_verified: false,
          })
          .select()
          .single();

        if (error) throw error;
        return data;
      } else {
        const { data: existingRecord } = await supabase
          .from('attendance_records')
          .select('*')
          .eq('employee_id', employee_id)
          .is('check_out', null)
          .order('check_in', { ascending: false })
          .limit(1)
          .single();

        if (!existingRecord) {
          throw new Error('No active check-in found for this employee');
        }

        const checkInTime = new Date(existingRecord.check_in);
        const checkOutTime = new Date(now);
        const totalHours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);

        const { data, error } = await supabase
          .from('attendance_records')
          .update({
            check_out: now,
            total_hours: totalHours,
            notes: notes || existingRecord.notes
          })
          .eq('id', existingRecord.id)
          .select()
          .single();

        if (error) throw error;
        return data;
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      toast.success(
        variables.action === 'check_in' 
          ? 'Successfully checked in' 
          : 'Successfully checked out'
      );
    },
    onError: (error) => {
      console.error('Clock in/out error:', error);
      toast.error('Failed to record attendance');
    },
  });
};

// Create attendance record mutation
export const useCreateAttendanceRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (record: Omit<AttendanceRecord, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('attendance_records')
        .insert(record)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      toast.success('Attendance record created successfully');
    },
    onError: (error) => {
      console.error('Error creating attendance record:', error);
      toast.error('Failed to create attendance record');
    },
  });
};

// Update attendance record mutation
export const useUpdateAttendanceRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      id, 
      updates 
    }: { 
      id: string; 
      updates: Partial<AttendanceRecord>; 
    }) => {
      const { data, error } = await supabase
        .from('attendance_records')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      toast.success('Attendance record updated successfully');
    },
    onError: (error) => {
      console.error('Error updating attendance record:', error);
      toast.error('Failed to update attendance record');
    },
  });
};

// Delete attendance record mutation
export const useDeleteAttendanceRecord = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('attendance_records')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-records'] });
      toast.success('Attendance record deleted successfully');
    },
    onError: (error) => {
      console.error('Error deleting attendance record:', error);
      toast.error('Failed to delete attendance record');
    },
  });
};

// Get attendance statistics
export const useAttendanceStats = (filters?: AttendanceFilters) => {
  return useQuery({
    queryKey: ['attendance-stats', filters],
    queryFn: async (): Promise<AttendanceStats> => {
      let query = supabase
        .from('attendance_records')
        .select(`
          *,
          employee:employees(
            id,
            user_id,
            first_name,
            last_name,
            email,
            department,
            position
          )
        `)
        .order('created_at', { ascending: false });

      if (filters?.employee_id) {
        query = query.eq('employee_id', filters.employee_id);
      }
      if (filters?.start_date) {
        query = query.gte('created_at', filters.start_date);
      }
      if (filters?.end_date) {
        query = query.lte('created_at', filters.end_date);
      }

      const { data: records, error } = await query;

      if (error) {
        console.error('Error fetching attendance records for stats:', error);
        throw error;
      }

      if (!records || records.length === 0) {
        return {
          present: 0,
          absent: 0,
          late: 0,
          onLeave: 0,
          total: 0,
          averageWorkHours: 0,
          attendanceRate: 0
        };
      }

      const processedRecords = records.map(record => ({
        ...record,
        computed_status: calculateAttendanceStatus(record),
        work_hours: calculateWorkHours(record)
      }));

      const stats = processedRecords.reduce((acc, record) => {
        switch (record.computed_status) {
          case 'present':
            acc.present++;
            break;
          case 'late':
            acc.late++;
            break;
          case 'absent':
            acc.absent++;
            break;
          default:
            break;
        }
        return acc;
      }, { present: 0, absent: 0, late: 0, onLeave: 0 });

      const totalWorkHours = processedRecords
        .filter(r => r.work_hours)
        .reduce((sum, r) => sum + (r.work_hours || 0), 0);

      const averageWorkHours = processedRecords.length > 0 ? totalWorkHours / processedRecords.length : 0;
      const attendanceRate = processedRecords.length > 0 ? 
        ((stats.present + stats.late) / processedRecords.length) * 100 : 0;

      return {
        ...stats,
        total: processedRecords.length,
        averageWorkHours,
        attendanceRate
      };
    },
  });
};

// Get hub IP allowlist for workspace
export const useHubIpAllowlist = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['hub-ip-allowlist', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('hub_ip_allowlist')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Get attendance policy for workspace
export const useAttendancePolicy = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['attendance-policy', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return null;
      
      const { data, error } = await supabase
        .from('attendance_policy')
        .select('*')
        .eq('workspace_id', workspaceId)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    enabled: !!workspaceId,
  });
};

// Helper functions
function calculateAttendanceStatus(record: any): 'present' | 'late' | 'absent' | 'wfh' | 'weekend' | 'holiday' | 'halfDay' {
  if (!record.check_in) return 'absent';
  
  // Use lateness_minutes if available
  if (record.lateness_minutes !== null && record.lateness_minutes !== undefined) {
    return record.lateness_minutes > 0 ? 'late' : 'present';
  }
  
  // Fallback to simple hour check
  const checkInTime = new Date(record.check_in);
  const hour = checkInTime.getHours();
  
  if (hour >= 9) return 'late';
  return 'present';
}

function calculateWorkHours(record: any): number {
  if (!record.check_in || !record.check_out) return 0;
  
  const checkIn = new Date(record.check_in);
  const checkOut = new Date(record.check_out);
  
  return (checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60);
}
