// Enterprise API Marketplace types and services
export interface APIEndpoint {
  id: string;
  name: string;
  description: string;
  version: string;
  category: 'workspace' | 'business_setup' | 'compliance' | 'finance' | 'community' | 'analytics' | 'ai' | 'integration';
  provider: {
    id: string;
    name: string;
    type: 'workcentral' | 'partner' | 'third_party';
    verified: boolean;
  };
  endpoint: {
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    url: string;
    authentication: 'api_key' | 'oauth2' | 'jwt' | 'basic_auth';
    rateLimit: {
      requests: number;
      period: 'minute' | 'hour' | 'day' | 'month';
    };
  };
  pricing: {
    model: 'free' | 'pay_per_use' | 'subscription' | 'tiered' | 'custom';
    free_tier?: {
      requests: number;
      period: 'month' | 'day';
    };
    tiers?: Array<{
      name: string;
      price: number;
      currency: string;
      requests: number;
      period: 'month' | 'day';
      features: string[];
    }>;
    per_request_cost?: number;
  };
  documentation: {
    overview: string;
    parameters: Array<{
      name: string;
      type: string;
      required: boolean;
      description: string;
      example: any;
    }>;
    responses: Array<{
      code: number;
      description: string;
      schema: any;
      example: any;
    }>;
    examples: Array<{
      title: string;
      request: any;
      response: any;
    }>;
  };
  metrics: {
    totalCalls: number;
    monthlyActiveUsers: number;
    averageResponseTime: number;
    uptime: number;
    successRate: number;
  };
  status: 'active' | 'deprecated' | 'beta' | 'coming_soon';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DeveloperApp {
  id: string;
  developerId: string;
  name: string;
  description: string;
  type: 'web_app' | 'mobile_app' | 'integration' | 'webhook' | 'analytics';
  status: 'sandbox' | 'review' | 'live' | 'suspended';
  apiKeys: Array<{
    id: string;
    name: string;
    key: string;
    environment: 'sandbox' | 'production';
    permissions: string[];
    createdAt: Date;
    lastUsed?: Date;
    rateLimit: {
      requests: number;
      period: string;
    };
  }>;
  subscriptions: Array<{
    apiId: string;
    tier: string;
    status: 'active' | 'cancelled' | 'expired';
    usage: {
      current: number;
      limit: number;
      resetDate: Date;
    };
    billing: {
      amount: number;
      currency: string;
      frequency: 'monthly' | 'annually';
      nextBilling: Date;
    };
  }>;
  webhooks: Array<{
    id: string;
    url: string;
    events: string[];
    secret: string;
    active: boolean;
  }>;
  analytics: {
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    averageResponseTime: number;
    topEndpoints: Array<{
      endpoint: string;
      calls: number;
    }>;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface APIUsageMetrics {
  app_id: string;
  api_id: string;
  timestamp: Date;
  method: string;
  endpoint: string;
  response_code: number;
  response_time: number;
  user_id?: string;
  request_size?: number;
  response_size?: number;
  error_message?: string;
}

export interface MarketplaceStats {
  totalAPIs: number;
  totalDevelopers: number;
  totalApps: number;
  totalProviders?: number;
  totalRevenue?: number;
  featuredAPIs?: APIEndpoint[];
  trendingAPIs?: APIEndpoint[];
  monthlyAPIRequests: number;
  revenue: {
    monthly: number;
    annual: number;
    currency: string;
  };
  topAPIs: Array<{
    api: APIEndpoint;
    usage: number;
    revenue: number;
  }>;
  topDevelopers: Array<{
    developerId: string;
    name: string;
    apps: number;
    apiCalls: number;
    revenue: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    apis: number;
    usage: number;
  }>;
}

export interface APIKey {
  id: string;
  appId: string;
  name: string;
  key: string;
  status: 'active' | 'inactive' | 'revoked';
  permissions: string[];
  createdAt: Date;
  lastUsed?: Date;
  usage: {
    totalRequests: number;
    monthlyRequests: number;
    dailyRequests: number;
  };
}

export interface Subscription {
  id: string;
  apiId: string;
  apiName: string;
  appId: string;
  tier: string;
  status: 'active' | 'inactive' | 'suspended' | 'cancelled';
  monthlyPrice: number;
  currency: string;
  limits: {
    requests: number;
    rateLimit: number;
  };
  usage: {
    requests: number;
    requestsRemaining: number;
  };
  nextBilling: Date;
  autoRenew: boolean;
  createdAt: Date;
}

export interface Integration {
  id: string;
  name: string;
  description: string;
  sourceAPI: string;
  targetAPI: string;
  triggerType: 'webhook' | 'scheduled' | 'manual';
  scheduleConfig?: string;
  mappingConfig: string;
  transformations: string[];
  status: 'active' | 'inactive' | 'error' | 'pending';
  enabled: boolean;
  executions?: number;
  successRate?: number;
  lastRun?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IntegrationTemplate {
  id: string;
  name: string;
  description: string;
  category: 'data_sync' | 'workflow' | 'notification' | 'analytics' | 'crm' | 'ecommerce' | 'custom';
  sourceType: string;
  targetType: string;
  version: string;
  usageCount?: number;
  rating?: number;
  configTemplate: any;
  mappingTemplate: any;
  transformations: string[];
  createdAt: Date;
}

export interface WebhookEvent {
  id: string;
  integrationId: string;
  integrationName: string;
  eventType: string;
  status: 'success' | 'failed' | 'pending';
  timestamp: Date;
  responseTime?: number;
  payloadSize?: string;
  errorMessage?: string;
}

// Enterprise API Marketplace Service
export class APIMarketplaceService {
  private static readonly API_BASE = '/api/marketplace';

  // API Management
  static async getAPIs(filters?: {
    category?: string;
    provider?: string;
    pricing?: string;
    status?: string;
    search?: string;
    limit?: number;
    page?: number;
  }): Promise<{ apis: APIEndpoint[]; total: number; }> {
    // Implementation would integrate with API registry
    return { apis: [], total: 0 };
  }

  static async getAPI(apiId: string): Promise<APIEndpoint | null> {
    // Implementation would fetch from API registry
    return null;
  }

  static async publishAPI(api: Omit<APIEndpoint, 'id' | 'metrics' | 'createdAt' | 'updatedAt'>): Promise<string> {
    // Implementation would publish to marketplace
    return '';
  }

  static async updateAPI(apiId: string, updates: Partial<APIEndpoint>): Promise<boolean> {
    // Implementation would update API details
    return false;
  }

  static async deprecateAPI(apiId: string, deprecationDate?: Date): Promise<boolean> {
    // Implementation would mark API as deprecated
    return false;
  }

  // Developer Management
  static async getDeveloperApps(developerId: string): Promise<DeveloperApp[]> {
    // Implementation would fetch developer apps
    return [];
  }

  static async createDeveloperApp(developerId: string, app: Omit<DeveloperApp, 'id' | 'developerId' | 'apiKeys' | 'subscriptions' | 'webhooks' | 'analytics' | 'createdAt' | 'updatedAt'>): Promise<string> {
    // Implementation would create new app
    return '';
  }

  static async generateAPIKey(appId: string, name: string, permissions: string[], environment: 'sandbox' | 'production'): Promise<{
    keyId: string;
    key: string;
    secret: string;
  }> {
    // Implementation would generate API credentials
    return { keyId: '', key: '', secret: '' };
  }

  static async revokeAPIKey(appId: string, keyId: string): Promise<boolean> {
    // Implementation would revoke API key
    return false;
  }

  // Subscription Management
  static async subscribeToAPI(appId: string, apiId: string, tier: string): Promise<{
    subscriptionId: string;
    status: string;
    billingDetails: any;
  }> {
    // Implementation would create API subscription
    return { subscriptionId: '', status: '', billingDetails: {} };
  }

  static async unsubscribeFromAPI(appId: string, apiId: string): Promise<boolean> {
    // Implementation would cancel subscription
    return false;
  }

  static async getUsageMetrics(appId: string, apiId?: string, timeframe?: {
    start: Date;
    end: Date;
  }): Promise<{
    totalRequests: number;
    successRate: number;
    averageResponseTime: number;
    costBreakdown: Array<{
      api: string;
      requests: number;
      cost: number;
    }>;
    timeline: Array<{
      date: Date;
      requests: number;
      errors: number;
      responseTime: number;
    }>;
  }> {
    return {
      totalRequests: 0,
      successRate: 0,
      averageResponseTime: 0,
      costBreakdown: [],
      timeline: []
    };
  }

  // API Gateway Integration
  static async validateAPIKey(apiKey: string, apiId: string, endpoint: string): Promise<{
    valid: boolean;
    appId?: string;
    permissions?: string[];
    rateLimit?: {
      remaining: number;
      resetTime: Date;
    };
  }> {
    // Implementation would validate against API gateway
    return { valid: false };
  }

  static async logAPIUsage(metrics: APIUsageMetrics): Promise<void> {
    // Implementation would log to analytics system
  }

  static async checkRateLimit(appId: string, apiId: string): Promise<{
    allowed: boolean;
    remaining: number;
    resetTime: Date;
  }> {
    // Implementation would check rate limits
    return { allowed: true, remaining: 1000, resetTime: new Date() };
  }

  // Webhook Management
  static async createWebhook(appId: string, webhook: {
    url: string;
    events: string[];
    secret?: string;
  }): Promise<string> {
    // Implementation would register webhook
    return '';
  }

  static async testWebhook(webhookId: string): Promise<{
    success: boolean;
    responseCode?: number;
    responseTime?: number;
    error?: string;
  }> {
    // Implementation would test webhook delivery
    return { success: false };
  }

  static async getWebhookLogs(webhookId: string, limit?: number): Promise<Array<{
    id: string;
    event: string;
    url: string;
    responseCode: number;
    responseTime: number;
    timestamp: Date;
    success: boolean;
    error?: string;
  }>> {
    return [];
  }

  // Marketplace Analytics
  static async getMarketplaceStats(): Promise<MarketplaceStats> {
    return {
      totalAPIs: 0,
      totalDevelopers: 0,
      totalApps: 0,
      monthlyAPIRequests: 0,
      revenue: { monthly: 0, annual: 0, currency: 'USD' },
      topAPIs: [],
      topDevelopers: [],
      categoryBreakdown: []
    };
  }

  static async getAPIAnalytics(apiId: string, timeframe?: { start: Date; end: Date; }): Promise<{
    usage: {
      total: number;
      unique_users: number;
      average_response_time: number;
      success_rate: number;
    };
    revenue: {
      total: number;
      by_tier: Array<{ tier: string; revenue: number; users: number; }>;
    };
    geography: Array<{
      country: string;
      requests: number;
      users: number;
    }>;
    timeline: Array<{
      date: Date;
      requests: number;
      unique_users: number;
      revenue: number;
    }>;
    errors: Array<{
      code: number;
      count: number;
      percentage: number;
    }>;
  }> {
    return {
      usage: { total: 0, unique_users: 0, average_response_time: 0, success_rate: 0 },
      revenue: { total: 0, by_tier: [] },
      geography: [],
      timeline: [],
      errors: []
    };
  }

  // API Testing & Documentation
  static async testAPI(apiId: string, parameters: any): Promise<{
    success: boolean;
    response: any;
    responseTime: number;
    error?: string;
  }> {
    // Implementation would test API endpoint
    return { success: false, response: null, responseTime: 0 };
  }

  static async generateSDK(apiId: string, language: 'javascript' | 'python' | 'php' | 'java' | 'csharp' | 'go'): Promise<{
    code: string;
    downloadUrl: string;
  }> {
    // Implementation would generate SDK
    return { code: '', downloadUrl: '' };
  }

  static async generateDocumentation(apiId: string, format: 'openapi' | 'postman' | 'insomnia'): Promise<{
    content: string;
    downloadUrl: string;
  }> {
    // Implementation would generate API docs
    return { content: '', downloadUrl: '' };
  }

  // Billing & Revenue
  static async calculateAPIUsageCost(appId: string, month?: Date): Promise<{
    total: number;
    currency: string;
    breakdown: Array<{
      api: string;
      tier: string;
      usage: number;
      cost: number;
    }>;
    projectedNext: number;
  }> {
    return {
      total: 0,
      currency: 'USD',
      breakdown: [],
      projectedNext: 0
    };
  }

  static async processPayment(appId: string, amount: number, currency: string): Promise<{
    success: boolean;
    paymentId?: string;
    error?: string;
  }> {
    // Implementation would process payment
    return { success: false };
  }

  static async getInvoices(developerId: string): Promise<Array<{
    id: string;
    amount: number;
    currency: string;
    status: 'paid' | 'pending' | 'failed' | 'refunded';
    dueDate: Date;
    paidDate?: Date;
    downloadUrl: string;
  }>> {
    return [];
  }

  // Partner Integration
  static async submitPartnerAPI(partnerData: {
    company: string;
    contact: string;
    email: string;
    api: Omit<APIEndpoint, 'id' | 'provider' | 'metrics' | 'createdAt' | 'updatedAt'>;
    businessModel: string;
    supportContact: string;
  }): Promise<{
    submissionId: string;
    status: 'submitted' | 'under_review' | 'approved' | 'rejected';
    estimatedReviewTime: string;
  }> {
    return { submissionId: '', status: 'submitted', estimatedReviewTime: '5-7 business days' };
  }

  static async getPartnerApplicationStatus(submissionId: string): Promise<{
    status: 'submitted' | 'under_review' | 'approved' | 'rejected';
    feedback?: string;
    nextSteps?: string[];
  }> {
    return { status: 'submitted' };
  }

  // Additional Developer Portal Methods
  static async getDeveloperKeys(developerId: string): Promise<APIKey[]> {
    // Implementation would fetch developer API keys
    return [];
  }

  static async getDeveloperSubscriptions(developerId: string): Promise<Subscription[]> {
    // Implementation would fetch developer subscriptions
    return [];
  }

  static async getDeveloperAnalytics(developerId: string): Promise<{
    totalRequests?: number;
    successRate?: number;
    avgResponseTime?: number;
    monthlySpend?: number;
  }> {
    // Implementation would fetch developer analytics
    return {};
  }

  static async createAPIKey(developerId: string, config: {
    appId: string;
    name: string;
    permissions: string[];
  }): Promise<APIKey> {
    // Implementation would create new API key
    return {
      id: 'key_' + Math.random().toString(36).substr(2, 9),
      appId: config.appId,
      name: config.name,
      key: 'wc_' + Math.random().toString(36).substr(2, 32),
      status: 'active',
      permissions: config.permissions,
      createdAt: new Date(),
      usage: {
        totalRequests: 0,
        monthlyRequests: 0,
        dailyRequests: 0
      }
    };
  }

  // Integration Hub Methods
  static async getUserIntegrations(userId: string): Promise<Integration[]> {
    // Implementation would fetch user integrations
    return [];
  }

  static async getIntegrationTemplates(): Promise<IntegrationTemplate[]> {
    // Implementation would fetch integration templates
    return [];
  }

  static async getWebhookEvents(userId: string): Promise<WebhookEvent[]> {
    // Implementation would fetch webhook events
    return [];
  }

  static async getIntegrationAnalytics(userId: string): Promise<{
    totalIntegrations?: number;
    activeIntegrations?: number;
    totalExecutions?: number;
    errorRate?: number;
  }> {
    // Implementation would fetch integration analytics
    return {};
  }

  static async createIntegration(userId: string, integration: Omit<Integration, 'id' | 'status' | 'enabled' | 'createdAt' | 'updatedAt'>): Promise<Integration> {
    // Implementation would create new integration
    return {
      ...integration,
      id: 'int_' + Math.random().toString(36).substr(2, 9),
      status: 'pending',
      enabled: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  static async toggleIntegration(integrationId: string, enabled: boolean): Promise<boolean> {
    // Implementation would toggle integration status
    return true;
  }

  static async testIntegration(integrationId: string): Promise<{
    success: boolean;
    result?: any;
    error?: string;
  }> {
    // Implementation would test integration
    return { success: true };
  }
}

// API Categories and templates
export const API_CATEGORIES = {
  workspace: {
    name: 'Workspace Management',
    description: 'APIs for managing workspaces, bookings, and facilities',
    icon: 'Building',
    color: 'blue'
  },
  business_setup: {
    name: 'Business Setup',
    description: 'Company registration, licensing, and compliance APIs',
    icon: 'FileText',
    color: 'green'
  },
  compliance: {
    name: 'Compliance & Legal',
    description: 'Regulatory compliance and legal framework APIs',
    icon: 'Shield',
    color: 'red'
  },
  finance: {
    name: 'Financial Services',
    description: 'Payment processing, accounting, and financial data APIs',
    icon: 'DollarSign',
    color: 'yellow'
  },
  community: {
    name: 'Community & Social',
    description: 'Networking, events, and collaboration APIs',
    icon: 'Users',
    color: 'purple'
  },
  analytics: {
    name: 'Analytics & Insights',
    description: 'Business intelligence and data analytics APIs',
    icon: 'BarChart',
    color: 'indigo'
  },
  ai: {
    name: 'AI & Machine Learning',
    description: 'Artificial intelligence and ML-powered APIs',
    icon: 'Brain',
    color: 'pink'
  },
  integration: {
    name: 'Third-party Integrations',
    description: 'Connectors and integrations with external services',
    icon: 'Link',
    color: 'gray'
  }
} as const;

export const API_PRICING_MODELS = {
  free: { name: 'Free', description: 'No cost, usually with limitations' },
  pay_per_use: { name: 'Pay Per Use', description: 'Pay only for what you use' },
  subscription: { name: 'Subscription', description: 'Fixed monthly or annual fee' },
  tiered: { name: 'Tiered', description: 'Multiple tiers with different features' },
  custom: { name: 'Custom', description: 'Enterprise pricing, contact for quote' }
} as const;

export default APIMarketplaceService;