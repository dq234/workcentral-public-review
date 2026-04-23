import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';
import {
  fetchPayrollPeriods,
  fetchEmployeePayrollSettings,
  fetchPayrollDeductions,
  fetchPayrollRuns,
  fetchPayrollEntries,
  createPayrollPeriod,
  createEmployeePayrollSettings,
  createPayrollDeduction,
  createPayrollRun,
  createPayrollEntry,
  updateEmployeePayrollSettings,
  updatePayrollEntry,
  calculatePayroll
} from '../api/payrollApi';
import {
  PayrollPeriod,
  EmployeePayrollSettings,
  PayrollDeduction,
  PayrollRun,
  PayrollEntry
} from '../types/payroll';

export const usePayroll = () => {
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();
  const queryClient = useQueryClient();

  // Fetch payroll periods
  const {
    data: payrollPeriods = [],
    isLoading: isLoadingPeriods,
    error: periodsError
  } = useQuery({
    queryKey: ['payrollPeriods', activeWorkspaceId],
    queryFn: () => fetchPayrollPeriods(activeWorkspaceId),
    enabled: !!activeWorkspaceId && !!user
  });

  // Fetch employee payroll settings
  const {
    data: employeePayrollSettings = [],
    isLoading: isLoadingSettings,
    error: settingsError
  } = useQuery({
    queryKey: ['employeePayrollSettings', activeWorkspaceId],
    queryFn: () => fetchEmployeePayrollSettings(activeWorkspaceId),
    enabled: !!activeWorkspaceId && !!user
  });

  // Fetch payroll deductions
  const {
    data: payrollDeductions = [],
    isLoading: isLoadingDeductions,
    error: deductionsError
  } = useQuery({
    queryKey: ['payrollDeductions', activeWorkspaceId],
    queryFn: () => fetchPayrollDeductions(activeWorkspaceId),
    enabled: !!activeWorkspaceId && !!user
  });

  // Fetch payroll runs
  const {
    data: payrollRuns = [],
    isLoading: isLoadingRuns,
    error: runsError
  } = useQuery({
    queryKey: ['payrollRuns', activeWorkspaceId],
    queryFn: () => fetchPayrollRuns(activeWorkspaceId),
    enabled: !!activeWorkspaceId && !!user
  });

  // Create payroll period mutation
  const createPayrollPeriodMutation = useMutation({
    mutationFn: (period: Omit<PayrollPeriod, 'id' | 'created_at' | 'updated_at'>) => 
      createPayrollPeriod(period),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrollPeriods'] });
      toast.success('Payroll period created successfully');
    },
    onError: (error) => {
      console.error('Error creating payroll period:', error);
      toast.error('Failed to create payroll period');
    }
  });

  // Create employee payroll settings mutation
  const createEmployeePayrollSettingsMutation = useMutation({
    mutationFn: (settings: Omit<EmployeePayrollSettings, 'id' | 'created_at' | 'updated_at'>) => 
      createEmployeePayrollSettings(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employeePayrollSettings'] });
      toast.success('Payroll settings created successfully');
    },
    onError: (error) => {
      console.error('Error creating payroll settings:', error);
      toast.error('Failed to create payroll settings');
    }
  });

  // Update employee payroll settings mutation
  const updateEmployeePayrollSettingsMutation = useMutation({
    mutationFn: ({ id, settings }: { id: string; settings: Partial<EmployeePayrollSettings> }) => 
      updateEmployeePayrollSettings(id, settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employeePayrollSettings'] });
      toast.success('Payroll settings updated successfully');
    },
    onError: (error) => {
      console.error('Error updating payroll settings:', error);
      toast.error('Failed to update payroll settings');
    }
  });

  // Create payroll deduction mutation
  const createPayrollDeductionMutation = useMutation({
    mutationFn: (deduction: Omit<PayrollDeduction, 'id' | 'created_at' | 'updated_at'>) => 
      createPayrollDeduction(deduction),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrollDeductions'] });
      toast.success('Payroll deduction created successfully');
    },
    onError: (error) => {
      console.error('Error creating payroll deduction:', error);
      toast.error('Failed to create payroll deduction');
    }
  });

  // Create payroll run mutation
  const createPayrollRunMutation = useMutation({
    mutationFn: (run: Omit<PayrollRun, 'id' | 'created_at' | 'updated_at'>) => 
      createPayrollRun(run),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrollRuns'] });
      toast.success('Payroll run created successfully');
    },
    onError: (error) => {
      console.error('Error creating payroll run:', error);
      toast.error('Failed to create payroll run');
    }
  });

  // Calculate payroll mutation
  const calculatePayrollMutation = useMutation({
    mutationFn: ({
      employeeId,
      payrollSettings,
      hours,
      bonuses,
      deductions
    }: {
      employeeId: string;
      payrollSettings: EmployeePayrollSettings;
      hours: { regular: number; overtime?: number; sick?: number; vacation?: number };
      bonuses?: { bonus?: number; commission?: number };
      deductions?: PayrollDeduction[];
    }) => calculatePayroll(employeeId, payrollSettings, hours, bonuses, deductions),
    onSuccess: () => {
      toast.success('Payroll calculated successfully');
    },
    onError: (error) => {
      console.error('Error calculating payroll:', error);
      toast.error('Failed to calculate payroll');
    }
  });

  const isLoading = isLoadingPeriods || isLoadingSettings || isLoadingDeductions || isLoadingRuns;
  const error = periodsError || settingsError || deductionsError || runsError;

  return {
    // Data
    payrollPeriods,
    employeePayrollSettings,
    payrollDeductions,
    payrollRuns,
    
    // Loading states
    isLoading,
    isLoadingPeriods,
    isLoadingSettings,
    isLoadingDeductions,
    isLoadingRuns,
    
    // Errors
    error,
    
    // Mutations
    createPayrollPeriodMutation,
    createEmployeePayrollSettingsMutation,
    updateEmployeePayrollSettingsMutation,
    createPayrollDeductionMutation,
    createPayrollRunMutation,
    calculatePayrollMutation,
    
    // Helper functions
    getEmployeePayrollSettings: (employeeId: string) => 
      employeePayrollSettings.find(s => s.employee_id === employeeId),
    getActiveDeductionsForEmployee: (employeeId: string) => 
      payrollDeductions.filter(d => d.is_mandatory || 
        employeePayrollSettings.some(s => s.employee_id === employeeId))
  };
};

