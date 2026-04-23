
import { supabase } from "@/integrations/supabase/client";
import { Candidate } from "../types/recruitmentTypes";
import { toast } from "sonner";
import { convertDbCandidateToCandidate } from "./utils/converters";

export const fetchCandidates = async (): Promise<Candidate[]> => {
  try {
    const { data, error } = await supabase
      .from('candidates')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    
    // Transform database response to match our Candidate type
    return (data || []).map(convertDbCandidateToCandidate);
  } catch (error: any) {
    console.error('Error fetching candidates:', error.message);
    toast.error('Failed to fetch candidates');
    return [];
  }
};

export const createCandidate = async (candidate: Omit<Candidate, 'id' | 'created_at' | 'updated_at'>): Promise<Candidate | null> => {
  try {
    // Transform our type to match database structure
    const dbCandidate = {
      first_name: candidate.first_name,
      last_name: candidate.last_name,
      email: candidate.email,
      phone: candidate.phone,
      status: candidate.status,
      education: candidate.education,
      experience_years: candidate.experience_years,
      skills: candidate.skills,
      resume_url: candidate.resume_url,
      cover_letter_url: candidate.cover_letter_url,
      notes: candidate.notes,
      source: candidate.source,
      user_id: candidate.user_id,
      workspace_id: candidate.workspace_id
    };

    const { data, error } = await supabase
      .from('candidates')
      .insert([dbCandidate])
      .select()
      .single();

    if (error) throw error;
    
    // Transform response back to our type
    if (data) {
      toast.success('Candidate added successfully');
      return convertDbCandidateToCandidate(data);
    }
    return null;
  } catch (error: any) {
    console.error('Error creating candidate:', error.message);
    toast.error('Failed to add candidate');
    return null;
  }
};

export const updateCandidate = async (id: string, updates: Partial<Candidate>): Promise<Candidate | null> => {
  try {
    // Transform our type to match database fields
    const dbUpdates: Record<string, any> = { ...updates };
    
    // Handle specific date fields
    if (updates.created_at) {
      dbUpdates.created_at = updates.created_at.toISOString();
    }
    if (updates.updated_at) {
      dbUpdates.updated_at = updates.updated_at.toISOString();
    }

    const { data, error } = await supabase
      .from('candidates')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    // Transform response back to our type
    if (data) {
      toast.success('Candidate updated successfully');
      return convertDbCandidateToCandidate(data);
    }
    return null;
  } catch (error: any) {
    console.error('Error updating candidate:', error.message);
    toast.error('Failed to update candidate');
    return null;
  }
};

export const deleteCandidate = async (id: string): Promise<boolean> => {
  try {
    const { error } = await supabase
      .from('candidates')
      .delete()
      .eq('id', id);

    if (error) throw error;
    toast.success('Candidate deleted successfully');
    return true;
  } catch (error: any) {
    console.error('Error deleting candidate:', error.message);
    toast.error('Failed to delete candidate');
    return false;
  }
};
