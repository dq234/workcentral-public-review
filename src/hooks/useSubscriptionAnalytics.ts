import { useState, useEffect } from "react";
import { subscriptionAnalytics, SubscriptionMetrics, TrialAnalytics } from "@/services/analytics/subscriptionAnalyticsService";
import { useAuth } from "@/hooks/useAuth";

export const useSubscriptionAnalytics = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<SubscriptionMetrics | null>(null);
  const [trialAnalytics, setTrialAnalytics] = useState<TrialAnalytics | null>(null);
  const [mrrTrend, setMrrTrend] = useState<Array<{ date: string; mrr: number; arr: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshAnalytics = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);
      
      // In a real implementation, get workspace_id from user profile
      const workspaceId = user.id; // Temporary - should be actual workspace ID

      const [metricsData, trialsData, trendData] = await Promise.all([
        subscriptionAnalytics.getSubscriptionMetrics(workspaceId),
        subscriptionAnalytics.getTrialAnalytics(workspaceId),
        subscriptionAnalytics.calculateMRRTrend(workspaceId, 6),
      ]);

      setMetrics(metricsData);
      setTrialAnalytics(trialsData);
      setMrrTrend(trendData);
    } catch (err) {
      console.error("Failed to fetch analytics:", err);
      setError(err instanceof Error ? err.message : "Failed to fetch analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAnalytics();
  }, [user]);

  const trackTrialConversion = async (planId: string) => {
    if (!user?.id) return;
    
    try {
      await subscriptionAnalytics.trackTrialConversion(user.id, planId);
      await refreshAnalytics(); // Refresh data after tracking
    } catch (err) {
      console.error("Failed to track trial conversion:", err);
    }
  };

  const trackTrialDropOff = async (stage: string) => {
    if (!user?.id) return;
    
    try {
      await subscriptionAnalytics.trackTrialDropOff(user.id, stage);
      await refreshAnalytics(); // Refresh data after tracking
    } catch (err) {
      console.error("Failed to track trial drop-off:", err);
    }
  };

  return {
    metrics,
    trialAnalytics,
    mrrTrend,
    loading,
    error,
    refreshAnalytics,
    trackTrialConversion,
    trackTrialDropOff,
  };
};