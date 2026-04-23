import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface InterviewSchedule {
  id: string;
  workspace_id: string;
  application_id: string;
  interview_type: 'phone' | 'video' | 'in_person' | 'technical' | 'panel';
  scheduled_date: string;
  duration_minutes: number;
  interviewer_ids: string[];
  candidate_id: string;
  meeting_link?: string;
  location?: string;
  agenda?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
  feedback: any[];
  rating?: number;
  outcome?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AIInsight {
  id: string;
  workspace_id: string;
  candidate_id: string;
  job_posting_id: string;
  match_score: number;
  ai_reasoning: string;
  skills_match: any;
  experience_match: any;
  cultural_fit_score: number;
  risk_factors: any[];
  recommendations: any[];
  generated_at: string;
  created_at: string;
}

export interface EmailTemplate {
  id: string;
  workspace_id: string;
  template_name: string;
  template_type: 'interview_invite' | 'rejection' | 'offer' | 'follow_up' | 'welcome';
  subject_line: string;
  email_body: string;
  variables: any[];
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface PipelineStage {
  id: string;
  workspace_id: string;
  stage_name: string;
  stage_order: number;
  stage_color: string;
  auto_email_template_id?: string;
  requirements: any[];
  is_final_stage: boolean;
  created_at: string;
  updated_at: string;
}

export const useEnhancedRecruitment = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Get workspace ID
  const { data: workspaceId } = useQuery({
    queryKey: ['user-workspace', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      const { data } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();
      return data?.workspace_id;
    },
    enabled: !!user?.id,
  });

  // Get enhanced recruitment data
  const query = useQuery({
    queryKey: ['enhanced_recruitment_data', workspaceId],
    queryFn: async () => {
      if (!workspaceId) throw new Error('No workspace found');

      const [
        { data: interviews },
        { data: aiInsights },
        { data: emailTemplates },
        { data: pipelineStages },
        { data: metrics }
      ] = await Promise.all([
        supabase
          .from('recruitment_interviews')
          .select(`
            *,
            candidate:recruitment_candidates!candidate_id(first_name, last_name, email),
            application:recruitment_applications!application_id(*)
          `)
          .eq('workspace_id', workspaceId)
          .order('interview_date', { ascending: true }),

        supabase
          .from('ai_candidate_recommendations')
          .select(`
            *,
            candidate:recruitment_candidates!candidate_id(first_name, last_name)
          `)
          .eq('client_project_id', workspaceId)
          .order('match_score', { ascending: false }),

        supabase
          .from('ai_templates')
          .select('*')
          .eq('user_id', user?.id)
          .order('template_name'),

        supabase
          .from('recruitment_job_postings')
          .select('*')
          .eq('workspace_id', workspaceId)
          .order('created_at'),

        supabase
          .rpc('calculate_recruitment_metrics', { p_workspace_id: workspaceId })
      ]);

      return {
        interviews: interviews || [],
        aiInsights: aiInsights || [],
        emailTemplates: emailTemplates || [],
        pipelineStages: pipelineStages || [],
        metrics: metrics || {},
        workspaceId
      };
    },
    enabled: !!workspaceId,
    refetchInterval: 2 * 60 * 1000, // Refresh every 2 minutes
  });

  // Mutations
  const scheduleInterview = useMutation({
    mutationFn: async (interviewData: any) => {
      const { data, error } = await supabase
        .from('recruitment_interviews')
        .insert({
          ...interviewData,
          workspace_id: workspaceId
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enhanced_recruitment_data'] });
      toast.success('Interview scheduled successfully');
    },
    onError: (error) => {
      toast.error('Failed to schedule interview');
      console.error('Error scheduling interview:', error);
    }
  });

  const updateInterviewStatus = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const { data, error } = await supabase
        .from('recruitment_interviews')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enhanced_recruitment_data'] });
      toast.success('Interview updated successfully');
    },
    onError: () => {
      toast.error('Failed to update interview');
    }
  });

  const createEmailTemplate = useMutation({
    mutationFn: async (templateData: any) => {
      const { data, error } = await supabase
        .from('ai_templates')
        .insert({
          ...templateData,
          user_id: user?.id
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enhanced_recruitment_data'] });
      toast.success('Email template created successfully');
    },
    onError: () => {
      toast.error('Failed to create email template');
    }
  });

  const updatePipelineStage = useMutation({
    mutationFn: async ({ applicationId, stageId }: { applicationId: string; stageId: string }) => {
      const { data, error } = await supabase
        .from('recruitment_applications')
        .update({ 
          pipeline_stage_id: stageId,
          updated_at: new Date().toISOString()
        })
        .eq('id', applicationId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enhanced_recruitment_data'] });
      queryClient.invalidateQueries({ queryKey: ['recruitment_data'] });
      toast.success('Candidate moved to next stage');
    },
    onError: () => {
      toast.error('Failed to update pipeline stage');
    }
  });

  const generateAIInsights = useMutation({
    mutationFn: async ({ candidateId, jobPostingId }: { candidateId: string; jobPostingId: string }) => {
      // Call AI matching edge function
      const { data, error } = await supabase.functions.invoke('enhanced-ai-matching', {
        body: {
          candidateId,
          jobPostingId,
          workspaceId
        }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enhanced_recruitment_data'] });
      toast.success('AI insights generated successfully');
    },
    onError: () => {
      toast.error('Failed to generate AI insights');
    }
  });

  const sendAutomatedEmail = useMutation({
    mutationFn: async ({ 
      templateId, 
      candidateId, 
      variables 
    }: { 
      templateId: string; 
      candidateId: string; 
      variables: Record<string, any> 
    }) => {
      const { data, error } = await supabase.functions.invoke('send-recruitment-email', {
        body: {
          templateId,
          candidateId,
          variables,
          workspaceId
        }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Email sent successfully');
    },
    onError: () => {
      toast.error('Failed to send email');
    }
  });

  return {
    ...query.data,
    isLoading: query.isLoading,
    error: query.error,
    
    // Actions
    scheduleInterview: scheduleInterview.mutate,
    isSchedulingInterview: scheduleInterview.isPending,
    
    updateInterviewStatus: updateInterviewStatus.mutate,
    isUpdatingInterview: updateInterviewStatus.isPending,
    
    createEmailTemplate: createEmailTemplate.mutate,
    isCreatingTemplate: createEmailTemplate.isPending,
    
    updatePipelineStage: updatePipelineStage.mutate,
    isUpdatingStage: updatePipelineStage.isPending,
    
    generateAIInsights: generateAIInsights.mutate,
    isGeneratingInsights: generateAIInsights.isPending,
    
    sendAutomatedEmail: sendAutomatedEmail.mutate,
    isSendingEmail: sendAutomatedEmail.isPending,

    // Helper functions
    getUpcomingInterviews: () => query.data?.interviews?.filter(
      interview => interview.status === 'scheduled' && 
      new Date(interview.scheduled_date) >= new Date()
    ) || [],
    
    getHighMatchCandidates: () => query.data?.aiInsights?.filter(
      insight => insight.match_score >= 80
    ) || [],
    
    getInterviewsByCandidate: (candidateId: string) => query.data?.interviews?.filter(
      interview => interview.application_id === candidateId
    ) || []
  };
};