import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

interface AnalyticsData {
  totalCandidates: number;
  totalProjects: number;
  totalHires: number;
  conversionRate: number;
  recentMetrics: any[];
  chartData: any[];
}

export const useRecruitmentAnalytics = (workspaceId?: string, dateRange = 30) => {
  const { activeWorkspaceId } = useTenantIsolation();
  const resolvedWorkspaceId = workspaceId || activeWorkspaceId;
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData>({
    totalCandidates: 0, totalProjects: 0, totalHires: 0,
    conversionRate: 0, recentMetrics: [], chartData: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch real data from applications and jobs tables
      const [appsRes, jobsRes] = await Promise.all([
        supabase.from('applications').select('id, status, created_at').limit(500),
        supabase.from('jobs').select('id, status').limit(200),
      ]);

      const apps = appsRes.data || [];
      const jobs = jobsRes.data || [];

      const totalCandidates = apps.length;
      const totalProjects = jobs.length;
      const totalHires = apps.filter(a => a.status === 'hired' || a.status === 'accepted').length;
      const conversionRate = totalCandidates > 0 ? (totalHires / totalCandidates) * 100 : 0;

      // Build chart data from real application dates
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - dateRange);

      const chartData = [];
      for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        const dayApps = apps.filter(a => a.created_at?.startsWith(dateStr));
        chartData.push({
          date: dateStr,
          candidates: dayApps.length,
          interviews: dayApps.filter(a => a.status === 'interview').length,
          offers: dayApps.filter(a => a.status === 'offered').length,
          hires: dayApps.filter(a => a.status === 'hired' || a.status === 'accepted').length,
        });
      }

      setAnalyticsData({
        totalCandidates, totalProjects, totalHires,
        conversionRate: Math.round(conversionRate * 100) / 100,
        recentMetrics: [],
        chartData
      });
    } catch (error: any) {
      console.error('Error loading analytics:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const trackEvent = async (metricType: string, wsId: string, metricValue = 1, metadata = {}) => {
    console.log('Tracking event:', { metricType, wsId, metricValue, metadata });
    loadAnalyticsData();
  };

  const getKPIs = async (wsId: string, periodType = 'daily') => {
    return [];
  };

  useEffect(() => {
    loadAnalyticsData();
  }, [resolvedWorkspaceId, dateRange]);

  return { analyticsData, loading, error, loadAnalyticsData, trackEvent, getKPIs };
};
