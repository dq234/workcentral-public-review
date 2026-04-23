import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ClientProject {
  id: string;
  client_name: string;
  project_title: string;
  status: string;
  priority: string;
  created_at: string;
  updated_at: string;
  client_email: string;
  assigned_recruiter?: string;
  budget_range?: string;
  deadline?: string;
  company_name: string;
}

interface Candidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  created_at: string;
  status: string;
  source: string;
  skills: any;
  experience_years?: number;
  current_role?: string;
  current_company?: string;
  linkedin_url?: string;
  resume_url?: string;
  reference_id?: string;
  rating?: number;
}

interface Application {
  id: string;
  candidate_id: string;
  job_posting_id: string;
  status: string;
  current_stage: string;
  application_date: string;
  updated_at: string;
  notes?: string;
  match_score?: number;
  reference_id?: string;
  rating?: number;
  zoho_status?: string;
}

interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  salary_range?: string;
  status: string;
  created_at: string;
  requirements: any;
  description?: string;
  job_description?: string;
  employment_type?: string;
  job_title: string;
  reference_id?: string;
  hiring_manager?: string;
  assigned_recruiters?: string[];
  target_date?: string;
  work_experience?: string;
  country?: string;
  city?: string;
  salary_display?: string;
  department?: string;
}



interface RecruitmentData {
  clientProjects: ClientProject[];
  candidates: Candidate[];
  applications: Application[];
  jobPostings: JobPosting[];
  interviews: any[];
  assessments: any[];
}

export const useRecruitmentData = (workspaceId?: string) => {
  const [data, setData] = useState<RecruitmentData>({
    clientProjects: [],
    candidates: [],
    applications: [],
    jobPostings: [],
    interviews: [],
    assessments: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRecruitmentData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Resolve workspaceId: use prop if provided, else look up from profile
      let resolvedWorkspaceId = workspaceId;
      if (!resolvedWorkspaceId) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('workspace_id')
          .eq('id', user.id)
          .single();
        resolvedWorkspaceId = profile?.workspace_id;
      }
      if (!resolvedWorkspaceId) throw new Error('No workspace found for user');

      const { data: clientProjects, error: projectsError } = await supabase
        .from('client_projects' as any)
        .select('*')
        .eq('workspace_id', resolvedWorkspaceId)
        .order('created_at', { ascending: false });

      if (projectsError) throw projectsError;

      const { data: candidates, error: candidatesError } = await supabase
        .from('recruitment_candidates')
        .select('*')
        .eq('workspace_id', resolvedWorkspaceId)
        .order('created_at', { ascending: false });

      if (candidatesError) throw candidatesError;

      const { data: applications, error: applicationsError } = await supabase
        .from('recruitment_applications')
        .select('*')
        .eq('workspace_id', resolvedWorkspaceId)
        .order('application_date', { ascending: false });

      if (applicationsError) throw applicationsError;

      const { data: jobPostings, error: jobPostingsError } = await supabase
        .from('recruitment_job_postings')
        .select('*')
        .eq('workspace_id', resolvedWorkspaceId)
        .order('created_at', { ascending: false });

      if (jobPostingsError) throw jobPostingsError;

      const { data: interviews, error: interviewsError } = await supabase
        .from('recruitment_interviews')
        .select('*')
        .eq('workspace_id', resolvedWorkspaceId)
        .order('scheduled_at', { ascending: false });

      if (interviewsError) throw interviewsError;

      const { data: assessments, error: assessmentsError } = await supabase
        .from('recruitment_assessments')
        .select('*')
        .eq('workspace_id', resolvedWorkspaceId)
        .order('created_at', { ascending: false });

      if (assessmentsError) throw assessmentsError;

      setData({
        clientProjects: ((clientProjects as any[]) || []).map((p: any) => ({
          ...p,
          status: p.status || 'active',
          priority: p.priority || 'medium'
        })),
        candidates: candidates || [],
        applications: applications || [],
        jobPostings: (jobPostings || []).map(j => ({
          ...j,
          title: j.title || j.job_title || '',
          company: j.company || ''
        })),
        interviews: interviews || [],
        assessments: assessments || []
      });

    } catch (error: any) {
      console.error('Error loading recruitment data:', error);
      setError(error.message);
      toast.error('Failed to load recruitment data');
    } finally {
      setIsLoading(false);
    }
  };

  const createClientProject = async (projectData: Partial<ClientProject>) => {
    try {
      const insertData = {
        company_name: projectData.company_name || projectData.client_name || '',
        client_name: projectData.client_name || '',
        client_email: projectData.client_email || '',
        project_title: projectData.project_title || '',
        status: projectData.status || 'active',
        priority: projectData.priority || 'medium',
        assigned_recruiter: projectData.assigned_recruiter,
        budget_range: projectData.budget_range,
        deadline: projectData.deadline
      };
      const { data, error } = await supabase
        .from('client_projects')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      toast.success('Client project created successfully');
      loadRecruitmentData();
      return data;
    } catch (error: any) {
      console.error('Error creating client project:', error);
      toast.error('Failed to create client project');
      throw error;
    }
  };

  const createCandidate = async (candidateData: Partial<Candidate>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();
      
      const insertData = {
        workspace_id: profile?.workspace_id || '',
        first_name: candidateData.first_name || '',
        last_name: candidateData.last_name || '',
        email: candidateData.email || '',
        phone: candidateData.phone,
        status: candidateData.status || 'active',
        source: candidateData.source || 'manual',
        skills: candidateData.skills,
        experience_years: candidateData.experience_years,
        current_role: candidateData.current_role,
        current_company: candidateData.current_company,
        linkedin_url: candidateData.linkedin_url,
        resume_url: candidateData.resume_url
      };
      const { data, error } = await supabase
        .from('recruitment_candidates')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      toast.success('Candidate created successfully');
      loadRecruitmentData();
      return data;
    } catch (error: any) {
      console.error('Error creating candidate:', error);
      toast.error('Failed to create candidate');
      throw error;
    }
  };

  const updateApplication = async (applicationId: string, updates: Partial<Application>) => {
    try {
      const { data, error } = await supabase
        .from('recruitment_applications')
        .update(updates)
        .eq('id', applicationId)
        .select()
        .single();

      if (error) throw error;

      toast.success('Application updated successfully');
      loadRecruitmentData();
      return data;
    } catch (error: any) {
      console.error('Error updating application:', error);
      toast.error('Failed to update application');
      throw error;
    }
  };

  useEffect(() => {
    loadRecruitmentData();
  }, [workspaceId]);

  return {
    data,
    isLoading,
    error,
    loadRecruitmentData,
    createClientProject,
    createCandidate,
    updateApplication
  };
};
