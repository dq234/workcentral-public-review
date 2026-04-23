import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AnalyticsRequest {
  workspaceId: string;
  analysisType: 'realtime' | 'trends' | 'predictions' | 'correlations';
  departments?: string[];
  timeframe?: string;
  metrics?: string[];
}

interface AnalyticsResponse {
  success: boolean;
  data: any;
  analysisType: string;
  timestamp: string;
}

export const useAdvancedAnalytics = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = useCallback(async (request: AnalyticsRequest): Promise<AnalyticsResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      console.log('Running advanced analytics:', request);
      
      const { data: result, error } = await supabase.functions.invoke('advanced-analytics-engine', {
        body: request
      });

      if (error) {
        console.error('Analytics function error:', error);
        throw error;
      }

      console.log('Analytics response:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'Analytics request failed');
      }

      toast.success('Analysis complete', {
        description: `Generated ${request.analysisType} insights`
      });

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Analytics request failed';
      setError(errorMessage);
      console.error('Analytics request error:', err);
      
      toast.error('Analytics Failed', {
        description: errorMessage
      });
      
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const getRealtimeMetrics = useCallback(async (workspaceId: string) => {
    return runAnalysis({
      workspaceId,
      analysisType: 'realtime'
    });
  }, [runAnalysis]);

  const analyzeTrends = useCallback(async (workspaceId: string, timeframe: string = '30d') => {
    return runAnalysis({
      workspaceId,
      analysisType: 'trends',
      timeframe
    });
  }, [runAnalysis]);

  const generatePredictions = useCallback(async (workspaceId: string, metrics: string[] = []) => {
    return runAnalysis({
      workspaceId,
      analysisType: 'predictions',
      metrics
    });
  }, [runAnalysis]);

  const analyzeCorrelations = useCallback(async (workspaceId: string, departments: string[] = []) => {
    return runAnalysis({
      workspaceId,
      analysisType: 'correlations',
      departments
    });
  }, [runAnalysis]);

  return {
    runAnalysis,
    getRealtimeMetrics,
    analyzeTrends,
    generatePredictions,
    analyzeCorrelations,
    loading,
    error
  };
};