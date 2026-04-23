import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AIAnalysisRequest {
  workspaceId: string;
  analysisType: 'comprehensive' | 'targeted' | 'predictive' | 'correlation';
  dataTypes: string[];
  timeframe?: string;
  focusAreas?: string[];
}

interface AIInsight {
  insight_type: string;
  title: string;
  description: string;
  confidence_score: number;
  category: string;
  priority: string;
  action_items: string[];
  supporting_data: any;
  timeframe: string;
}

interface AIAnalysisResponse {
  success: boolean;
  insights: AIInsight[];
  recommendations: any[];
  metadata: {
    dataPoints: number;
    analysisType: string;
    confidence: number;
    timestamp: string;
  };
}

export const useAIAnalytics = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAIAnalysis = useCallback(async (request: AIAnalysisRequest): Promise<AIAnalysisResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      console.log('Running AI analysis:', request);
      
      const { data: result, error } = await supabase.functions.invoke('ai-analytics-engine', {
        body: request
      });

      if (error) {
        console.error('AI Analytics function error:', error);
        throw error;
      }

      console.log('AI Analytics response:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'AI analysis failed');
      }

      toast.success('AI Analysis Complete', {
        description: `Generated ${result.insights.length} insights with ${result.metadata.confidence}% confidence`
      });

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'AI analysis failed';
      setError(errorMessage);
      console.error('AI analysis error:', err);
      
      toast.error('AI Analysis Failed', {
        description: errorMessage
      });
      
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const runComprehensiveAnalysis = useCallback(async (workspaceId: string, timeframe: string = '30d') => {
    return runAIAnalysis({
      workspaceId,
      analysisType: 'comprehensive',
      dataTypes: ['user_behavior', 'system_performance', 'business_metrics', 'department_analytics'],
      timeframe
    });
  }, [runAIAnalysis]);

  const runTargetedAnalysis = useCallback(async (
    workspaceId: string, 
    focusAreas: string[], 
    dataTypes: string[] = ['user_behavior', 'business_metrics']
  ) => {
    return runAIAnalysis({
      workspaceId,
      analysisType: 'targeted',
      dataTypes,
      focusAreas
    });
  }, [runAIAnalysis]);

  const runPredictiveAnalysis = useCallback(async (
    workspaceId: string, 
    timeframe: string = '60d'
  ) => {
    return runAIAnalysis({
      workspaceId,
      analysisType: 'predictive',
      dataTypes: ['user_behavior', 'business_metrics'],
      timeframe,
      focusAreas: ['forecasting', 'trend_prediction', 'risk_assessment']
    });
  }, [runAIAnalysis]);

  return {
    runAIAnalysis,
    runComprehensiveAnalysis,
    runTargetedAnalysis,
    runPredictiveAnalysis,
    loading,
    error
  };
};