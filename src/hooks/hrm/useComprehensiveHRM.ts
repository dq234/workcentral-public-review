import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { useToast } from '@/hooks/use-toast';

interface HRMMetrics {
  total_employees: number;
  active_employees: number;
  pending_leave_requests: number;
  attendance_rate: number;
  performance_reviews_due: number;
  average_performance_score: number;
  payroll_processed: number;
  turnover_rate: number;
  new_hires_this_month: number;
  departments: { name: string; count: number }[];
}

// Simplified interfaces that match the actual database schema
interface DatabaseEmployee {
  id: string;
  workspace_id: string;
  user_id?: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department: string;
  job_title: string;
  position: string;
  manager_id?: string;
  hire_date: string;
  salary?: number;
  status: string;
  created_at: string;
  updated_at: string;
}

interface DatabaseLeaveRequest {
  id: string;
  employee_id: string;
  workspace_id: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason?: string;
  status: 'pending' | 'approved' | 'cancelled' | 'rejected';
  created_at: string;
  updated_at: string;
}

interface DatabaseAttendanceRecord {
  id: string;
  employee_id: string;
  workspace_id: string;
  check_in?: string;
  check_out?: string;
  total_hours?: number;
  created_at: string;
  updated_at: string;
}

interface DatabasePerformanceReview {
  id: string;
  employee_id: string;
  reviewer_id: string;
  workspace_id: string;
  review_period: string;
  period_start: string;
  period_end: string;
  review_date: string;
  overall_score?: number;
  feedback?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface DatabasePayrollRecord {
  id: string;
  employee_id: string;
  workspace_id: string;
  pay_period_start: string;
  pay_period_end: string;
  base_salary: number;
  gross_pay?: number;
  net_pay?: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export const useComprehensiveHRM = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const { toast } = useToast();
  
  const [employees, setEmployees] = useState<DatabaseEmployee[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<DatabaseAttendanceRecord[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<DatabaseLeaveRequest[]>([]);
  const [performanceReviews, setPerformanceReviews] = useState<DatabasePerformanceReview[]>([]);
  const [payrollRecords, setPayrollRecords] = useState<DatabasePayrollRecord[]>([]);
  const [metrics, setMetrics] = useState<HRMMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all HRM data
  const fetchHRMData = async () => {
    if (!activeWorkspaceId) return;

    try {
      setLoading(true);
      setError(null);

      const [
        employeesRes,
        attendanceRes,
        leaveRes,
        performanceRes,
        payrollRes
      ] = await Promise.all([
        supabase.from('employees').select('*').eq('workspace_id', activeWorkspaceId),
        supabase.from('attendance_records').select('*').eq('workspace_id', activeWorkspaceId),
        supabase.from('leave_requests').select('*').eq('workspace_id', activeWorkspaceId),
        supabase.from('performance_reviews').select('*').eq('workspace_id', activeWorkspaceId),
        supabase.from('payroll_records').select('*').eq('workspace_id', activeWorkspaceId)
      ]);

      if (employeesRes.error) throw employeesRes.error;
      if (attendanceRes.error) throw attendanceRes.error;
      if (leaveRes.error) throw leaveRes.error;
      if (performanceRes.error) throw performanceRes.error;
      if (payrollRes.error) throw payrollRes.error;

      // Transform and set data to match expected types
      const transformedEmployees: DatabaseEmployee[] = employeesRes.data?.map((emp: any) => ({
        id: emp.id,
        workspace_id: emp.workspace_id,
        user_id: emp.user_id,
        employee_id: emp.employee_id || emp.id,
        first_name: emp.first_name,
        last_name: emp.last_name,
        email: emp.email,
        phone: emp.phone,
        department: emp.department,
        job_title: emp.job_title || emp.position || 'Unknown',
        position: emp.position || emp.job_title || 'Unknown',
        manager_id: emp.manager_id,
        hire_date: emp.hire_date,
        salary: emp.salary,
        status: emp.status || emp.employment_status || 'active',
        created_at: emp.created_at,
        updated_at: emp.updated_at
      })) || [];

      const transformedPerformanceReviews: DatabasePerformanceReview[] = performanceRes.data?.map((review: any) => ({
        id: review.id,
        employee_id: review.employee_id,
        reviewer_id: review.reviewer_id,
        workspace_id: review.workspace_id,
        review_period: review.review_period,
        period_start: review.period_start,
        period_end: review.period_end,
        review_date: review.review_date || review.created_at,
        overall_score: review.overall_score,
        feedback: review.feedback,
        status: review.status,
        created_at: review.created_at,
        updated_at: review.updated_at
      })) || [];

      setEmployees(transformedEmployees);
      setAttendanceRecords(attendanceRes.data || []);
      setLeaveRequests(leaveRes.data || []);
      setPerformanceReviews(transformedPerformanceReviews);
      setPayrollRecords(payrollRes.data || []);

      // Calculate metrics
      calculateMetrics(
        transformedEmployees,
        attendanceRes.data || [],
        leaveRes.data || [],
        transformedPerformanceReviews,
        payrollRes.data || []
      );

    } catch (err) {
      console.error('Error fetching HRM data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch HRM data');
      toast({
        title: "Error",
        description: "Failed to fetch HRM data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate HRM metrics
  const calculateMetrics = (
    employees: DatabaseEmployee[],
    attendance: DatabaseAttendanceRecord[],
    leaves: DatabaseLeaveRequest[],
    reviews: DatabasePerformanceReview[],
    payroll: DatabasePayrollRecord[]
  ) => {
    const activeEmployees = employees.filter(emp => emp.status === 'active');
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    // Calculate attendance rate
    const currentMonthAttendance = attendance.filter(record => {
      const recordDate = new Date(record.created_at);
      return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear;
    });
    
    const workingDays = 22; // Approximate working days per month
    const expectedAttendance = activeEmployees.length * workingDays;
    const actualAttendance = currentMonthAttendance.length;
    const attendanceRate = expectedAttendance > 0 ? (actualAttendance / expectedAttendance) * 100 : 0;

    // Calculate performance metrics
    const avgPerformanceScore = reviews.length > 0 
      ? reviews.reduce((sum, review) => sum + (review.overall_score || 0), 0) / reviews.length 
      : 0;

    // Department distribution
    const departmentCounts = employees.reduce((acc, emp) => {
      acc[emp.department] = (acc[emp.department] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const departments = Object.entries(departmentCounts).map(([name, count]) => ({ name, count }));

    // New hires this month
    const newHires = employees.filter(emp => {
      const hireDate = new Date(emp.hire_date);
      return hireDate.getMonth() === currentMonth && hireDate.getFullYear() === currentYear;
    }).length;

    setMetrics({
      total_employees: employees.length,
      active_employees: activeEmployees.length,
      pending_leave_requests: leaves.filter(req => req.status === 'pending').length,
      attendance_rate: Math.round(attendanceRate),
      performance_reviews_due: reviews.filter(rev => rev.status === 'pending').length,
      average_performance_score: Math.round(avgPerformanceScore * 10) / 10,
      payroll_processed: payroll.filter(rec => rec.status === 'processed').length,
      turnover_rate: 5, // Mock calculation
      new_hires_this_month: newHires,
      departments
    });
  };

  // Employee management
  const createEmployee = async (employeeData: Partial<DatabaseEmployee>) => {
    if (!activeWorkspaceId) return;

    try {
      const { data, error } = await supabase
        .from('employees')
        .insert({
          workspace_id: activeWorkspaceId,
          employee_id: `EMP-${Date.now()}`,
          first_name: employeeData.first_name || '',
          last_name: employeeData.last_name || '',
          email: employeeData.email || '',
          department: employeeData.department || '',
          job_title: employeeData.job_title || '',
          position: employeeData.position || '',
          hire_date: employeeData.hire_date || new Date().toISOString(),
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      const transformedEmployee: DatabaseEmployee = {
        id: data.id,
        workspace_id: data.workspace_id,
        user_id: data.user_id,
        employee_id: (data as any).employee_id || data.id,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        job_title: (data as any).job_title || (data as any).position || 'Unknown',
        position: (data as any).position || (data as any).job_title || 'Unknown',
        manager_id: (data as any).manager_id || null,
        hire_date: data.hire_date,
        salary: data.salary,
        status: (data as any).status || data.employment_status || 'active',
        created_at: data.created_at,
        updated_at: data.updated_at
      };

      setEmployees(prev => [...prev, transformedEmployee]);
      toast({
        title: "Success",
        description: "Employee created successfully"
      });

      return transformedEmployee;
    } catch (err) {
      console.error('Error creating employee:', err);
      toast({
        title: "Error",
        description: "Failed to create employee",
        variant: "destructive"
      });
      throw err;
    }
  };

  const updateEmployee = async (id: string, updates: Partial<DatabaseEmployee>) => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      const transformedEmployee: DatabaseEmployee = {
        id: data.id,
        workspace_id: data.workspace_id,
        user_id: data.user_id,
        employee_id: (data as any).employee_id || data.id,
        first_name: data.first_name,
        last_name: data.last_name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        job_title: (data as any).job_title || (data as any).position || 'Unknown',
        position: (data as any).position || (data as any).job_title || 'Unknown',
        manager_id: (data as any).manager_id,
        hire_date: data.hire_date,
        salary: data.salary,
        status: (data as any).status || data.employment_status || 'active',
        created_at: data.created_at,
        updated_at: data.updated_at
      };

      setEmployees(prev => prev.map(emp => emp.id === id ? transformedEmployee : emp));
      toast({
        title: "Success",
        description: "Employee updated successfully"
      });

      return transformedEmployee;
    } catch (err) {
      console.error('Error updating employee:', err);
      toast({
        title: "Error",
        description: "Failed to update employee",
        variant: "destructive"
      });
      throw err;
    }
  };

  // Leave management
  const createLeaveRequest = async (leaveData: Partial<DatabaseLeaveRequest>) => {
    if (!activeWorkspaceId) return;

    try {
      const { data, error } = await supabase
        .from('leave_requests')
        .insert({
          workspace_id: activeWorkspaceId,
          employee_id: leaveData.employee_id || '',
          leave_type: leaveData.leave_type || 'vacation',
          start_date: leaveData.start_date || '',
          end_date: leaveData.end_date || '',
          reason: leaveData.reason || '',
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      setLeaveRequests(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Leave request submitted successfully"
      });

      return data;
    } catch (err) {
      console.error('Error creating leave request:', err);
      toast({
        title: "Error",
        description: "Failed to submit leave request",
        variant: "destructive"
      });
      throw err;
    }
  };

  const updateLeaveRequest = async (id: string, updates: Partial<DatabaseLeaveRequest>) => {
    try {
      const { data, error } = await supabase
        .from('leave_requests')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setLeaveRequests(prev => prev.map(req => req.id === id ? data : req));
      toast({
        title: "Success",
        description: "Leave request updated successfully"
      });

      return data;
    } catch (err) {
      console.error('Error updating leave request:', err);
      toast({
        title: "Error",
        description: "Failed to update leave request",
        variant: "destructive"
      });
      throw err;
    }
  };

  // Attendance management
  const createAttendanceRecord = async (attendanceData: Partial<DatabaseAttendanceRecord>) => {
    if (!activeWorkspaceId) return;

    try {
      const { data, error } = await supabase
        .from('attendance_records')
        .insert({
          workspace_id: activeWorkspaceId,
          employee_id: attendanceData.employee_id || '',
          check_in: attendanceData.check_in,
          check_out: attendanceData.check_out,
          total_hours: attendanceData.total_hours
        })
        .select()
        .single();

      if (error) throw error;

      setAttendanceRecords(prev => [...prev, data]);
      toast({
        title: "Success",
        description: "Attendance recorded successfully"
      });

      return data;
    } catch (err) {
      console.error('Error creating attendance record:', err);
      toast({
        title: "Error",
        description: "Failed to record attendance",
        variant: "destructive"
      });
      throw err;
    }
  };

  useEffect(() => {
    fetchHRMData();
  }, [activeWorkspaceId]);

  return {
    // Data
    employees,
    attendanceRecords,
    leaveRequests,
    performanceReviews,
    payrollRecords,
    metrics,
    loading,
    error,

    // Actions
    fetchHRMData,
    createEmployee,
    updateEmployee,
    createLeaveRequest,
    updateLeaveRequest,
    createAttendanceRecord
  };
};