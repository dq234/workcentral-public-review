import { useState, useEffect } from 'react';
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';
import { supabase } from '@/integrations/supabase/client';

export interface ClientMetrics {
  totalClients: number;
  newClients: number;
  churnRate: number;
  arpu: number;
  revenue: number;
  clientDistribution: Array<{
    name: string;
    value: number;
    color: string;
  }>;
}

export const useClientMetrics = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [metrics, setMetrics] = useState<ClientMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const calculateClientMetrics = async () => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      setError(null);

      // Get subscription analytics data
      const { data: subscriptionData } = await supabase
        .from('subscription_analytics')
        .select('*')
        .eq('workspace_id', activeWorkspace.id);

      // Get revenue analytics data
      const { data: revenueData } = await supabase
        .from('revenue_analytics')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('revenue_date', { ascending: false })
        .limit(1);

      // Get user subscriptions count
      const { data: activeSubscriptions, count: totalClients } = await supabase
        .from('user_subscriptions')
        .select('*', { count: 'exact' })
        .eq('status', 'active');

      // Get new clients this month
      const { data: newSubscriptions, count: newClients } = await supabase
        .from('user_subscriptions')
        .select('*', { count: 'exact' })
        .eq('status', 'active')
        .gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString());

      // Calculate metrics from subscription analytics
      const metricsMap = subscriptionData?.reduce((acc, item) => {
        acc[item.metric_type] = item.metric_value;
        return acc;
      }, {} as Record<string, number>) || {};

      const currentRevenue = revenueData?.[0]?.amount || 0;
      const calculatedArpu = totalClients && totalClients > 0 ? currentRevenue / totalClients : 0;

      const clientMetrics: ClientMetrics = {
        totalClients: metricsMap.customer_count || totalClients || 0,
        newClients: newClients || 0,
        churnRate: metricsMap.churn_rate || 0.017,
        arpu: calculatedArpu,
        revenue: currentRevenue,
        clientDistribution: [
          {
            name: 'Trial',
            value: metricsMap.trial_customers || 0,
            color: 'hsl(var(--primary))'
          },
          {
            name: 'Basic',
            value: Math.floor((metricsMap.paid_customers || 0) * 0.4),
            color: 'hsl(var(--secondary))'
          },
          {
            name: 'Professional',
            value: Math.floor((metricsMap.paid_customers || 0) * 0.5),
            color: 'hsl(var(--accent))'
          },
          {
            name: 'Enterprise',
            value: Math.floor((metricsMap.paid_customers || 0) * 0.1),
            color: 'hsl(var(--muted))'
          }
        ]
      };

      setMetrics(clientMetrics);
    } catch (err) {
      console.error('Error calculating client metrics:', err);
      setError(err instanceof Error ? err.message : 'Failed to calculate metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    calculateClientMetrics();
  }, [activeWorkspace?.id]);

  return {
    metrics,
    loading,
    error,
    refreshMetrics: calculateClientMetrics
  };
};