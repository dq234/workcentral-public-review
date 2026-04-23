/**
 * Job Posting Service - Uses v_job_postings compatibility view
 */

import { supabase } from "@/integrations/supabase/client";
import { JobPosting } from "../types/recruitmentTypes";
import { toast } from "sonner";

// Convert view data to JobPosting type
const convertViewToJobPosting = (data: any): JobPosting => ({
  id: data.id,
  title: data.title,
  description: data.description || '',
  requirements: Array.isArray(data.requirements) ? data.requirements.join('\n') : (data.requirements || ''),
  status: (data.status || 'draft') as 'draft' | 'published' | 'closed',
  department: data.department,
  job_type: data.job_type || data.employment_type || '',
  location: data.location || '',
  salary_range: data.salary_range,
  created_by: data.user_id || '',
  created_at: new Date(data.created_at),
  updated_at: new Date(data.updated_at || data.created_at),
  workspace_id: data.workspace_id,
  responsibilities: data.responsibilities,
  experience_level: data.experience_level
});

export const fetchJobPostings = async (): Promise<JobPosting[]> => {
  try {
    const { data, error } = await supabase
      .from('v_job_postings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(convertViewToJobPosting);
  } catch (error: any) {
    console.error('Error fetching job postings:', error.message);
    toast.error('Failed to fetch job postings');
    return [];
  }
};

export const createJobPosting = async (jobPosting: Omit<JobPosting, 'id' | 'created_at' | 'updated_at'>): Promise<JobPosting | null> => {
  try {
    const { data: userData } = await supabase.auth.getUser();
    if (!userData?.user?.id) {
      toast.error('You must be logged in');
      return null;
    }
    
    const { data, error } = await supabase
      .from('jobs')
      .insert([{
        title: jobPosting.title,
        description_md: jobPosting.description,
        status: jobPosting.status,
        department: jobPosting.department,
        employment_type: jobPosting.job_type,
        location: jobPosting.location,
        is_public: jobPosting.status === 'published',
        created_by: userData.user.id,
        tenant_id: jobPosting.workspace_id || userData.user.id
      }])
      .select()
      .single();

    if (error) throw error;
    toast.success('Job posting created successfully');
    
    const { data: viewData } = await supabase
      .from('v_job_postings')
      .select('*')
      .eq('id', data.id)
      .single();
    return viewData ? convertViewToJobPosting(viewData) : null;
  } catch (error: any) {
    console.error('Error creating job posting:', error.message);
    toast.error('Failed to create job posting');
    return null;
  }
};

export const updateJobPosting = async (id: string, updates: Partial<JobPosting>): Promise<JobPosting | null> => {
  try {
    const dbUpdates: Record<string, any> = {};
    if (updates.title) dbUpdates.title = updates.title;
    if (updates.description) dbUpdates.description_md = updates.description;
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.department) dbUpdates.department = updates.department;
    if (updates.job_type) dbUpdates.employment_type = updates.job_type;
    if (updates.location) dbUpdates.location = updates.location;

    const { error } = await supabase.from('jobs').update(dbUpdates).eq('id', id);
    if (error) throw error;
    toast.success('Job posting updated successfully');
    
    const { data: viewData } = await supabase.from('v_job_postings').select('*').eq('id', id).single();
    return viewData ? convertViewToJobPosting(viewData) : null;
  } catch (error: any) {
    console.error('Error updating job posting:', error.message);
    toast.error('Failed to update job posting');
    return null;
  }
};

export const deleteJobPosting = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase.from('jobs').delete().eq('id', id);
    if (error) throw error;
    toast.success('Job posting deleted successfully');
    return true;
  } catch (error: any) {
    console.error('Error deleting job posting:', error.message);
    toast.error('Failed to delete job posting');
    return false;
  }
};
