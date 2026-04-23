import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface CrossDepartmentInsight {
  id: string;
  insight_type: 'correlation' | 'anomaly' | 'opportunity' | 'risk';
  departments: string[];
  title: string;
  description: string;
  confidence_score: number;
  impact_level: 'low' | 'medium' | 'high' | 'critical';
  action_items: string[];
  data_sources: string[];
  correlations: any[];
  created_at: string;
}

interface InsightRequest {
  departments: string[];
  analysis_type: 'correlation' | 'trend' | 'anomaly' | 'comprehensive';
  timeframe: '1week' | '1month' | '3months' | '6months';
  focus_areas?: string[];
}

export const useIntelligentInsights = () => {
  const [insights, setInsights] = useState<CrossDepartmentInsight[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const generateCrossDepartmentInsights = useCallback(async (request: InsightRequest) => {
    if (!user) {
      toast.error('Authentication required');
      return null;
    }

    setIsAnalyzing(true);
    
    try {
      console.log('Generating cross-department insights:', request);
      
      // Collect data from multiple departments
      const departmentData = await Promise.all(
        request.departments.map(dept => getDepartmentData(dept, request.timeframe))
      );

      const { data, error } = await supabase.functions.invoke('intelligent-insights-engine', {
        body: {
          ...request,
          departmentData,
          userId: user.id
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.success) {
        throw new Error(data.error || 'Insight generation failed');
      }

      const newInsights = data.insights || [];
      setInsights(prev => [...newInsights, ...prev.slice(0, 19)]);
      
      toast.success(`Generated ${newInsights.length} insights`, {
        description: `Cross-department analysis for ${request.departments.join(', ')}`
      });
      
      return newInsights;
    } catch (error: any) {
      console.error('Error generating insights:', error);
      toast.error(error.message || 'Failed to generate insights');
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, [user]);

  const analyzeCorrelations = useCallback(async (
    department1: string,
    department2: string,
    metrics: string[]
  ) => {
    try {
      const data1 = await getDepartmentData(department1, '3months');
      const data2 = await getDepartmentData(department2, '3months');

      const correlations = metrics.map(metric => {
        const correlation = calculateCorrelation(data1, data2, metric);
        return {
          metric,
          correlation_coefficient: correlation,
          strength: getCorrelationStrength(correlation),
          relationship: correlation > 0 ? 'positive' : 'negative'
        };
      });

      return correlations.filter(c => Math.abs(c.correlation_coefficient) > 0.3);
    } catch (error: any) {
      console.error('Error analyzing correlations:', error);
      return [];
    }
  }, []);

  const detectAnomalies = useCallback(async (
    department: string,
    metric: string,
    threshold = 2.0
  ) => {
    try {
      const data = await getDepartmentData(department, '6months');
      const values = data.map((item: any) => parseFloat(item[metric]) || 0);
      
      const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
      const stdDev = Math.sqrt(
        values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length
      );

      const anomalies = data.filter((item: any, index: number) => {
        const value = parseFloat(item[metric]) || 0;
        const zScore = Math.abs(value - mean) / stdDev;
        return zScore > threshold;
      });

      return anomalies.map((anomaly: any, index: number) => ({
        date: anomaly.created_at,
        value: parseFloat(anomaly[metric]) || 0,
        expected_range: [mean - stdDev, mean + stdDev],
        severity: getAnomalySeverity(parseFloat(anomaly[metric]) || 0, mean, stdDev),
        context: anomaly
      }));
    } catch (error: any) {
      console.error('Error detecting anomalies:', error);
      return [];
    }
  }, []);

  const generateOpportunityAnalysis = useCallback(async (departments: string[]) => {
    try {
      const opportunities = [];
      
      for (let i = 0; i < departments.length; i++) {
        for (let j = i + 1; j < departments.length; j++) {
          const dept1 = departments[i];
          const dept2 = departments[j];
          
          const data1 = await getDepartmentData(dept1, '3months');
          const data2 = await getDepartmentData(dept2, '3months');
          
          // Analyze potential synergies
          const synergies = await analyzeSynergies(dept1, dept2, data1, data2);
          opportunities.push(...synergies);
        }
      }

      return opportunities.filter(opp => opp.potential_impact > 0.5);
    } catch (error: any) {
      console.error('Error generating opportunity analysis:', error);
      return [];
    }
  }, []);

  const getInsightsByType = useCallback(async (insightType: string) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .select('*')
        .eq('category', insightType)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      return data || [];
    } catch (error: any) {
      console.error('Error fetching insights by type:', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getInsightsByDepartment = useCallback(async (department: string) => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .select('*')
        .ilike('description', `%${department}%`)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;

      return data || [];
    } catch (error: any) {
      console.error('Error fetching insights by department:', error);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const markInsightAsActioned = useCallback(async (
    insightId: string,
    actionTaken: string
  ) => {
    try {
      const { error } = await supabase
        .from('ai_insights')
        .update({
          metadata: { 
            ...{},
            status: 'actioned',
            action_taken: actionTaken,
            actioned_at: new Date().toISOString(),
            actioned_by: user?.id
          }
        })
        .eq('id', insightId);

      if (error) throw error;

      setInsights(prev => prev.map(insight =>
        insight.id === insightId
          ? { ...insight, metadata: { status: 'actioned', action_taken: actionTaken } }
          : insight
      ));

      toast.success('Insight marked as actioned');
      return true;
    } catch (error: any) {
      console.error('Error updating insight:', error);
      toast.error(error.message || 'Failed to update insight');
      return false;
    }
  }, [user]);

  const dismissInsight = useCallback(async (insightId: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('ai_insights')
        .update({
          is_active: false,
          metadata: {
            status: 'dismissed',
            dismissal_reason: reason,
            dismissed_at: new Date().toISOString(),
            dismissed_by: user?.id
          }
        })
        .eq('id', insightId);

      if (error) throw error;

      setInsights(prev => prev.filter(insight => insight.id !== insightId));
      toast.success('Insight dismissed');
      return true;
    } catch (error: any) {
      console.error('Error dismissing insight:', error);
      toast.error(error.message || 'Failed to dismiss insight');
      return false;
    }
  }, [user]);

  const getInsightMetrics = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('ai_insights')
        .select('insight_type, priority, confidence_score, created_at');

      if (error) throw error;

      const metrics = {
        totalInsights: data.length,
        byType: {} as Record<string, number>,
        byImpact: {} as Record<string, number>,
        avgConfidence: 0,
        recentInsights: data.filter(insight => {
          const createdAt = new Date(insight.created_at);
          const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
          return createdAt > oneWeekAgo;
        }).length
      };

      data.forEach(insight => {
        metrics.byType[insight.insight_type] = (metrics.byType[insight.insight_type] || 0) + 1;
        metrics.byImpact[insight.priority] = (metrics.byImpact[insight.priority] || 0) + 1;
      });

      metrics.avgConfidence = data.reduce((sum, insight) => sum + insight.confidence_score, 0) / data.length;

      return metrics;
    } catch (error: any) {
      console.error('Error fetching insight metrics:', error);
      return null;
    }
  }, []);

  return {
    insights,
    isAnalyzing,
    isLoading,
    generateCrossDepartmentInsights,
    analyzeCorrelations,
    detectAnomalies,
    generateOpportunityAnalysis,
    getInsightsByType,
    getInsightsByDepartment,
    markInsightAsActioned,
    dismissInsight,
    getInsightMetrics
  };
};

// Helper functions
async function getDepartmentData(department: string, timeframe: string) {
  // Maps department to canonical table names (internal_leaves is now a view over leave_requests)
  const tables = {
    sales: 'internal_leads',
    support: 'internal_tickets',
    finance: 'internal_expenses',
    hr: 'leave_requests', // Canonical table - internal_leaves is a view
    legal: 'internal_contracts',
    executive: 'internal_kpis'
  };

  const table = tables[department as keyof typeof tables];
  if (!table) return [];

  // For now, return empty array since we're using existing ai_insights table
  return [];
}

function getTimeframeStart(timeframe: string): string {
  const now = new Date();
  const timeframes = {
    '1week': 7,
    '1month': 30,
    '3months': 90,
    '6months': 180
  };
  
  const days = timeframes[timeframe as keyof typeof timeframes] || 30;
  return new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
}

function calculateCorrelation(data1: any[], data2: any[], metric: string): number {
  // Simplified correlation calculation
  const values1 = data1.map(item => parseFloat(item[metric]) || 0);
  const values2 = data2.map(item => parseFloat(item[metric]) || 0);
  
  const minLength = Math.min(values1.length, values2.length);
  const trimmed1 = values1.slice(0, minLength);
  const trimmed2 = values2.slice(0, minLength);
  
  const mean1 = trimmed1.reduce((sum, val) => sum + val, 0) / minLength;
  const mean2 = trimmed2.reduce((sum, val) => sum + val, 0) / minLength;
  
  let numerator = 0;
  let sum1 = 0;
  let sum2 = 0;
  
  for (let i = 0; i < minLength; i++) {
    const diff1 = trimmed1[i] - mean1;
    const diff2 = trimmed2[i] - mean2;
    numerator += diff1 * diff2;
    sum1 += diff1 * diff1;
    sum2 += diff2 * diff2;
  }
  
  const denominator = Math.sqrt(sum1 * sum2);
  return denominator === 0 ? 0 : numerator / denominator;
}

function getCorrelationStrength(correlation: number): string {
  const abs = Math.abs(correlation);
  if (abs < 0.3) return 'weak';
  if (abs < 0.7) return 'moderate';
  return 'strong';
}

function getAnomalySeverity(value: number, mean: number, stdDev: number): string {
  const zScore = Math.abs(value - mean) / stdDev;
  if (zScore > 3) return 'critical';
  if (zScore > 2.5) return 'high';
  if (zScore > 2) return 'medium';
  return 'low';
}

async function analyzeSynergies(dept1: string, dept2: string, data1: any[], data2: any[]) {
  // Simplified synergy analysis
  return [
    {
      departments: [dept1, dept2],
      opportunity_type: 'process_optimization',
      description: `Potential synergy between ${dept1} and ${dept2}`,
      potential_impact: Math.random() * 0.8 + 0.2,
      implementation_effort: 'medium',
      timeline: '3-6 months'
    }
  ];
}