export const usePayrollEntries = (payrollRunId?: string) => {
  const queryClient = useQueryClient();

  const {
    data: payrollEntries = [],
    isLoading,
    error
  } = useQuery({
    queryKey: ['payrollEntries', payrollRunId],
    queryFn: () => fetchPayrollEntries(payrollRunId!),
    enabled: !!payrollRunId
  });

  const createPayrollEntryMutation = useMutation({
    mutationFn: (entry: Omit<PayrollEntry, 'id' | 'created_at' | 'updated_at'>) => 
      createPayrollEntry(entry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrollEntries'] });
      toast.success('Payroll entry created successfully');
    },
    onError: (error) => {
      console.error('Error creating payroll entry:', error);
      toast.error('Failed to create payroll entry');
    }
  });

  const updatePayrollEntryMutation = useMutation({
    mutationFn: ({ id, entry }: { id: string; entry: Partial<PayrollEntry> }) => 
      updatePayrollEntry(id, entry),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payrollEntries'] });
      toast.success('Payroll entry updated successfully');
    },
    onError: (error) => {
      console.error('Error updating payroll entry:', error);
      toast.error('Failed to update payroll entry');
    }
  });

  return {
    payrollEntries,
    isLoading,
    error,
    createPayrollEntryMutation,
    updatePayrollEntryMutation
  };
};