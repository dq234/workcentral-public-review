export interface PayrollPeriod {
  id: string;
  workspace_id: string;
  period_start: string;
  period_end: string;
  pay_date: string;
  status: 'draft' | 'processing' | 'completed' | 'cancelled';
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface EmployeePayrollSettings {
  id: string;
  employee_id: string;
  workspace_id: string;
  base_salary: number;
  hourly_rate?: number;
  pay_frequency: 'weekly' | 'bi-weekly' | 'semi-monthly' | 'monthly';
  tax_filing_status: 'single' | 'married_jointly' | 'married_separately' | 'head_of_household';
  federal_allowances: number;
  state_allowances: number;
  additional_federal_withholding: number;
  additional_state_withholding: number;
  direct_deposit_account?: string;
  direct_deposit_routing?: string;
  created_at: string;
  updated_at: string;
}

export interface PayrollDeduction {
  id: string;
  workspace_id: string;
  name: string;
  code: string;
  deduction_type: 'health_insurance' | 'dental_insurance' | 'vision_insurance' | 'retirement_401k' | 'life_insurance' | 'parking' | 'union_dues' | 'other';
  calculation_method: 'fixed_amount' | 'percentage' | 'percentage_of_gross';
  amount?: number;
  percentage?: number;
  is_pre_tax: boolean;
  is_mandatory: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmployeeDeduction {
  id: string;
  employee_id: string;
  deduction_id: string;
  workspace_id: string;
  custom_amount?: number;
  is_active: boolean;
  effective_date: string;
  end_date?: string;
  created_at: string;
}

export interface PayrollRun {
  id: string;
  pay_period_start: string;
  pay_period_end: string;
  workspace_id: string;
  total_gross: number;
  total_net: number;
  total_deductions: number;
  status: 'draft' | 'approved' | 'processed' | 'cancelled';
  processed_by?: string;
  created_at: string;
  updated_at: string;
}

export interface PayrollEntry {
  id: string;
  payroll_run_id: string;
  employee_id: string;
  workspace_id: string;
  regular_hours: number;
  overtime_hours: number;
  double_time_hours: number;
  sick_hours: number;
  vacation_hours: number;
  holiday_hours: number;
  regular_pay: number;
  overtime_pay: number;
  double_time_pay: number;
  sick_pay: number;
  vacation_pay: number;
  holiday_pay: number;
  bonus_pay: number;
  commission_pay: number;
  gross_pay: number;
  federal_tax: number;
  state_tax: number;
  social_security_tax: number;
  medicare_tax: number;
  unemployment_tax: number;
  total_taxes: number;
  total_deductions: number;
  net_pay: number;
  pay_stub_generated: boolean;
  pay_stub_url?: string;
  created_at: string;
  updated_at: string;
}

export interface PayrollEntryDeduction {
  id: string;
  payroll_entry_id: string;
  deduction_id: string;
  amount: number;
  is_pre_tax: boolean;
  created_at: string;
}

export interface PayrollCalculationResult {
  gross_pay: number;
  federal_tax: number;
  state_tax: number;
  social_security_tax: number;
  medicare_tax: number;
  total_taxes: number;
  total_deductions: number;
  net_pay: number;
  deductions: PayrollEntryDeduction[];
}

export interface PayStubData {
  employee: {
    id: string;
    name: string;
    employee_id: string;
    address: string;
  };
  company: {
    name: string;
    address: string;
    tax_id: string;
  };
  pay_period: {
    start_date: string;
    end_date: string;
    pay_date: string;
  };
  earnings: {
    regular_hours: number;
    regular_rate: number;
    regular_pay: number;
    overtime_hours: number;
    overtime_rate: number;
    overtime_pay: number;
    sick_hours: number;
    sick_pay: number;
    vacation_hours: number;
    vacation_pay: number;
    bonus_pay: number;
    commission_pay: number;
    gross_pay: number;
  };
  taxes: {
    federal_tax: number;
    state_tax: number;
    social_security_tax: number;
    medicare_tax: number;
    total_taxes: number;
  };
  deductions: {
    name: string;
    amount: number;
    is_pre_tax: boolean;
  }[];
  net_pay: number;
  ytd_totals: {
    gross_pay: number;
    total_taxes: number;
    total_deductions: number;
    net_pay: number;
  };
}

export interface TaxCalculationData {
  gross_pay: number;
  filing_status: string;
  allowances: number;
  additional_withholding: number;
  pay_frequency: string;
  state?: string;
}