
import type { Database } from '@/integrations/supabase/types';

// Base types from database - use canonical tables
export type DatabaseCandidate = Database['public']['Tables']['candidates']['Row'];
// Use canonical 'jobs' table type
export type DatabaseJob = Database['public']['Tables']['jobs']['Row'];
// Use canonical 'applications' table type
export type DatabaseApplication = Database['public']['Tables']['applications']['Row'];

// Enhanced types with proper type mapping
export interface ParsedResumeData {
  name?: string;
  experience?: string[];
  education?: string[];
  skills?: string[];
  keywords?: string[];
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
  };
}

export interface StageMovement {
  id: string;
  candidate_id: string;
  job_posting_id: string;
  from_stage: string | null;
  to_stage: string;
  moved_by: string | null;
  moved_at: string;
  notes?: string;
  automation_triggered: boolean;
}

export interface EnhancedCandidate extends Omit<DatabaseCandidate, 'parsed_resume_data' | 'stage_history'> {
  parsed_resume_data: ParsedResumeData;
  stage_history: StageMovement[];
  job_posting_id?: string;
  photo_url?: string;
}

// JobPosting interface normalized for UI use
export interface JobPosting {
  id: string;
  created_at: string;
  updated_at: string;
  title: string;
  description: string;
  requirements: string;
  responsibilities: string;
  department: string;
  location: string;
  salary_range: string;
  job_type: string;
  status: string;
  organization_id: string;
  workspace_id: string;
  experience_level: string;
  employment_type: string;
  website?: string;
  organizations?: {
    id: string;
    name: string;
    logo_url?: string;
    industry?: string;
    website?: string;
  };
}

export interface PipelineStage {
  id: string;
  name: string;
  order_index: number;
  color: string;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export interface Interview {
  id: string;
  candidate_id: string;
  job_posting_id: string;
  interviewer_id: string | null;
  scheduled_at: string;
  duration_minutes: number;
  interview_type: 'phone' | 'video' | 'in-person';
  status: string;
  meeting_link: string | null;
  calendar_event_id: string | null;
  feedback: Record<string, any>;
  decision: string | null;
  created_at: string;
  updated_at: string;
  candidates?: EnhancedCandidate;
  job_postings?: JobPosting;
}

export interface OfferLetter {
  id: string;
  candidate_id: string;
  job_posting_id: string;
  template_id: string | null;
  offer_data: Record<string, any>;
  status: 'draft' | 'sent' | 'signed' | 'declined';
  generated_document_url: string | null;
  signed_document_url: string | null;
  sent_at: string | null;
  signed_at: string | null;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface CandidateMatchResult {
  candidate: EnhancedCandidate;
  matchScore: number;
  matchingFactors: {
    skills: number;
    experience: number;
    education: number;
    location: number;
  };
  recommendations: string[];
}

export interface RecruitmentAnalytics {
  totalCandidates: number;
  activeJobs: number;
  interviewsScheduled: number;
  hiredThisMonth: number;
  sourcePerformance: Array<{
    source: string;
    count: number;
    hireRate: number;
  }>;
  timeToHire: {
    average: number;
    byStage: Record<string, number>;
  };
}

// Utility function to safely convert database Json to our types
export function parseJsonField<T>(json: any, fallback: T): T {
  if (!json) return fallback;
  if (typeof json === 'string') {
    try {
      return JSON.parse(json) as T;
    } catch {
      return fallback;
    }
  }
  return json as T;
}

// Convert database candidate to enhanced candidate
export function toEnhancedCandidate(dbCandidate: DatabaseCandidate): EnhancedCandidate {
  return {
    ...dbCandidate,
    parsed_resume_data: parseJsonField(dbCandidate.parsed_resume_data, {} as ParsedResumeData),
    stage_history: parseJsonField(dbCandidate.stage_history, [] as StageMovement[])
  };
}

// Convert database job (from jobs table or v_job_postings view) to UI JobPosting
export function toJobPosting(dbJob: any): JobPosting {
  return {
    id: dbJob.id,
    created_at: dbJob.created_at,
    updated_at: dbJob.updated_at,
    title: dbJob.title || '',
    description: dbJob.description_md || dbJob.description || '',
    requirements: Array.isArray(dbJob.requirements) ? dbJob.requirements.join('\n') : (dbJob.requirements || ''),
    responsibilities: dbJob.responsibilities || '',
    department: dbJob.department || '',
    location: dbJob.location || '',
    salary_range: dbJob.salary_range || (dbJob.salary_min && dbJob.salary_max ? `${dbJob.salary_min} - ${dbJob.salary_max}` : ''),
    job_type: dbJob.job_type || dbJob.employment_type || 'full-time',
    status: dbJob.status || 'draft',
    organization_id: dbJob.organization_id || dbJob.tenant_id || '',
    workspace_id: dbJob.workspace_id || dbJob.tenant_id || '',
    experience_level: dbJob.experience_level || 'entry',
    employment_type: dbJob.employment_type || 'full-time',
    website: dbJob.organizations?.website || undefined,
    organizations: dbJob.organizations ? {
      id: dbJob.organizations.id,
      name: dbJob.organizations.name,
      logo_url: dbJob.organizations.logo_url,
      industry: dbJob.organizations.industry,
      website: dbJob.organizations.website || undefined
    } : undefined
  };
}

// Convert database interview with proper type casting
export function toInterview(dbInterview: any): Interview {
  return {
    ...dbInterview,
    interview_type: dbInterview.interview_type as 'phone' | 'video' | 'in-person',
    feedback: parseJsonField(dbInterview.feedback, {} as Record<string, any>),
    candidates: dbInterview.candidates ? toEnhancedCandidate(dbInterview.candidates) : undefined,
    job_postings: dbInterview.job_postings || dbInterview.jobs ? toJobPosting(dbInterview.job_postings || dbInterview.jobs) : undefined
  };
}
