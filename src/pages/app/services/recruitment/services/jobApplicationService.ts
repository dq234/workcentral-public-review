/**
 * Job Application Service - Uses canonical 'applications' table
 */

import { supabase } from "@/integrations/supabase/client";
import { JobApplication } from "../types/recruitmentTypes";
import { toast } from "sonner";

export const fetchJobApplications = async (): Promise<JobApplication[]> => {
  try {
    const { data, error } = await supabase
      .from('applications')
      .select(`*, job:jobs(id, title, location, employment_type), candidate:candidates(id, first_name, last_name, email)`)
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    return (data || []).map((app: any) => ({
      id: app.id,
      candidate_id: app.candidate_id,
      job_id: app.job_id,
      job_posting_id: app.job_id,
      status: (app.status || 'applied') as any,
      current_stage: 'application_review' as any,
      application_date: new Date(app.created_at),
      last_updated: new Date(app.updated_at || app.created_at),
      notes: typeof app.application_data === 'object' ? app.application_data?.cover_letter : '',
      rating: app.match_score,
      job: app.job ? {
        id: app.job.id, title: app.job.title, location: app.job.location, job_type: app.job.employment_type || '',
        description: '', status: 'published' as const, created_by: '', created_at: new Date(), updated_at: new Date()
      } : undefined,
      candidate: app.candidate ? {
        id: app.candidate.id, first_name: app.candidate.first_name, last_name: app.candidate.last_name,
        email: app.candidate.email, status: 'new' as const, created_at: new Date(), updated_at: new Date()
      } : undefined
    }));
  } catch (error: any) {
    console.error('Error fetching job applications:', error.message);
    toast.error('Failed to fetch job applications');
    return [];
  }
};

export const createJobApplication = async (application: Omit<JobApplication, 'id' | 'application_date' | 'last_updated'>): Promise<JobApplication | null> => {
  try {
    const { data: job } = await supabase.from('jobs').select('tenant_id').eq('id', application.job_id).single();
    
    const { data, error } = await supabase
      .from('applications')
      .insert([{
        candidate_id: application.candidate_id,
        job_id: application.job_id,
        status: application.status || 'applied',
        tenant_id: job?.tenant_id,
        match_score: application.rating
      }])
      .select()
      .single();

    if (error) throw error;
    toast.success('Job application created successfully');
    return data ? { ...application, id: data.id, application_date: new Date(data.created_at), last_updated: new Date(data.created_at) } : null;
  } catch (error: any) {
    console.error('Error creating job application:', error.message);
    toast.error('Failed to create job application');
    return null;
  }
};

export const updateJobApplication = async (id: string, updates: Partial<JobApplication>): Promise<JobApplication | null> => {
  try {
    const dbUpdates: Record<string, any> = {};
    if (updates.status) dbUpdates.status = updates.status;
    if (updates.rating) dbUpdates.match_score = updates.rating;

    const { data, error } = await supabase.from('applications').update(dbUpdates).eq('id', id).select().single();
    if (error) throw error;
    toast.success('Job application updated successfully');
    return data ? { id: data.id, candidate_id: data.candidate_id, job_id: data.job_id, status: data.status as any, current_stage: 'application_review' as any, application_date: new Date(data.created_at), last_updated: new Date(data.updated_at) } : null;
  } catch (error: any) {
    console.error('Error updating job application:', error.message);
    toast.error('Failed to update job application');
    return null;
  }
};

export const deleteJobApplication = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase.from('applications').delete().eq('id', id);
    if (error) throw error;
    toast.success('Job application deleted successfully');
    return true;
  } catch (error: any) {
    console.error('Error deleting job application:', error.message);
    toast.error('Failed to delete job application');
    return false;
  }
};
