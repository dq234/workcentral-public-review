import { useState, useEffect, useCallback } from 'react';
import { businessIntelligenceService, AnalyticsQuery, ChartData, KpiMetric } from '@/services/businessIntelligenceService';
import { useAuth } from '@/hooks/useAuth';

interface UseBusinessIntelligenceProps {
  workspaceId: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

export const useBusinessIntelligence = ({
  workspaceId,
  autoRefresh = false,
  refreshInterval = 300000 // 5 minutes
}: UseBusinessIntelligenceProps) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Data states
  const [datasets, setDatasets] = useState<any[]>([]);
  const [widgets, setWidgets] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any[]>([]);

  // Load all BI data
  const loadBIData = useCallback(async () => {
    if (!workspaceId) return;

    try {
      setLoading(true);
      setError(null);

      const [
        datasetsData,
        widgetsData,
        insightsData,
        alertsData,
        kpisData,
        metricsData
      ] = await Promise.all([
        businessIntelligenceService.getDatasets(workspaceId),
        businessIntelligenceService.getDashboardWidgets(workspaceId),
        businessIntelligenceService.getInsights(workspaceId),
        businessIntelligenceService.getAlerts(workspaceId),
        businessIntelligenceService.getKpis(workspaceId),
        businessIntelligenceService.getMetrics(workspaceId)
      ]);

      setDatasets(datasetsData);
      setWidgets(widgetsData);
      setInsights(insightsData);
      setAlerts(alertsData);
      setKpis(kpisData);
      setMetrics(metricsData);
    } catch (err) {
      console.error('Error loading BI data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load BI data');
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  // Execute analytics query
  const executeQuery = useCallback(async (query: AnalyticsQuery) => {
    try {
      setLoading(true);
      const results = await businessIntelligenceService.executeAnalyticsQuery(query);
      return results;
    } catch (err) {
      console.error('Error executing query:', err);
      setError(err instanceof Error ? err.message : 'Failed to execute query');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Create dataset
  const createDataset = useCallback(async (datasetData: any) => {
    try {
      const newDataset = await businessIntelligenceService.createDataset({
        ...datasetData,
        workspace_id: workspaceId,
        created_by: user?.id
      });
      setDatasets(prev => [newDataset, ...prev]);
      return newDataset;
    } catch (err) {
      console.error('Error creating dataset:', err);
      setError(err instanceof Error ? err.message : 'Failed to create dataset');
      throw err;
    }
  }, [workspaceId, user?.id]);

  // Create widget
  const createWidget = useCallback(async (widgetData: any) => {
    try {
      const newWidget = await businessIntelligenceService.createWidget({
        ...widgetData,
        workspace_id: workspaceId,
        user_id: user?.id
      });
      setWidgets(prev => [newWidget, ...prev]);
      return newWidget;
    } catch (err) {
      console.error('Error creating widget:', err);
      setError(err instanceof Error ? err.message : 'Failed to create widget');
      throw err;
    }
  }, [workspaceId, user?.id]);

  // Update widget
  const updateWidget = useCallback(async (widgetId: string, updates: any) => {
    try {
      const updatedWidget = await businessIntelligenceService.updateWidget(widgetId, updates);
      setWidgets(prev => prev.map(w => w.id === widgetId ? updatedWidget : w));
      return updatedWidget;
    } catch (err) {
      console.error('Error updating widget:', err);
      setError(err instanceof Error ? err.message : 'Failed to update widget');
      throw err;
    }
  }, []);

  // Delete widget
  const deleteWidget = useCallback(async (widgetId: string) => {
    try {
      await businessIntelligenceService.deleteWidget(widgetId);
      setWidgets(prev => prev.filter(w => w.id !== widgetId));
    } catch (err) {
      console.error('Error deleting widget:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete widget');
      throw err;
    }
  }, []);

  // Create KPI
  const createKPI = useCallback(async (kpiData: any) => {
    try {
      const newKPI = await businessIntelligenceService.createKpi({
        ...kpiData,
        workspace_id: workspaceId,
        created_by: user?.id
      });
      setKpis(prev => [newKPI, ...prev]);
      return newKPI;
    } catch (err) {
      console.error('Error creating KPI:', err);
      setError(err instanceof Error ? err.message : 'Failed to create KPI');
      throw err;
    }
  }, [workspaceId, user?.id]);

  // Create alert
  const createAlert = useCallback(async (alertData: any) => {
    try {
      const newAlert = await businessIntelligenceService.createAlert({
        ...alertData,
        workspace_id: workspaceId,
        created_by: user?.id
      });
      setAlerts(prev => [newAlert, ...prev]);
      return newAlert;
    } catch (err) {
      console.error('Error creating alert:', err);
      setError(err instanceof Error ? err.message : 'Failed to create alert');
      throw err;
    }
  }, [workspaceId, user?.id]);

  // Export data
  const exportData = useCallback(async (format: 'csv' | 'excel' | 'pdf', data: any[], reportId?: string) => {
    try {
      const fileUrl = await businessIntelligenceService.exportData(format, data, reportId);
      return fileUrl;
    } catch (err) {
      console.error('Error exporting data:', err);
      setError(err instanceof Error ? err.message : 'Failed to export data');
      throw err;
    }
  }, []);

  // Generate chart data
  const generateChartData = useCallback((rawData: any[], chartType: ChartData['type']) => {
    return businessIntelligenceService.generateChartData(rawData, chartType);
  }, []);

  // Calculate KPI metrics
  const calculateKPIMetrics = useCallback((data: any[], targetValue?: number) => {
    return businessIntelligenceService.calculateKpiMetrics(data, targetValue);
  }, []);

  // Record metric
  const recordMetric = useCallback(async (metricData: any) => {
    try {
      await businessIntelligenceService.recordMetric({
        ...metricData,
        workspace_id: workspaceId
      });
      await loadBIData(); // Refresh metrics
    } catch (err) {
      console.error('Error recording metric:', err);
      setError(err instanceof Error ? err.message : 'Failed to record metric');
      throw err;
    }
  }, [workspaceId, loadBIData]);

  // Auto-refresh effect
  useEffect(() => {
    loadBIData();

    if (autoRefresh) {
      const interval = setInterval(loadBIData, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [loadBIData, autoRefresh, refreshInterval]);

  return {
    // Data
    datasets,
    widgets,
    insights,
    alerts,
    kpis,
    metrics,
    
    // State
    loading,
    error,
    
    // Actions
    loadBIData,
    executeQuery,
    createDataset,
    createWidget,
    updateWidget,
    deleteWidget,
    createKPI,
    createAlert,
    exportData,
    generateChartData,
    calculateKPIMetrics,
    recordMetric
  };
};