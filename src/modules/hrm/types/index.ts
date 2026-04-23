
export interface Employee {
  id: string;
  user_id?: string;
  workspace_id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  department: string;
  job_title: string;
  position: string; // Required property
  manager_id?: string;
  hire_date: string;
  salary?: number;
  status: 'active' | 'inactive' | 'terminated' | 'on_leave';
  emergency_contact?: any;
  address?: any;
  benefits?: any;
  created_at: string;
  updated_at: string;
}

export interface AttendanceRecord {
  id: string;
  employee_id: string;
  workspace_id: string;
  check_in?: string;
  check_out?: string;
  break_duration?: string;
  total_hours?: number;
  notes?: string;
  location?: any;
  created_at: string;
  updated_at: string;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  workspace_id: string;
  leave_type: 'annual' | 'sick' | 'maternity' | 'paternity' | 'emergency' | 'unpaid' | 'vacation'; // Added 'vacation'
  start_date: string;
  end_date: string;
  days_requested?: number;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  created_at: string; // Required property
  updated_at: string; // Required property
}

export interface PerformanceReview {
  id: string;
  employee_id: string;
  reviewer_id: string;
  workspace_id: string;
  review_period: 'quarterly' | 'semi_annual' | 'annual';
  period_start: string;
  period_end: string;
  review_date: string; // Required property
  overall_score?: number;
  goals_score?: number;
  communication_score?: number;
  leadership_score?: number;
  feedback?: string;
  goals_next_period?: string;
  development_areas?: string;
  strengths?: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PayrollRecord {
  id: string;
  employee_id: string;
  workspace_id: string;
  pay_period_start: string; // Required property
  pay_period_end: string; // Required property
  base_salary: number; // Required property
  overtime_hours?: number;
  overtime_rate?: number;
  bonuses?: number;
  allowances?: number;
  deductions?: number;
  tax_deductions?: number;
  gross_pay?: number;
  net_pay?: number;
  pay_date?: string;
  status: string; // Required property
  created_at: string;
  updated_at: string;
}

export interface HRAnalytics {
  id: string;
  workspace_id: string;
  metric_type: string;
  employee_id?: string;
  metric_value?: number;
  confidence_score?: number;
  insights?: any;
  created_at: string;
}

export interface AIInsight {
  id: string;
  type: 'attrition_risk' | 'engagement_score' | 'payroll_anomaly' | 'headcount_forecast' | 'leave_optimizer';
  title: string;
  description: string;
  confidence: number;
  confidence_score: number;
  severity: 'low' | 'medium' | 'high';
  recommendation?: string;
  affected_employees?: string[];
  metric_value?: number;
  trend?: 'up' | 'down' | 'stable';
}
