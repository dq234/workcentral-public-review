/**
 * Phase 2: Recraft Placement Engine Types
 * Cohorts, Partner Employers, Internships, Eligibility, Job-Readiness
 */

export interface Cohort {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  course_id?: string;
  start_date?: string;
  end_date?: string;
  max_capacity?: number;
  status: 'draft' | 'active' | 'completed' | 'archived';
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  course?: {
    id: string;
    title: string;
  };
  member_count?: number;
}

export interface CohortMember {
  id: string;
  cohort_id: string;
  user_id: string;
  role: 'learner' | 'mentor' | 'facilitator';
  status: 'active' | 'inactive' | 'graduated' | 'dropped';
  joined_at: string;
  graduated_at?: string;
  // Joined data
  user?: {
    email?: string;
    raw_user_meta_data?: {
      full_name?: string;
    };
  };
  profile?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
}

export interface PartnerEmployer {
  id: string;
  tenant_id: string;
  name: string;
  industry?: string;
  description?: string;
  logo_url?: string;
  website?: string;
  contact_email?: string;
  contact_phone?: string;
  address?: string;
  verified: boolean;
  verification_date?: string;
  partnership_tier: 'standard' | 'premium' | 'strategic';
  active_job_slots: number;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Computed
  jobs_count?: number;
  internships_count?: number;
}

export interface InternshipRole {
  id: string;
  tenant_id: string;
  partner_employer_id?: string;
  title: string;
  description?: string;
  requirements?: string[];
  duration_months: number;
  stipend_amount?: number;
  stipend_currency: string;
  is_paid: boolean;
  is_remote: boolean;
  location?: string;
  slots_available: number;
  status: 'draft' | 'open' | 'closed' | 'filled';
  cohort_id?: string;
  start_date?: string;
  application_deadline?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Joined data
  partner_employer?: PartnerEmployer;
  cohort?: Cohort;
}

export type EligibilityRuleType = 
  | 'course_completed'
  | 'assessment_score_min'
  | 'cohort_member'
  | 'min_readiness_score'
  | 'course_enrolled'
  | 'certification_required';

export interface EligibilityRule {
  id: string;
  tenant_id: string;
  target_type: 'job' | 'internship' | 'cohort';
  target_id: string;
  rule_type: EligibilityRuleType;
  rule_value: Record<string, any>;
  priority: number;
  is_mandatory: boolean;
  error_message?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface JobReadinessBreakdown {
  course_completion: number;
  assessment_average: number;
  attendance: number;
  projects_submitted: number;
  professional_behavior: number;
}

export interface JobReadinessScore {
  id: string;
  user_id: string;
  tenant_id: string;
  score: number;
  breakdown: JobReadinessBreakdown;
  factors?: Record<string, any>;
  last_calculated_at: string;
  calculation_version: string;
  created_at: string;
  updated_at: string;
}

export interface EligibilityCheckResult {
  eligible: boolean;
  unmet_rules: Array<{
    rule_id: string;
    rule_type: string;
    is_mandatory: boolean;
    message: string;
  }>;
  met_rules: Array<{
    rule_id: string;
    rule_type: string;
    message: string;
  }>;
}

export interface PlacementFunnelMetrics {
  cohort_id: string;
  cohort_name: string;
  tenant_id: string;
  start_date?: string;
  end_date?: string;
  cohort_status: string;
  total_learners: number;
  graduated_learners: number;
  candidates_created: number;
  total_applications: number;
  job_applications: number;
  internship_applications: number;
  hired_count: number;
  placement_rate: number;
}

export interface PartnerPerformanceMetrics {
  partner_id: string;
  partner_name: string;
  industry?: string;
  verified: boolean;
  partnership_tier: string;
  total_jobs_posted: number;
  total_internships_posted: number;
  job_applications_received: number;
  internship_applications_received: number;
  total_hires: number;
}
