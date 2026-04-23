
export interface DashboardWidget {
  id: string;
  user_id: string;
  workspace_id: string;
  widget_type: 'chart' | 'metric' | 'table' | 'progress' | 'alert';
  title: string;
  configuration: Record<string, any>;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsReport {
  id: string;
  user_id: string;
  workspace_id: string;
  name: string;
  report_type: 'revenue' | 'usage' | 'performance' | 'custom';
  filters: Record<string, any>;
  date_range: {
    start: string;
    end: string;
  };
  configuration: Record<string, any>;
  last_generated?: string;
  is_scheduled: boolean;
  schedule_config?: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface PerformanceMetric {
  id: string;
  workspace_id: string;
  metric_type: string;
  metric_name: string;
  value: number;
  metadata: Record<string, any>;
  recorded_at: string;
}

export interface ExportLog {
  id: string;
  user_id: string;
  export_type: 'pdf' | 'excel' | 'csv';
  report_id: string;
  file_url?: string;
  status: 'processing' | 'completed' | 'failed';
  created_at: string;
  completed_at?: string;
}

export interface ChartConfig {
  chartType: 'line' | 'bar' | 'pie' | 'area';
  dataSource: string;
  xAxis: string;
  yAxis: string;
  groupBy?: string;
  aggregation: 'sum' | 'avg' | 'count' | 'max' | 'min';
}

export interface MetricConfig {
  dataSource: string;
  metric: string;
  aggregation: 'sum' | 'avg' | 'count' | 'max' | 'min';
  comparison?: {
    enabled: boolean;
    period: 'previous_period' | 'previous_month' | 'previous_year';
  };
  format: 'number' | 'currency' | 'percentage';
}

export interface DateRangeFilter {
  type: 'preset' | 'custom';
  preset?: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'last_90_days' | 'last_year';
  start?: string;
  end?: string;
}

export interface AnalyticsFilters {
  dateRange: DateRangeFilter;
  services?: string[];
  users?: string[];
  locations?: string[];
  customFilters?: Record<string, any>;
}
