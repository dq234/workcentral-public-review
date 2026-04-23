
// This file contains types for the digital tools section

export interface DigitalTool {
  id: string;
  name: string;
  description: string;
  type: string;
  status: 'active' | 'pending' | 'inactive';
  subscription_tier: string;
  users_count: number;
  max_users: number;
  features: string[];
  purchase_date: string;
  renewal_date: string;
  monthly_cost: number;
  icon?: React.ReactNode;
}

export interface ToolCategory {
  id: string;
  label: string;
  description?: string;
}

export interface ToolSubscriptionDetails {
  id: string;
  name: string;
  subscriptionTier: string;
  purchaseDate: string;
  status: 'active' | 'pending' | 'inactive';
  renewalDate: string;
  monthlyCost: number;
}

export interface UsageMetrics {
  dailyActiveUsers: number[];
  storageUsed: number;
  totalStorage: number;
  apiCalls: number;
  lastSync: string;
  dataProcessed: number;
}

export interface ToolIntegration {
  id: string;
  name: string;
  status: 'connected' | 'disconnected' | 'pending';
  lastSync?: string;
}

export interface DigitalToolsTabProps {
  digitalTools?: {
    id: string;
    name: string;
    type: string;
    status: string;
    subscription_tier?: string;
  }[];
  isLoading: boolean;
}
