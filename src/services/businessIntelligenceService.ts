import { supabase } from '@/integrations/supabase/client';

// Define types based on our database schema
export interface BiDataset {
  id: string;
  name: string;
  data_source_type: string;
  connection_config: any;
  schema_definition: any;
  refresh_schedule?: string;
  last_refresh?: string;
  next_refresh?: string;
  is_active: boolean;
  workspace_id: string;
  created_by?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface DashboardWidget {
  id: string;
  workspace_id?: string;
  user_id?: string;
  widget_type: string;
  title: string;
  configuration: any;
  position: any;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PerformanceMetric {
  id: string;
  workspace_id?: string;
  metric_type: string;
  metric_name: string;
  value: number;
  metadata: any;
  recorded_at: string;
}

export interface BiInsight {
  id: string;
  workspace_id: string;
  insight_type: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  confidence_score: number;
  action_items: any[];
  metadata: any;
  expires_at?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BiAlert {
  id: string;
  workspace_id: string;
  alert_name: string;
  description?: string;
  trigger_condition: any;
  notification_config: any;
  is_active: boolean;
  trigger_count: number;
  last_triggered?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CustomKpi {
  id: string;
  workspace_id: string;
  kpi_name: string;
  description?: string;
  calculation_formula: string;
  category?: string;
  target_value?: number;
  unit?: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ForecastModel {
  id: string;
  workspace_id: string;
  model_name: string;
  model_type: string;
  target_metric: string;
  training_data_config: any;
  model_parameters: any;
  accuracy_score?: number;
  is_active: boolean;
  last_trained?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface DataQualityCheck {
  id: string;
  workspace_id: string;
  check_name: string;
  data_source_id: string;
  check_type: string;
  check_config: any;
  status: string;
  last_run?: string;
  last_result?: any;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsQuery {
  dataset: string;
  metrics: string[];
  dimensions: string[];
  filters?: Record<string, any>;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface ChartData {
  type: 'line' | 'bar' | 'pie' | 'area' | 'scatter';
  data: any[];
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string;
    borderColor?: string;
  }>;
}

export interface KpiMetric {
  name: string;
  value: number;
  target?: number;
  change: number;
  changeType: 'increase' | 'decrease';
  format: 'number' | 'currency' | 'percentage';
}

class BusinessIntelligenceService {
  // BI Datasets
  async getDatasets(workspaceId: string): Promise<BiDataset[]> {
    const { data, error } = await supabase
      .from('bi_datasets')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createDataset(dataset: Omit<BiDataset, 'id' | 'created_at' | 'updated_at'>): Promise<BiDataset> {
    const { data, error } = await supabase
      .from('bi_datasets')
      .insert(dataset)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateDataset(id: string, updates: Partial<BiDataset>): Promise<BiDataset> {
    const { data, error } = await supabase
      .from('bi_datasets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Dashboard Widgets
  async getDashboardWidgets(workspaceId: string, dashboardId?: string): Promise<DashboardWidget[]> {
    let query = supabase
      .from('dashboard_widgets')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true);

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async createWidget(widget: Omit<DashboardWidget, 'id' | 'created_at' | 'updated_at'>): Promise<DashboardWidget> {
    const { data, error } = await supabase
      .from('dashboard_widgets')
      .insert(widget)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateWidget(id: string, updates: Partial<DashboardWidget>): Promise<DashboardWidget> {
    const { data, error } = await supabase
      .from('dashboard_widgets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteWidget(id: string): Promise<void> {
    const { error } = await supabase
      .from('dashboard_widgets')
      .update({ is_active: false })
      .eq('id', id);

    if (error) throw error;
  }

  // Performance Metrics
  async recordMetric(metric: Omit<PerformanceMetric, 'id' | 'recorded_at'>): Promise<void> {
    const { error } = await supabase
      .from('performance_metrics')
      .insert(metric);

    if (error) throw error;
  }

  async getMetrics(
    workspaceId: string,
    metricType?: string,
    startDate?: string,
    endDate?: string
  ): Promise<PerformanceMetric[]> {
    let query = supabase
      .from('performance_metrics')
      .select('*')
      .eq('workspace_id', workspaceId);

    if (metricType) {
      query = query.eq('metric_type', metricType);
    }

    if (startDate) {
      query = query.gte('recorded_at', startDate);
    }

    if (endDate) {
      query = query.lte('recorded_at', endDate);
    }

    const { data, error } = await query.order('recorded_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  // BI Insights
  async getInsights(workspaceId: string, insightType?: string): Promise<BiInsight[]> {
    let query = supabase
      .from('bi_insights')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true);

    if (insightType) {
      query = query.eq('insight_type', insightType);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return (data || []).map(insight => ({
      ...insight,
      category: insight.impact_level || 'general',
      priority: insight.impact_level || 'medium',
      action_items: Array.isArray(insight.action_recommendations) ? insight.action_recommendations : [],
      metadata: insight.data_sources || {}
    }));
  }

  // BI Alerts
  async getAlerts(workspaceId: string): Promise<BiAlert[]> {
    const { data, error } = await supabase
      .from('bi_alerts')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async createAlert(alert: Omit<BiAlert, 'id' | 'created_at' | 'updated_at'>): Promise<BiAlert> {
    const { data, error } = await supabase
      .from('bi_alerts')
      .insert(alert)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Custom KPIs
  async getKpis(workspaceId: string, category?: string): Promise<CustomKpi[]> {
    let query = supabase
      .from('custom_kpis')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true);

    if (category) {
      query = query.eq('category', category);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }

  async createKpi(kpi: Omit<CustomKpi, 'id' | 'created_at' | 'updated_at'>): Promise<CustomKpi> {
    const { data, error } = await supabase
      .from('custom_kpis')
      .insert(kpi)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateKpi(id: string, updates: Partial<CustomKpi>): Promise<CustomKpi> {
    const { data, error } = await supabase
      .from('custom_kpis')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // Forecast Models
  async getForecastModels(workspaceId: string): Promise<ForecastModel[]> {
    const { data, error } = await supabase
      .from('forecast_models')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(model => ({
      ...model,
      training_data_config: model.training_data_query || {},
      model_parameters: model.model_config || {}
    }));
  }

  async createForecastModel(model: Omit<ForecastModel, 'id' | 'created_at' | 'updated_at'>): Promise<ForecastModel> {
    const { data, error } = await supabase
      .from('forecast_models')
      .insert(model)
      .select()
      .single();

    if (error) throw error;
    return {
      ...data,
      training_data_config: data.training_data_query || {},
      model_parameters: data.model_config || {}
    };
  }

  // Data Quality
  async getDataQualityChecks(workspaceId: string): Promise<DataQualityCheck[]> {
    const { data, error } = await supabase
      .from('data_quality_checks')
      .select('*')
      .eq('workspace_id', workspaceId)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map(check => ({
      ...check,
      data_source_id: check.dataset_id || '',
      is_enabled: true
    }));
  }

  async createDataQualityCheck(check: Omit<DataQualityCheck, 'id' | 'created_at' | 'updated_at'>): Promise<DataQualityCheck> {
    const { data, error } = await supabase
      .from('data_quality_checks')
      .insert(check)
      .select()
      .single();

    if (error) throw error;
    return {
      ...data,
      data_source_id: data.dataset_id || '',
      is_enabled: true
    };
  }

  // Analytics Query Execution
  async executeAnalyticsQuery(query: AnalyticsQuery): Promise<any[]> {
    try {
      // Call the BI API edge function to execute complex analytics queries
      const { data, error } = await supabase.functions.invoke('api-v1-bi', {
        body: {
          action: 'execute_query',
          query
        }
      });

      if (error) throw error;
      return data?.results || [];
    } catch (error) {
      console.error('Error executing analytics query:', error);
      throw error;
    }
  }

  // Generate Chart Data
  generateChartData(rawData: any[], chartType: ChartData['type']): ChartData {
    const labels = rawData.map(item => item.label || item.date || item.name);
    
    switch (chartType) {
      case 'line':
      case 'area':
        return {
          type: chartType,
          data: rawData,
          labels,
          datasets: [{
            label: 'Value',
            data: rawData.map(item => item.value),
            borderColor: 'hsl(var(--primary))',
            backgroundColor: chartType === 'area' ? 'hsl(var(--primary) / 0.1)' : undefined
          }]
        };
      
      case 'bar':
        return {
          type: chartType,
          data: rawData,
          labels,
          datasets: [{
            label: 'Value',
            data: rawData.map(item => item.value),
            backgroundColor: 'hsl(var(--primary) / 0.7)'
          }]
        };
      
      case 'pie':
        return {
          type: chartType,
          data: rawData,
          labels,
          datasets: [{
            label: 'Distribution',
            data: rawData.map(item => item.value),
            backgroundColor: rawData.map((_, index) => 
              `hsl(${(index * 60) % 360}, 70%, 60%)`
            ).join(',')
          }]
        };
      
      default:
        return {
          type: 'bar',
          data: rawData,
          labels,
          datasets: [{
            label: 'Value',
            data: rawData.map(item => item.value),
            backgroundColor: 'hsl(var(--primary) / 0.7)'
          }]
        };
    }
  }

  // Calculate KPI Metrics
  calculateKpiMetrics(data: any[], targetValue?: number): KpiMetric {
    const values = data.map(item => item.value);
    const currentValue = values[values.length - 1] || 0;
    const previousValue = values[values.length - 2] || 0;
    
    const change = previousValue !== 0 ? ((currentValue - previousValue) / previousValue) * 100 : 0;
    
    return {
      name: 'KPI Metric',
      value: currentValue,
      target: targetValue,
      change: Math.abs(change),
      changeType: change >= 0 ? 'increase' : 'decrease',
      format: 'number'
    };
  }

  // Export Data
  async exportData(format: 'csv' | 'excel' | 'pdf', data: any[], reportId?: string): Promise<string> {
    try {
      const { data: exportResult, error } = await supabase.functions.invoke('export-data', {
        body: {
          format,
          data,
          reportId
        }
      });

      if (error) throw error;
      
      // Log the export
      const user = await supabase.auth.getUser();
      if (user.data.user?.id) {
        await supabase.from('export_logs').insert({
          user_id: user.data.user.id,
          export_type: format,
          report_id: reportId,
          status: 'completed',
          file_url: exportResult.fileUrl
        });
      }

      return exportResult.fileUrl;
    } catch (error) {
      console.error('Error exporting data:', error);
      throw error;
    }
  }
}

export const businessIntelligenceService = new BusinessIntelligenceService();
