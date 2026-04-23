import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface HROverview {
  totalEmployees: number;
  attendanceRate: number;
  openPositions: number;
  payrollCost: number;
  newHires: number;
}

export interface Employee {
  id: string;
  employee_id: string;
  user_id?: string;
  department: string;
  position: string;
  salary?: number;
  hire_date: string;
  status: string;
  created_at: string;
  profiles?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  check_in: string;
  check_out?: string;
  total_hours?: number;
  created_at: string;
  employees?: {
    employee_id: string;
    profiles?: {
      first_name: string;
      last_name: string;
    };
  };
}

export interface RecruitmentData {
  jobs: any[];
  applications: any[];
}

export interface PayrollRecord {
  employee_id: string;
  employee_name: string;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
}

export const useHRManagement = () => {
  const [loading, setLoading] = useState(false);

  const callHRAPI = useCallback(async (action: string, data: any = {}) => {
    setLoading(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('hr-management', {
        body: { action, data }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!result?.success) {
        throw new Error(result?.error || 'Unknown error occurred');
      }

      return result.data;
    } catch (error) {
      console.error('HR API Error:', error);
      toast.error(error instanceof Error ? error.message : 'HR operation failed');
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const getHROverview = useCallback(async (locationId: string): Promise<HROverview> => {
    return callHRAPI('get_hr_overview', { locationId });
  }, [callHRAPI]);

  const getEmployees = useCallback(async (locationId: string, filters?: any): Promise<Employee[]> => {
    return callHRAPI('get_employees', { locationId, filters });
  }, [callHRAPI]);

  const createEmployee = useCallback(async (employee: Partial<Employee>): Promise<Employee> => {
    const result = await callHRAPI('create_employee', { employee });
    toast.success('Employee added successfully');
    return result;
  }, [callHRAPI]);

  const updateEmployee = useCallback(async (employeeId: string, updates: Partial<Employee>): Promise<Employee> => {
    const result = await callHRAPI('update_employee', { employeeId, updates });
    toast.success('Employee updated successfully');
    return result;
  }, [callHRAPI]);

  const getAttendance = useCallback(async (locationId: string, filters?: any): Promise<AttendanceRecord[]> => {
    return callHRAPI('get_attendance', { locationId, filters });
  }, [callHRAPI]);

  const recordAttendance = useCallback(async (attendance: Partial<AttendanceRecord>): Promise<AttendanceRecord> => {
    const result = await callHRAPI('record_attendance', { attendance });
    toast.success('Attendance recorded successfully');
    return result;
  }, [callHRAPI]);

  const getRecruitment = useCallback(async (locationId: string): Promise<RecruitmentData> => {
    return callHRAPI('get_recruitment', { locationId });
  }, [callHRAPI]);

  const getPayroll = useCallback(async (locationId: string, period: string): Promise<PayrollRecord[]> => {
    return callHRAPI('get_payroll', { locationId, period });
  }, [callHRAPI]);

  const getHRReports = useCallback(async (locationId: string, period: string) => {
    return callHRAPI('get_hr_reports', { locationId, period });
  }, [callHRAPI]);

  return {
    loading,
    getHROverview,
    getEmployees,
    createEmployee,
    updateEmployee,
    getAttendance,
    recordAttendance,
    getRecruitment,
    getPayroll,
    getHRReports
  };
};