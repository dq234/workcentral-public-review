
export interface ServiceCounts {
  virtualOffice: number;
  businessSetups: number;
  physicalOffice: number;
  digitalTools: number;
  recruitment: number;
  training: number;
  total?: number; // Total services count
}

export interface DashboardServices {
  virtualOffice: any[];
  businessSetups: any[];
  physicalOffice: any[];
  digitalTools: any[];
  recruitment: any[];
  training: any[];
  loading: boolean;
}

export interface DashboardAnalytics {
  serviceData: { name: string; count: number }[];
  activities: {
    id: string;
    action: string;
    timestamp: string;
    service: string;
    icon?: string;
  }[];
  billingInfo: {
    nextPayment?: {
      amount: number;
      date: string;
      service: string;
    };
    recentInvoices: any[];
  };
}

export interface DashboardTabProps {
  loading: boolean;
  data?: any[];
  onAction?: (action: string, item: any) => void;
}

export interface ServiceHealth {
  total: number;
  active: number;
  pending: number;
  issues: number;
  healthPercentage: number;
}

// Admin Dashboard specific types
export interface AdminDashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalServices: number;
  activeServices: number;
  totalRevenue: number;
  pendingPayments: number;
}

export interface AdminServiceMetrics {
  name: string;
  count: number;
  growth: number;
  revenue: number;
}

export interface AdminUserMetric {
  period: string;
  newUsers: number;
  activeUsers: number;
}

export interface AdminRevenueMetric {
  period: string;
  revenue: number;
  expenses: number;
}

export interface AdminAlertItem {
  id: string;
  type: 'warning' | 'error' | 'info' | 'success';
  message: string;
  timestamp: string;
  service?: string;
  resolved: boolean;
}
