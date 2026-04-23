import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type PipelineStage = 'new' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';

export interface PipelineCandidate {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  status: PipelineStage;
  skills: string[];
  experience_years?: number;
  current_position?: string;
  current_company?: string;
  source?: string;
  resume_url?: string;
  linkedin_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  // Application data if linked
  application_id?: string;
  job_title?: string;
  match_score?: number;
  application_date?: string;
}

export interface PipelineStageConfig {
  id: PipelineStage;
  title: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export const PIPELINE_STAGES: PipelineStageConfig[] = [
  { 
    id: 'new', 
    title: 'New', 
    color: 'text-blue-700', 
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  { 
    id: 'screening', 
    title: 'Screening', 
    color: 'text-yellow-700', 
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
  { 
    id: 'interview', 
    title: 'Interview', 
    color: 'text-purple-700', 
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200'
  },
  { 
    id: 'offer', 
    title: 'Offer', 
    color: 'text-green-700', 
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200'
  },
  { 
    id: 'hired', 
    title: 'Hired', 
    color: 'text-emerald-700', 
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200'
  },
  { 
    id: 'rejected', 
    title: 'Rejected', 
    color: 'text-red-700', 
    bgColor: 'bg-red-50',
    borderColor: 'border-red-200'
  }
];

export const usePipelineCandidates = () => {
  const [candidates, setCandidates] = useState<PipelineCandidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCandidates = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch candidates with their applications
      const { data: candidatesData, error: candidatesError } = await supabase
        .from('recruitment_candidates')
        .select(`
          *,
          recruitment_applications (
            id,
            status,
            current_stage,
            application_date,
            match_score,
            recruitment_job_postings (
              title,
              job_title
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (candidatesError) throw candidatesError;

      // Transform data
      const transformedCandidates: PipelineCandidate[] = (candidatesData || []).map(candidate => {
        const application = candidate.recruitment_applications?.[0];
        const jobPosting = application?.recruitment_job_postings;
        
        return {
          id: candidate.id,
          first_name: candidate.first_name,
          last_name: candidate.last_name,
          email: candidate.email,
          phone: candidate.phone,
          status: (candidate.status || 'new') as PipelineStage,
          skills: candidate.skills || [],
          experience_years: candidate.experience_years,
          current_position: candidate.current_position,
          current_company: candidate.current_company,
          source: candidate.source,
          resume_url: candidate.resume_url,
          linkedin_url: candidate.linkedin_url,
          notes: candidate.notes,
          created_at: candidate.created_at,
          updated_at: candidate.updated_at,
          application_id: application?.id,
          job_title: jobPosting?.title || jobPosting?.job_title,
          match_score: application?.match_score,
          application_date: application?.application_date
        };
      });

      setCandidates(transformedCandidates);
    } catch (err: any) {
      console.error('Error loading pipeline candidates:', err);
      setError(err.message);
      toast.error('Failed to load candidates');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateCandidateStage = useCallback(async (
    candidateId: string, 
    newStage: PipelineStage,
    previousStage: PipelineStage
  ) => {
    try {
      // Optimistically update the UI
      setCandidates(prev => 
        prev.map(c => c.id === candidateId ? { ...c, status: newStage } : c)
      );

      // Update in database
      const { error: updateError } = await supabase
        .from('recruitment_candidates')
        .update({ 
          status: newStage,
          updated_at: new Date().toISOString()
        })
        .eq('id', candidateId);

      if (updateError) throw updateError;

      // Record stage movement
      const { data: { user } } = await supabase.auth.getUser();
      
      await supabase.from('candidate_stage_movements').insert({
        candidate_id: candidateId,
        from_stage: previousStage,
        to_stage: newStage,
        moved_by: user?.id,
        moved_at: new Date().toISOString()
      });

      toast.success(`Moved to ${PIPELINE_STAGES.find(s => s.id === newStage)?.title}`);
    } catch (err: any) {
      console.error('Error updating candidate stage:', err);
      // Revert optimistic update
      setCandidates(prev => 
        prev.map(c => c.id === candidateId ? { ...c, status: previousStage } : c)
      );
      toast.error('Failed to update candidate stage');
    }
  }, []);

  const getCandidatesByStage = useCallback((stage: PipelineStage) => {
    return candidates.filter(c => c.status === stage);
  }, [candidates]);

  const getStageCounts = useCallback(() => {
    return PIPELINE_STAGES.reduce((acc, stage) => {
      acc[stage.id] = candidates.filter(c => c.status === stage.id).length;
      return acc;
    }, {} as Record<PipelineStage, number>);
  }, [candidates]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  // Set up realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('pipeline-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'recruitment_candidates' },
        () => {
          loadCandidates();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadCandidates]);

  return {
    candidates,
    isLoading,
    error,
    loadCandidates,
    updateCandidateStage,
    getCandidatesByStage,
    getStageCounts
  };
};
