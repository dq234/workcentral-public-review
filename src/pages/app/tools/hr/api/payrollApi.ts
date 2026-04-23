import { supabase } from '@/integrations/supabase/client';
import { 
  PayrollPeriod, 
  EmployeePayrollSettings, 
  PayrollDeduction, 
  PayrollRun, 
  PayrollEntry,
  PayrollCalculationResult,
  TaxCalculationData
} from '../types/payroll';

// Tax calculation utilities
export const calculateFederalTax = (data: TaxCalculationData): number => {
  // Simplified federal tax calculation - in production, use IRS tax tables
  const { gross_pay, filing_status, allowances, additional_withholding, pay_frequency } = data;
  
  // 2024 federal tax brackets (simplified)
  const taxBrackets = {
    single: [
      { min: 0, max: 11000, rate: 0.10 },
      { min: 11000, max: 44725, rate: 0.12 },
      { min: 44725, max: 95375, rate: 0.22 },
      { min: 95375, max: 182050, rate: 0.24 },
      { min: 182050, max: Infinity, rate: 0.32 }
    ],
    married_jointly: [
      { min: 0, max: 22000, rate: 0.10 },
      { min: 22000, max: 89450, rate: 0.12 },
      { min: 89450, max: 190750, rate: 0.22 },
      { min: 190750, max: 364200, rate: 0.24 },
      { min: 364200, max: Infinity, rate: 0.32 }
    ]
  };

  // Calculate annual gross pay
  const payPeriodsPerYear = pay_frequency === 'weekly' ? 52 : pay_frequency === 'bi-weekly' ? 26 : pay_frequency === 'semi-monthly' ? 24 : 12;
  const annualGross = gross_pay * payPeriodsPerYear;
  
  // Calculate standard deduction
  const standardDeduction = filing_status === 'single' ? 13850 : 27700;
  const taxableIncome = Math.max(0, annualGross - standardDeduction - (allowances * 4300));
  
  // Calculate tax using brackets
  const brackets = filing_status === 'married_jointly' ? taxBrackets.married_jointly : taxBrackets.single;
  let annualTax = 0;
  
  for (const bracket of brackets) {
    if (taxableIncome > bracket.min) {
      const taxableInBracket = Math.min(taxableIncome, bracket.max) - bracket.min;
      annualTax += taxableInBracket * bracket.rate;
    }
  }
  
  // Convert to per-pay-period and add additional withholding
  const payPeriodTax = (annualTax / payPeriodsPerYear) + additional_withholding;
  return Math.max(0, payPeriodTax);
};

export const calculateStateTax = (data: TaxCalculationData): number => {
  // Simplified state tax calculation - varies by state
  const { gross_pay, state = 'CA' } = data;
  
  // Example: California state tax (simplified)
  if (state === 'CA') {
    return gross_pay * 0.05; // 5% flat rate for example
  }
  
  return 0; // No state tax for states without income tax
};

export const calculateSocialSecurityTax = (gross_pay: number, ytd_gross: number = 0): number => {
  const socialSecurityRate = 0.062; // 6.2%
  const socialSecurityWageBase = 160200; // 2024 limit
  
  const remainingWageBase = Math.max(0, socialSecurityWageBase - ytd_gross);
  const taxableWages = Math.min(gross_pay, remainingWageBase);
  
  return taxableWages * socialSecurityRate;
};

export const calculateMedicareTax = (gross_pay: number): number => {
  const medicareRate = 0.0145; // 1.45%
  return gross_pay * medicareRate;
};

export const calculatePayroll = async (
  employeeId: string,
  payrollSettings: EmployeePayrollSettings,
  hours: { regular: number; overtime?: number; sick?: number; vacation?: number },
  bonuses: { bonus?: number; commission?: number } = {},
  deductions: PayrollDeduction[] = []
): Promise<PayrollCalculationResult> => {
  const { regular, overtime = 0, sick = 0, vacation = 0 } = hours;
  const { bonus = 0, commission = 0 } = bonuses;
  
  // Calculate pay amounts
  const hourlyRate = payrollSettings.hourly_rate || (payrollSettings.base_salary / 2080); // Assume 2080 hours/year
  const overtimeRate = hourlyRate * 1.5;
  
  const regular_pay = regular * hourlyRate;
  const overtime_pay = overtime * overtimeRate;
  const sick_pay = sick * hourlyRate;
  const vacation_pay = vacation * hourlyRate;
  const bonus_pay = bonus;
  const commission_pay = commission;
  
  const gross_pay = regular_pay + overtime_pay + sick_pay + vacation_pay + bonus_pay + commission_pay;
  
  // Calculate taxes
  const taxData: TaxCalculationData = {
    gross_pay,
    filing_status: payrollSettings.tax_filing_status,
    allowances: payrollSettings.federal_allowances,
    additional_withholding: payrollSettings.additional_federal_withholding,
    pay_frequency: payrollSettings.pay_frequency
  };
  
  const federal_tax = calculateFederalTax(taxData);
  const state_tax = calculateStateTax(taxData);
  const social_security_tax = calculateSocialSecurityTax(gross_pay);
  const medicare_tax = calculateMedicareTax(gross_pay);
  const total_taxes = federal_tax + state_tax + social_security_tax + medicare_tax;
  
  // Calculate deductions
  let total_deductions = 0;
  const calculatedDeductions: any[] = [];
  
  for (const deduction of deductions) {
    let amount = 0;
    
    if (deduction.calculation_method === 'fixed_amount') {
      amount = deduction.amount || 0;
    } else if (deduction.calculation_method === 'percentage') {
      amount = gross_pay * (deduction.percentage || 0);
    } else if (deduction.calculation_method === 'percentage_of_gross') {
      amount = gross_pay * (deduction.percentage || 0);
    }
    
    total_deductions += amount;
    calculatedDeductions.push({
      deduction_id: deduction.id,
      amount,
      is_pre_tax: deduction.is_pre_tax
    });
  }
  
  const net_pay = gross_pay - total_taxes - total_deductions;
  
  return {
    gross_pay,
    federal_tax,
    state_tax,
    social_security_tax,
    medicare_tax,
    total_taxes,
    total_deductions,
    net_pay,
    deductions: calculatedDeductions
  };
};

