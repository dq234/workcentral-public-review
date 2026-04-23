import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface TalentSolutionsSurvey {
  id: string;
  email: string;
  survey_data: any;
  utm_data: any;
  conversion_source: string | null;
  completion_status: string;
  lead_score: any;
  ai_recommendations: any;
  followup_sent: boolean | null;
  team_notified: boolean | null;
  assigned_to?: string | null;
  status?: string;
  notes?: string | null;
  contact_history?: any;
  created_at: string;
  updated_at: string;
}

export const useTalentSolutionsSurveys = () => {
  const [surveys, setSurveys] = useState<TalentSolutionsSurvey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const fetchSurveys = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('talent_solutions_surveys')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Map the data to include default values for optional fields
      const surveyData = (data || []).map((survey: any) => ({
        ...survey,
        assigned_to: survey.assigned_to || null,
        status: survey.status || 'new',
        notes: survey.notes || null,
        contact_history: survey.contact_history || []
      }));
      
      setSurveys(surveyData);
    } catch (err) {
      console.error('Error fetching surveys:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
      toast({
        title: "Error",
        description: "Failed to fetch survey submissions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateSurveyStatus = async (id: string, status: string, notes?: string) => {
    try {
      const updates: any = { status, updated_at: new Date().toISOString() };
      if (notes !== undefined) updates.notes = notes;

      const { error } = await supabase
        .from('talent_solutions_surveys')
        .update(updates)
        .eq('id', id);

      if (error) throw error;

      setSurveys(prev => 
        prev.map(survey => 
          survey.id === id 
            ? { ...survey, ...updates }
            : survey
        )
      );

      toast({
        title: "Success",
        description: "Survey status updated successfully",
      });
    } catch (err) {
      console.error('Error updating survey:', err);
      toast({
        title: "Error",
        description: "Failed to update survey status",
        variant: "destructive"
      });
    }
  };

  const assignSurvey = async (id: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('talent_solutions_surveys')
        .update({ 
          assigned_to: userId,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setSurveys(prev => 
        prev.map(survey => 
          survey.id === id 
            ? { ...survey, assigned_to: userId, updated_at: new Date().toISOString() }
            : survey
        )
      );

      toast({
        title: "Success",
        description: "Survey assigned successfully",
      });
    } catch (err) {
      console.error('Error assigning survey:', err);
      toast({
        title: "Error",
        description: "Failed to assign survey",
        variant: "destructive"
      });
    }
  };

  const addContactHistory = async (id: string, contactData: any) => {
    try {
      const survey = surveys.find(s => s.id === id);
      if (!survey) return;

      const currentHistory = survey.contact_history || [];
      const newHistory = [...currentHistory, {
        ...contactData,
        timestamp: new Date().toISOString(),
        user_id: (await supabase.auth.getUser()).data.user?.id
      }];

      const { error } = await supabase
        .from('talent_solutions_surveys')
        .update({ 
          contact_history: newHistory,
          updated_at: new Date().toISOString()
        })
        .eq('id', id);

      if (error) throw error;

      setSurveys(prev => 
        prev.map(survey => 
          survey.id === id 
            ? { ...survey, contact_history: newHistory, updated_at: new Date().toISOString() }
            : survey
        )
      );

      toast({
        title: "Success",
        description: "Contact history updated",
      });
    } catch (err) {
      console.error('Error updating contact history:', err);
      toast({
        title: "Error",
        description: "Failed to update contact history",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    fetchSurveys();
  }, []);

  return {
    surveys,
    loading,
    error,
    fetchSurveys,
    updateSurveyStatus,
    assignSurvey,
    addContactHistory
  };
};