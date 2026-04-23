
import { 
  JobPosting, 
  Candidate, 
  JobApplication,
  DbJobPosting,
  DbCandidate,
  DbJobApplication
} from "../../types/recruitmentTypes";

// Helper functions for type conversion
export const convertDbJobToJobPosting = (dbJob: DbJobPosting): JobPosting => ({
  id: dbJob.id,
  title: dbJob.title,
  description: dbJob.description,
  requirements: dbJob.requirements,
  status: dbJob.status as 'draft' | 'published' | 'closed', // Type assertion
  department: dbJob.department,
  job_type: dbJob.job_type,
  location: dbJob.location,
  salary_range: dbJob.salary_range,
  created_by: dbJob.user_id,
  created_at: new Date(dbJob.created_at),
  updated_at: new Date(dbJob.updated_at),
  workspace_id: dbJob.workspace_id,
  responsibilities: dbJob.responsibilities,
  experience_level: dbJob.experience_level,
  deadline: dbJob.deadline ? new Date(dbJob.deadline) : undefined,
  published_at: dbJob.published_at ? new Date(dbJob.published_at) : undefined
});

export const convertDbCandidateToCandidate = (dbCandidate: DbCandidate): Candidate => ({
  id: dbCandidate.id,
  first_name: dbCandidate.first_name,
  last_name: dbCandidate.last_name,
  email: dbCandidate.email,
  phone: dbCandidate.phone,
  status: dbCandidate.status as 'new' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected',
  education: dbCandidate.education,
  experience_years: dbCandidate.experience_years,
  skills: dbCandidate.skills || [],
  resume_url: dbCandidate.resume_url,
  cover_letter_url: dbCandidate.cover_letter_url,
  notes: dbCandidate.notes,
  source: dbCandidate.source,
  created_at: new Date(dbCandidate.created_at),
  updated_at: new Date(dbCandidate.updated_at),
  user_id: dbCandidate.user_id,
  workspace_id: dbCandidate.workspace_id
});

export const convertDbJobApplicationToJobApplication = (dbApp: DbJobApplication): JobApplication => ({
  id: dbApp.id,
  candidate_id: dbApp.candidate_id,
  job_id: dbApp.job_posting_id,
  status: dbApp.status as 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected',
  notes: dbApp.notes,
  application_date: new Date(dbApp.application_date),
  current_stage: (dbApp.current_stage || 'application_review') as 'application_review' | 'phone_screening' | 'technical_interview' | 'final_interview' | 'offer_stage',
  last_updated: new Date(dbApp.updated_at),
  user_id: dbApp.user_id,
  rating: dbApp.rating,
  interviewer_notes: dbApp.interviewer_notes,
  // Include related job and candidate info if available
  job: dbApp.job ? {
    id: dbApp.job.id, 
    title: dbApp.job.title,
    location: dbApp.job.location,
    job_type: dbApp.job.job_type,
    description: '',
    status: 'published' as const,
    created_by: '',
    created_at: new Date(),
    updated_at: new Date()
  } : undefined,
  candidate: dbApp.candidate ? {
    id: dbApp.candidate.id,
    first_name: dbApp.candidate.first_name,
    last_name: dbApp.candidate.last_name,
    email: dbApp.candidate.email,
    status: 'new' as const,
    created_at: new Date(),
    updated_at: new Date()
  } : undefined,
  job_posting_id: dbApp.job_posting_id
});
