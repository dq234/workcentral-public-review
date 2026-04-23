
// Core Types
export interface SalesRep {
  id: string;
  name: string;
  avatar?: string;
  email: string;
  phone?: string;
  region: string;
  territory?: string;
  closed: number;
  pipeline: number;
  activity: number;
  streak: number;
  status: 'active' | 'inactive' | 'pending';
  performance: 'up' | 'down' | 'neutral';
  lastActive: string;
  manager?: string;
  quota: number;
  quotaAttainment: number;
  commission: number;
  createdAt: string;
  updatedAt: string;
}

export interface SalesStats {
  totalRevenue: number;
  totalDeals: number;
  avgDealValue: number;
  winRate: number;
  salesCycle: number;
  openDeals: number;
  closedDeals: number;
  forecast: number;
  conversionRate: number;
  leadQuality: number;
  customerLifetimeValue: number;
  churnRate: number;
}

export interface SalesByPeriod {
  period: string;
  revenue: number;
  targetValue: number;
  deals: number;
  conversion: number;
}

export interface ForecastData {
  month: string;
  target: number;
  forecast: number;
  actual: number;
  probability: number;
  bestCase: number;
  worstCase: number;
}

// Lead Management
export interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company: string;
  title?: string;
  source: string;
  status: 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted';
  score: number;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  lastContactedAt?: string;
  convertedAt?: string;
  tags: string[];
  notes: string;
  customFields: Record<string, any>;
  activities: Activity[];
}

// Deal/Opportunity Management
export interface Deal {
  id: string;
  name: string;
  value: number;
  stage: string;
  probability: number;
  expectedCloseDate: string;
  actualCloseDate?: string;
  ownerId: string;
  accountId: string;
  contactId?: string;
  source: string;
  status: 'open' | 'won' | 'lost';
  reason?: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  products: DealProduct[];
  activities: Activity[];
  documents: Document[];
  competitors: string[];
  nextSteps: string;
  lossReason?: string;
}

export interface DealProduct {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  discount: number;
}

// Customer/Account Management
export interface Account {
  id: string;
  name: string;
  industry: string;
  size: 'small' | 'medium' | 'large' | 'enterprise';
  revenue: number;
  employees: number;
  website?: string;
  phone?: string;
  email?: string;
  address: Address;
  ownerId: string;
  status: 'prospect' | 'customer' | 'partner' | 'inactive';
  tier: 'tier1' | 'tier2' | 'tier3';
  createdAt: string;
  updatedAt: string;
  lastActivityAt?: string;
  deals: Deal[];
  contacts: Contact[];
  activities: Activity[];
  customFields: Record<string, any>;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  title?: string;
  department?: string;
  accountId: string;
  isPrimary: boolean;
  ownerId: string;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
  lastContactedAt?: string;
  activities: Activity[];
  socialProfiles: SocialProfile[];
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface SocialProfile {
  platform: string;
  url: string;
}

// Activity Management
export interface Activity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'task' | 'note' | 'demo' | 'proposal';
  subject: string;
  description: string;
  ownerId: string;
  relatedTo: {
    type: 'lead' | 'deal' | 'account' | 'contact';
    id: string;
  };
  status: 'planned' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high';
  dueDate?: string;
  completedAt?: string;
  duration?: number;
  outcome?: string;
  createdAt: string;
  updatedAt: string;
  reminders: Reminder[];
}

export interface Reminder {
  id: string;
  time: string;
  method: 'email' | 'push' | 'sms';
  sent: boolean;
}

// Product Management
export interface Product {
  id: string;
  name: string;
  code: string;
  description: string;
  category: string;
  unitPrice: number;
  cost: number;
  margin: number;
  status: 'active' | 'inactive';
  features: string[];
  specifications: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

// Quote Management
export interface Quote {
  id: string;
  quoteNumber: string;
  dealId: string;
  accountId: string;
  contactId: string;
  ownerId: string;
  status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired';
  validUntil: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  terms: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  sentAt?: string;
  acceptedAt?: string;
  rejectedAt?: string;
  items: QuoteItem[];
}

export interface QuoteItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalPrice: number;
}

// Document Management
export interface Document {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  relatedTo: {
    type: string;
    id: string;
  };
  uploadedBy: string;
  createdAt: string;
  tags: string[];
}

// Pipeline Stage
export interface Stage {
  id: string;
  name: string;
  order: number;
  probability: number;
  type: 'lead' | 'deal';
  isActive: boolean;
  color: string;
}

// Sales Team & Territory
export interface Territory {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  regions: string[];
  accounts: string[];
  isActive: boolean;
}

// Campaign Management
export interface Campaign {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'inactive' | 'completed';
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  leads: number;
  conversions: number;
  roi: number;
  ownerId: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

// Analytics & Reporting
export interface SalesReport {
  id: string;
  name: string;
  type: string;
  filters: Record<string, any>;
  data: any[];
  generatedAt: string;
  generatedBy: string;
}

export interface KPI {
  name: string;
  value: number;
  target: number;
  trend: 'up' | 'down' | 'neutral';
  percentage: number;
  period: string;
}

// Real-time Updates
export interface SalesNotification {
  id: string;
  type: 'deal_won' | 'deal_lost' | 'lead_assigned' | 'activity_due' | 'quota_achieved';
  title: string;
  message: string;
  userId: string;
  relatedTo?: {
    type: string;
    id: string;
  };
  isRead: boolean;
  createdAt: string;
}

// Integration Types
export interface EmailIntegration {
  id: string;
  provider: 'gmail' | 'outlook' | 'custom';
  isConnected: boolean;
  lastSync: string;
  syncEnabled: boolean;
  settings: Record<string, any>;
}

export interface CalendarIntegration {
  id: string;
  provider: 'google' | 'outlook' | 'custom';
  isConnected: boolean;
  lastSync: string;
  syncEnabled: boolean;
  settings: Record<string, any>;
}
