
export interface UserBehaviorMetrics {
  pageViews: number;
  interactions: number;
  sessionDuration: number;
  scrollDepth: number;
  bounceRate: number;
  clickThroughRate: number;
}

export interface ConversionMetrics {
  ctaClicks: number;
  formStarts: number;
  formCompletions: number;
  serviceInterest: string[];
  conversionRate: number;
  averageOrderValue: number;
}

export interface DashboardWidget {
  id: string;
  title: string;
  type: 'chart' | 'metric' | 'list' | 'table';
  data: any;
  position?: { x: number; y: number };
  size?: { width: number; height: number };
}

export interface AnalyticsReport {
  id: string;
  name: string;
  type: 'summary' | 'detailed' | 'comparison';
  reportType: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  data: any;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessInsights {
  userEngagementScore: number;
  topPerformingPages: string[];
  recommendations: string[];
  conversionTrends: Array<{
    date: string;
    conversions: number;
  }>;
  predictedGrowth: number;
}

export interface AnalyticsExport {
  id: string;
  type: 'csv' | 'pdf' | 'json' | 'excel';
  status: 'pending' | 'completed' | 'failed';
  downloadUrl?: string;
  createdAt: string;
}
