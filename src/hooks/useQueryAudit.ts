import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface QueryRecommendation {
  query: string;
  issue: string;
  impact: 'low' | 'medium' | 'high' | 'critical';
  savings_potential: string;
  fix: string;
}

export interface QueryAuditReport {
  timestamp: string;
  total_queries_analyzed: number;
  top_expensive_queries: Array<{
    query: string;
    calls: number;
    mean_exec_time: number;
    total_exec_time: number;
    rows: number;
  }>;
  recommendations: QueryRecommendation[];
  cost_breakdown: {
    total_execution_time_ms: number;
    avg_query_time_ms: number;
    slowest_query_time_ms: number;
    fastest_query_time_ms: number;
    estimated_monthly_compute_cost_usd: number;
  };
  optimization_priorities: Array<{
    query: string;
    priority_score: number;
    calls: number;
    avg_time_ms: number;
    total_time_ms: number;
  }>;
}

export const useQueryAudit = () => {
  return useQuery({
    queryKey: ['query-audit'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke<QueryAuditReport>(
        'query-audit-analyzer'
      );

      if (error) throw error;
      return data;
    },
    refetchInterval: false, // Only fetch on demand
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
};

export const useUnifiedNotifications = () => {
  const sendNotification = async (params: {
    type: 'email' | 'sms' | 'push' | 'telegram' | 'slack';
    template: string;
    recipients: string[];
    data: Record<string, any>;
    priority?: 'low' | 'normal' | 'high' | 'urgent';
    workspace_id?: string;
    batch?: boolean;
  }) => {
    const { data, error } = await supabase.functions.invoke(
      'unified-notification-service',
      { body: params }
    );

    if (error) throw error;
    return data;
  };

  return { sendNotification };
};