// API functions
export const fetchPayrollPeriods = async (workspaceId: string): Promise<PayrollPeriod[]> => {
  const { data, error } = await supabase
    .from('payroll_periods')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('period_start', { ascending: false });
  
  if (error) throw error;
  return (data || []) as PayrollPeriod[];
};

export const createPayrollPeriod = async (period: Omit<PayrollPeriod, 'id' | 'created_at' | 'updated_at'>): Promise<PayrollPeriod> => {
  const { data, error } = await supabase
    .from('payroll_periods')
    .insert([period])
    .select()
    .single();
  
  if (error) throw error;
  return data as PayrollPeriod;
};

export const fetchEmployeePayrollSettings = async (workspaceId: string): Promise<EmployeePayrollSettings[]> => {
  const { data, error } = await supabase
    .from('employee_payroll_settings')
    .select('*')
    .eq('workspace_id', workspaceId);
  
  if (error) throw error;
  return (data || []) as EmployeePayrollSettings[];
};

export const createEmployeePayrollSettings = async (settings: Omit<EmployeePayrollSettings, 'id' | 'created_at' | 'updated_at'>): Promise<EmployeePayrollSettings> => {
  const { data, error } = await supabase
    .from('employee_payroll_settings')
    .insert([settings])
    .select()
    .single();
  
  if (error) throw error;
  return data as EmployeePayrollSettings;
};

export const updateEmployeePayrollSettings = async (id: string, settings: Partial<EmployeePayrollSettings>): Promise<EmployeePayrollSettings> => {
  const { data, error } = await supabase
    .from('employee_payroll_settings')
    .update(settings)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data as EmployeePayrollSettings;
};

export const fetchPayrollDeductions = async (workspaceId: string): Promise<PayrollDeduction[]> => {
  const { data, error } = await supabase
    .from('payroll_deductions')
    .select('*')
    .eq('workspace_id', workspaceId);
  
  if (error) throw error;
  return (data || []) as PayrollDeduction[];
};

export const createPayrollDeduction = async (deduction: Omit<PayrollDeduction, 'id' | 'created_at' | 'updated_at'>): Promise<PayrollDeduction> => {
  const { data, error } = await supabase
    .from('payroll_deductions')
    .insert([deduction])
    .select()
    .single();
  
  if (error) throw error;
  return data as PayrollDeduction;
};

export const fetchPayrollRuns = async (workspaceId: string): Promise<PayrollRun[]> => {
  const { data, error } = await supabase
    .from('payroll_runs')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('pay_period_start', { ascending: false });
  
  if (error) throw error;
  return (data || []) as PayrollRun[];
};

export const createPayrollRun = async (run: Omit<PayrollRun, 'id' | 'created_at' | 'updated_at'>): Promise<PayrollRun> => {
  const { data, error } = await supabase
    .from('payroll_runs')
    .insert([run])
    .select()
    .single();
  
  if (error) throw error;
  return data as PayrollRun;
};

export const fetchPayrollEntries = async (payrollRunId: string): Promise<PayrollEntry[]> => {
  const { data, error } = await supabase
    .from('payroll_entries')
    .select('*')
    .eq('payroll_run_id', payrollRunId);
  
  if (error) throw error;
  return data || [];
};

export const createPayrollEntry = async (entry: Omit<PayrollEntry, 'id' | 'created_at' | 'updated_at'>): Promise<PayrollEntry> => {
  const { data, error } = await supabase
    .from('payroll_entries')
    .insert([entry])
    .select()
    .single();
  
  if (error) throw error;
  return data;
};

export const updatePayrollEntry = async (id: string, entry: Partial<PayrollEntry>): Promise<PayrollEntry> => {
  const { data, error } = await supabase
    .from('payroll_entries')
    .update(entry)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
};