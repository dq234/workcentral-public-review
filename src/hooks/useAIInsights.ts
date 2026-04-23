import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AIInsight {
  id: string;
  workspace_id: string;
  insight_type: string;
  title: string;
  description: string;
  confidence_score: number;
  category: 'growth' | 'risk' | 'opportunity' | 'performance';
  priority: 'low' | 'medium' | 'high' | 'critical';
  action_items: string[];
  metadata: any;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface UseAIInsightsProps {
  workspaceId: string;
  category?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export const useAIInsights = ({
  workspaceId,
  category,
  autoRefresh = true,
  refreshInterval = 60000 // 1 minute
}: UseAIInsightsProps) => {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch insights
  const fetchInsights = useCallback(async () => {
    try {
      setError(null);
      let query = supabase
        .from('ai_insights')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('is_active', true)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false });

      if (category) {
        query = query.eq('category', category);
      }

      const { data, error: fetchError } = await query;
      
      if (fetchError) throw fetchError;

      setInsights((data || []) as AIInsight[]);
    } catch (err) {
      console.error('Error fetching AI insights:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch insights');
    } finally {
      setLoading(false);
    }
  }, [workspaceId, category]);

  // Subscribe to real-time insights updates
  useEffect(() => {
    if (!workspaceId) return;

    const channel = supabase
      .channel(`ai_insights_${workspaceId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'ai_insights',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          console.log('AI insight update:', payload);
          fetchInsights(); // Refetch all insights on any change
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [workspaceId, fetchInsights]);

  // Auto-refresh insights
  useEffect(() => {
    fetchInsights();

    if (autoRefresh) {
      const interval = setInterval(fetchInsights, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [fetchInsights, autoRefresh, refreshInterval]);

  // Generate insights based on analytics data
  const generateInsights = useCallback(async (analyticsData: any) => {
    try {
      // Call edge function to generate AI insights
      const { data, error } = await supabase.functions.invoke('generate-ai-insights', {
        body: {
          workspaceId: workspaceId === 'current-workspace' ? null : workspaceId,
          analyticsData
        }
      });

      if (error) throw error;

      // Refresh insights after generation
      await fetchInsights();
      return data;
    } catch (err) {
      console.error('Error generating insights:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate insights');
      return null;
    }
  }, [workspaceId, fetchInsights]);

  // Mark insight as dismissed
  const dismissInsight = useCallback(async (insightId: string) => {
    try {
      const { error } = await supabase
        .from('ai_insights')
        .update({ is_active: false })
        .eq('id', insightId);

      if (error) throw error;

      setInsights(prev => prev.filter(insight => insight.id !== insightId));
    } catch (err) {
      console.error('Error dismissing insight:', err);
      setError(err instanceof Error ? err.message : 'Failed to dismiss insight');
    }
  }, []);

  // Get insights by priority
  const getInsightsByPriority = useCallback((priority: string) => {
    return insights.filter(insight => insight.priority === priority);
  }, [insights]);

  // Get insights by category
  const getInsightsByCategory = useCallback((cat: string) => {
    return insights.filter(insight => insight.category === cat);
  }, [insights]);

  return {
    insights,
    loading,
    error,
    fetchInsights,
    generateInsights,
    dismissInsight,
    getInsightsByPriority,
    getInsightsByCategory
  };
};