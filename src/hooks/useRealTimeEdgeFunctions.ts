import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';

interface EdgeFunction {
  name: string;
  status: 'healthy' | 'warning' | 'error' | 'offline';
  lastExecution: Date;
  executionCount: number;
  avgResponseTime: number;
  errorRate: number;
  description: string;
  category: 'api' | 'monitoring' | 'business' | 'auth' | 'integration';
}

export const useRealTimeEdgeFunctions = () => {
  const [functions, setFunctions] = useState<EdgeFunction[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Query edge function metrics
  const { data: functionData, isLoading, refetch } = useQuery({
    queryKey: ['edge-function-metrics'],
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke('edge-function-monitor');
      
      if (error) {
        console.error('Error fetching edge function metrics:', error);
        throw error;
      }
      
      return data;
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Set up real-time subscription for function logs
  useEffect(() => {
    const channel = supabase
      .channel('edge-function-logs-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'function_edge_logs'
        },
        (payload) => {
          console.log('New edge function log received:', payload.new);
          // Trigger a refresh of metrics when new logs come in
          refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  // Update local state when query data changes
  useEffect(() => {
    if (functionData?.functions) {
      const mappedFunctions = functionData.functions.map((func: any) => ({
        name: func.name,
        status: func.status,
        lastExecution: new Date(func.last_execution),
        executionCount: func.execution_count,
        avgResponseTime: func.avg_response_time,
        errorRate: func.error_rate,
        description: getDescription(func.name),
        category: func.category
      }));
      
      setFunctions(mappedFunctions);
    }
  }, [functionData]);

  // Manual refresh function
  const refreshFunctions = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      console.error('Error refreshing edge functions:', error);
    } finally {
      setIsRefreshing(false);
    }
  }, [refetch]);

  // Get summary statistics
  const getSummary = useCallback(() => {
    const healthyCount = functions.filter(f => f.status === 'healthy').length;
    const warningCount = functions.filter(f => f.status === 'warning').length;
    const errorCount = functions.filter(f => f.status === 'error').length;
    const offlineCount = functions.filter(f => f.status === 'offline').length;
    const totalExecutions = functions.reduce((sum, f) => sum + f.executionCount, 0);
    const avgResponseTime = functions.length > 0 
      ? functions.reduce((sum, f) => sum + f.avgResponseTime, 0) / functions.length 
      : 0;

    return {
      total: functions.length,
      healthy: healthyCount,
      warning: warningCount,
      error: errorCount,
      offline: offlineCount,
      totalExecutions,
      avgResponseTime: Math.round(avgResponseTime)
    };
  }, [functions]);

  // Filter functions by category
  const getFunctionsByCategory = useCallback((category: string) => {
    if (category === 'all') return functions;
    return functions.filter(func => func.category === category);
  }, [functions]);

  return {
    functions,
    isLoading,
    isRefreshing,
    refreshFunctions,
    summary: getSummary(),
    getFunctionsByCategory,
    lastUpdated: functionData?.timestamp
  };
};

// Helper function to get function descriptions
function getDescription(functionName: string): string {
  const descriptions: Record<string, string> = {
    'system-metrics-collector': 'Collects and stores system performance metrics',
    'edge-function-monitor': 'Monitors edge function performance and health',
    'production-monitoring': 'Production environment monitoring and alerts',
    'resource-monitoring': 'System resource utilization monitoring',
    'services-health': 'Service health checks and status monitoring',
    'realtime-analytics': 'Real-time analytics data processing',
    'api-monitoring': 'API endpoint monitoring and health checks',
    'infrastructure-monitoring': 'Infrastructure health and performance monitoring',
    'performance-optimizer': 'Automated performance optimization',
    'error-handler': 'Global error handling and reporting',
    'event-dispatcher': 'Event routing and dispatch system',
    'realtime-client-chat': 'Real-time chat functionality'
  };
  
  return descriptions[functionName] || 'Edge function for system operations';
}