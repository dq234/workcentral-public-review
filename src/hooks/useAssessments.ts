import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

export interface AssessmentData {
  surveyType: string;
  surveyData: Record<string, any>;
  workspaceId?: string;
}

export interface AssessmentResults {
  score: number;
  recommendations: Array<{
    title: string;
    description: string;
    priority: 'high' | 'medium' | 'low';
    category: string;
  }>;
  insights: Record<string, any>;
  actionItems: Array<{
    task: string;
    description: string;
    timeframe: string;
    category: string;
  }>;
}

export interface ProcessedAssessment {
  success: boolean;
  surveyId: string;
  resultId: string;
  reportId?: string;
  results: AssessmentResults;
}

export function useAssessments() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [assessmentResults, setAssessmentResults] = useState<ProcessedAssessment | null>(null);
  const { activeWorkspace } = useWorkspace();

  const processAssessment = async (data: AssessmentData): Promise<ProcessedAssessment | null> => {
    setIsProcessing(true);
    try {
      const { data: result, error } = await supabase.functions.invoke('process-assessment', {
        body: {
          surveyType: data.surveyType,
          surveyData: data.surveyData,
          workspaceId: data.workspaceId || activeWorkspace?.id
        }
      });

      if (error) {
        console.error('Error processing assessment:', error);
        toast.error('Failed to process assessment', {
          description: 'Please try again later or contact support.'
        });
        return null;
      }

      setAssessmentResults(result);
      toast.success('Assessment completed!', {
        description: 'Your personalized recommendations are ready.'
      });
      
      return result;
    } catch (error) {
      console.error('Assessment processing error:', error);
      toast.error('Assessment processing failed', {
        description: 'An unexpected error occurred. Please try again.'
      });
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const saveAssessmentProgress = async (
    surveyType: string, 
    surveyData: Record<string, any>, 
    completionPercentage: number
  ) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return null;

      const { data, error } = await supabase
        .from('assessment_surveys')
        .upsert({
          user_id: user.user.id,
          workspace_id: activeWorkspace?.id,
          survey_type: surveyType,
          survey_data: surveyData,
          completion_percentage: completionPercentage,
          completion_status: completionPercentage >= 100 ? 'completed' : 'in_progress'
        }, {
          onConflict: 'user_id,survey_type,workspace_id'
        })
        .select()
        .single();

      if (error) {
        console.error('Error saving assessment progress:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Save progress error:', error);
      return null;
    }
  };

  const getAssessmentHistory = async (surveyType?: string) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return [];

      let query = supabase
        .from('assessment_surveys')
        .select(`
          *,
          assessment_results (
            *,
            assessment_reports (*)
          )
        `)
        .eq('user_id', user.user.id)
        .order('created_at', { ascending: false });

      if (surveyType) {
        query = query.eq('survey_type', surveyType);
      }

      if (activeWorkspace?.id) {
        query = query.eq('workspace_id', activeWorkspace.id);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching assessment history:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Get history error:', error);
      return [];
    }
  };

  const getAssessmentReport = async (resultId: string) => {
    try {
      const { data, error } = await supabase
        .from('assessment_reports')
        .select('*')
        .eq('result_id', resultId)
        .single();

      if (error) {
        console.error('Error fetching assessment report:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Get report error:', error);
      return null;
    }
  };

  return {
    processAssessment,
    saveAssessmentProgress,
    getAssessmentHistory,
    getAssessmentReport,
    isProcessing,
    assessmentResults,
    setAssessmentResults
  };
}