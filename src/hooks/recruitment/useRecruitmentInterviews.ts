import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface RecruitmentInterview {
  id: string;
  workspace_id: string;
  application_id: string;
  interview_type: string;
  interview_round: number | null;
  scheduled_date: string;
  duration_minutes: number | null;
  location: string | null;
  meeting_link: string | null;
  interviewer_ids: string[] | null;
  interview_notes: string | null;
  candidate_feedback: string | null;
  rating: number | null;
  recommendation: string | null;
  status: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // Joined data
  candidate?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    current_position: string | null;
  };
  job?: {
    id: string;
    title: string;
  };
}

export interface InterviewFilters {
  status?: string;
  type?: string;
  dateFrom?: Date;
  dateTo?: Date;
}

export function useRecruitmentInterviews() {
  const [interviews, setInterviews] = useState<RecruitmentInterview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<InterviewFilters>({});

  const fetchInterviews = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) return;

      let query = supabase
        .from('recruitment_interviews')
        .select(`
          *,
          recruitment_applications!inner(
            id,
            recruitment_candidates!inner(
              id,
              first_name,
              last_name,
              email,
              current_position
            ),
            recruitment_job_postings(
              id,
              title
            )
          )
        `)
        .eq('workspace_id', profile.workspace_id)
        .order('scheduled_date', { ascending: true });

      // Apply filters
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      if (filters.type) {
        query = query.eq('interview_type', filters.type);
      }
      if (filters.dateFrom) {
        query = query.gte('scheduled_date', filters.dateFrom.toISOString());
      }
      if (filters.dateTo) {
        query = query.lte('scheduled_date', filters.dateTo.toISOString());
      }

      const { data, error } = await query;

      if (error) throw error;

      // Transform data to flatten nested relationships
      const transformedInterviews: RecruitmentInterview[] = (data || []).map((interview: any) => ({
        ...interview,
        candidate: interview.recruitment_applications?.recruitment_candidates,
        job: interview.recruitment_applications?.recruitment_job_postings,
      }));

      setInterviews(transformedInterviews);
    } catch (error) {
      console.error('Error fetching interviews:', error);
      toast.error('Failed to load interviews');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const updateInterviewStatus = async (interviewId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('recruitment_interviews')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', interviewId);

      if (error) throw error;

      toast.success(`Interview marked as ${status}`);
      fetchInterviews();
    } catch (error) {
      console.error('Error updating interview:', error);
      toast.error('Failed to update interview');
    }
  };

  const updateInterviewFeedback = async (
    interviewId: string,
    feedback: {
      candidate_feedback?: string;
      rating?: number;
      recommendation?: string;
      interview_notes?: string;
    }
  ) => {
    try {
      const { error } = await supabase
        .from('recruitment_interviews')
        .update({ ...feedback, updated_at: new Date().toISOString() })
        .eq('id', interviewId);

      if (error) throw error;

      toast.success('Feedback saved successfully');
      fetchInterviews();
    } catch (error) {
      console.error('Error saving feedback:', error);
      toast.error('Failed to save feedback');
    }
  };

  const rescheduleInterview = async (
    interviewId: string,
    newDate: Date,
    duration?: number
  ) => {
    try {
      const updates: any = {
        scheduled_date: newDate.toISOString(),
        status: 'rescheduled',
        updated_at: new Date().toISOString()
      };
      if (duration) updates.duration_minutes = duration;

      const { error } = await supabase
        .from('recruitment_interviews')
        .update(updates)
        .eq('id', interviewId);

      if (error) throw error;

      toast.success('Interview rescheduled');
      fetchInterviews();
    } catch (error) {
      console.error('Error rescheduling interview:', error);
      toast.error('Failed to reschedule interview');
    }
  };

  const cancelInterview = async (interviewId: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('recruitment_interviews')
        .update({
          status: 'cancelled',
          interview_notes: reason ? `Cancelled: ${reason}` : null,
          updated_at: new Date().toISOString()
        })
        .eq('id', interviewId);

      if (error) throw error;

      toast.success('Interview cancelled');
      fetchInterviews();
    } catch (error) {
      console.error('Error cancelling interview:', error);
      toast.error('Failed to cancel interview');
    }
  };

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  // Group interviews by date for calendar view
  const interviewsByDate = interviews.reduce((acc, interview) => {
    const dateKey = new Date(interview.scheduled_date).toDateString();
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(interview);
    return acc;
  }, {} as Record<string, RecruitmentInterview[]>);

  // Get upcoming interviews (next 7 days)
  const upcomingInterviews = interviews.filter(i => {
    const interviewDate = new Date(i.scheduled_date);
    const now = new Date();
    const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    return interviewDate >= now && interviewDate <= weekFromNow && i.status === 'scheduled';
  });

  // Get today's interviews
  const todaysInterviews = interviews.filter(i => {
    const interviewDate = new Date(i.scheduled_date);
    const today = new Date();
    return interviewDate.toDateString() === today.toDateString() && i.status === 'scheduled';
  });

  return {
    interviews,
    isLoading,
    filters,
    setFilters,
    fetchInterviews,
    updateInterviewStatus,
    updateInterviewFeedback,
    rescheduleInterview,
    cancelInterview,
    interviewsByDate,
    upcomingInterviews,
    todaysInterviews
  };
}
