
export interface JobPosting {
  id: string;
  title: string;
  description: string;
  requirements?: string;
  responsibilities?: string;
  location: string;
  job_type: string;
  salary_range?: string;
  department?: string;
  experience_level?: string;
  deadline?: Date;
  status: 'draft' | 'published' | 'closed';
  created_by: string;
  created_at: Date;
  updated_at: Date;
  published_at?: Date;
  // Database specific fields
  user_id?: string;
  workspace_id?: string;
}

export interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  resume_url?: string;
  cover_letter_url?: string;
  skills?: string[];
  experience_years?: number;
  education?: string;
  status: 'new' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';
  notes?: string;
  source?: string;
  created_at: Date;
  updated_at: Date;
  // Database specific fields
  user_id?: string;
  workspace_id?: string;
}

export interface JobApplication {
  id: string;
  job_id: string;
  candidate_id: string;
  status: 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';
  current_stage: 'application_review' | 'phone_screening' | 'technical_interview' | 'final_interview' | 'offer_stage';
  application_date: Date;
  last_updated: Date;
  interviewer_notes?: string;
  rating?: number;
  job?: JobPosting;
  candidate?: Candidate;
  // Database specific fields
  job_posting_id?: string;
  user_id?: string;
  notes?: string;
}

export interface Interview {
  id: string;
  application_id: string;
  interview_type: 'phone' | 'video' | 'in-person';
  scheduled_date: Date;
  duration_minutes: number;
  interviewers: string[];
  location?: string;
  meeting_link?: string;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  feedback?: string;
  created_at: Date;
  updated_at: Date;
}

// Database to application model mappings
export type DbJobPosting = {
  id: string;
  title: string;
  description: string;
  requirements?: string;
  status: string;
  department?: string;
  job_type: string;
  location: string;
  salary_range?: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  workspace_id?: string;
  responsibilities?: string;
  experience_level?: string;
  deadline?: string;
  published_at?: string;
};

export type DbCandidate = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  resume_url?: string;
  cover_letter_url?: string;
  skills?: string[];
  experience_years?: number;
  education?: string;
  status: string;
  notes?: string;
  source?: string;
  created_at: string;
  updated_at: string;
  user_id: string;
  workspace_id?: string;
};

export type DbJobApplication = {
  id: string;
  candidate_id: string;
  job_posting_id: string;
  status: string;
  notes?: string;
  application_date: string;
  updated_at: string;
  user_id: string;
  current_stage?: string;
  rating?: number;
  interviewer_notes?: string;
  job?: {
    id: string;
    title: string;
    location: string;
    job_type: string;
  };
  candidate?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
};
