// AI System Core Types
export interface BusinessFormationRequest {
  businessName: string;
  businessType: 'startup' | 'small_business' | 'enterprise' | 'nonprofit' | 'franchise';
  industry: string;
  primaryLocation: string;
  operatingLocations: string[];
  expectedRevenue: number;
  employeeCount: number;
  businessModel: 'b2b' | 'b2c' | 'b2b2c' | 'marketplace' | 'saas' | 'ecommerce' | 'service';
  targetMarkets: string[];
  fundingStage?: 'bootstrapped' | 'seed' | 'series_a' | 'series_b' | 'growth' | 'mature';
  riskTolerance: 'conservative' | 'moderate' | 'aggressive';
  timeframe: 'immediate' | 'within_month' | 'within_quarter' | 'within_year';
  specialRequirements?: string[];
}

export interface ComplianceRisk {
  id: string;
  category: 'tax' | 'labor' | 'environmental' | 'financial' | 'industry_specific' | 'international';
  jurisdiction: string;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  probability: number; // 0-100
  impact: {
    financial: number;
    operational: 'minimal' | 'moderate' | 'significant' | 'severe';
    reputation: 'minimal' | 'moderate' | 'significant' | 'severe';
    legal: 'minimal' | 'moderate' | 'significant' | 'severe';
  };
  description: string;
  regulatorySource: string;
  deadline?: Date;
  mitigationStrategies: string[];
  automationPossible: boolean;
  estimatedComplianceCost: number;
}

export interface WorkspaceOptimization {
  workspaceId: string;
  optimizationType: 'utilization' | 'revenue' | 'cost' | 'experience' | 'sustainability';
  currentMetrics: {
    utilizationRate: number;
    revenuePerSqFt: number;
    operatingCosts: number;
    customerSatisfaction: number;
    energyEfficiency?: number;
  };
  aiRecommendations: Array<{
    category: 'layout' | 'pricing' | 'booking_rules' | 'amenities' | 'operations';
    recommendation: string;
    expectedImpact: {
      utilization: number; // percentage change
      revenue: number; // monetary change
      costs: number; // cost change
      satisfaction: number; // satisfaction score change
    };
    implementationEffort: 'low' | 'medium' | 'high';
    implementationCost: number;
    paybackPeriod: number; // months
    confidence: number; // 0-100
  }>;
  predictiveInsights: {
    demandForecast: Array<{
      date: Date;
      predictedBookings: number;
      confidence: number;
    }>;
    seasonalPatterns: Record<string, number>;
    optimalPricing: Array<{
      timeSlot: string;
      recommendedPrice: number;
      elasticity: number;
    }>;
  };
}

export interface APIIntegrationRequest {
  description: string;
  businessContext: {
    industry: string;
    size: 'small' | 'medium' | 'large' | 'enterprise';
    techStack: string[];
    existingIntegrations: string[];
  };
  requirements: {
    dataFlow: 'inbound' | 'outbound' | 'bidirectional';
    realTime: boolean;
    dataVolume: 'low' | 'medium' | 'high' | 'very_high';
    security: 'basic' | 'enhanced' | 'enterprise';
    compliance?: string[]; // GDPR, HIPAA, SOC2, etc.
  };
  constraints: {
    budget?: number;
    timeline?: number; // days
    technicalLimitations?: string[];
    businessLimitations?: string[];
  };
  success_criteria: string[];
}

// AI Model Response Types
export interface AIModelResponse<T> {
  success: boolean;
  data?: T;
  confidence: number;
  processingTime: number;
  model: {
    name: string;
    version: string;
    lastTrained: Date;
  };
  reasoning?: string;
  alternatives?: T[];
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export interface BusinessIntelligenceInsight {
  id: string;
  type: 'opportunity' | 'risk' | 'optimization' | 'trend' | 'benchmark';
  category: 'revenue' | 'cost' | 'efficiency' | 'compliance' | 'growth' | 'market';
  title: string;
  description: string;
  insight: string;
  dataSource: string[];
  confidence: number;
  impact: {
    financial?: number;
    operational?: string;
    strategic?: string;
  };
  recommendations: Array<{
    action: string;
    priority: 'low' | 'medium' | 'high' | 'critical';
    effort: 'low' | 'medium' | 'high';
    timeline: string;
    expectedOutcome: string;
  }>;
  metadata: {
    generatedAt: Date;
    validUntil?: Date;
    refreshFrequency?: 'daily' | 'weekly' | 'monthly' | 'quarterly';
    dependencies?: string[];
  };
}

export interface AutomationWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: {
    type: 'event' | 'schedule' | 'condition' | 'manual';
    config: any;
  };
  steps: Array<{
    id: string;
    type: 'api_call' | 'data_transform' | 'condition' | 'notification' | 'human_approval';
    name: string;
    config: any;
    dependencies?: string[];
    errorHandling: 'stop' | 'continue' | 'retry' | 'alternative';
  }>;
  outputs: Array<{
    name: string;
    type: string;
    destination: string;
  }>;
  monitoring: {
    successRate: number;
    avgExecutionTime: number;
    lastExecuted?: Date;
    errorCount: number;
  };
  aiOptimized: boolean;
  version: string;
  createdAt: Date;
  updatedAt: Date;
}

// Predictive Analytics Types
export interface PredictiveModel {
  id: string;
  name: string;
  type: 'regression' | 'classification' | 'clustering' | 'time_series' | 'anomaly_detection';
  domain: 'business' | 'compliance' | 'workspace' | 'financial' | 'operational';
  accuracy: number;
  lastTrained: Date;
  features: string[];
  predictions: Array<{
    date: Date;
    value: number | string;
    confidence: number;
    factors: Array<{
      name: string;
      influence: number;
    }>;
  }>;
}

export interface MarketIntelligence {
  industry: string;
  region: string;
  trends: Array<{
    trend: string;
    direction: 'growing' | 'declining' | 'stable' | 'volatile';
    magnitude: number; // -100 to 100
    timeline: 'short_term' | 'medium_term' | 'long_term';
    relevance: number; // 0-100
    sources: string[];
  }>;
  competitors: Array<{
    name: string;
    marketShare: number;
    strengths: string[];
    weaknesses: string[];
    recentMoves: string[];
  }>;
  opportunities: Array<{
    description: string;
    potential: number;
    difficulty: 'low' | 'medium' | 'high';
    timeframe: string;
    requirements: string[];
  }>;
  threats: Array<{
    description: string;
    probability: number;
    impact: 'low' | 'medium' | 'high' | 'critical';
    mitigations: string[];
  }>;
}

// AI Configuration and Settings
export interface AIConfiguration {
  models: {
    businessSetup: {
      enabled: boolean;
      confidenceThreshold: number;
      modelVersion: string;
    };
    compliance: {
      enabled: boolean;
      riskThreshold: number;
      jurisdictions: string[];
      realTimeMonitoring: boolean;
    };
    workspace: {
      enabled: boolean;
      optimizationGoals: string[];
      updateFrequency: 'realtime' | 'hourly' | 'daily';
    };
    integration: {
      enabled: boolean;
      supportedLanguages: string[];
      complexityLimit: 'simple' | 'medium' | 'advanced';
    };
    analytics: {
      enabled: boolean;
      dataRetention: number; // days
      reportingFrequency: 'daily' | 'weekly' | 'monthly';
    };
  };
  privacy: {
    dataProcessing: 'local' | 'cloud' | 'hybrid';
    dataRetention: number; // days
    anonymization: boolean;
    consentRequired: boolean;
  };
  performance: {
    maxConcurrentJobs: number;
    timeoutSeconds: number;
    cachingEnabled: boolean;
    batchProcessing: boolean;
  };
}

export interface AIAuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  action: string;
  model: string;
  input: any;
  output: any;
  confidence: number;
  processingTime: number;
  success: boolean;
  error?: string;
  dataClassification: 'public' | 'internal' | 'confidential' | 'restricted';
}

// Real-time AI Monitoring
export interface AIMetrics {
  model: string;
  period: {
    start: Date;
    end: Date;
  };
  performance: {
    totalRequests: number;
    successRate: number;
    avgResponseTime: number;
    avgConfidence: number;
  };
  quality: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
  };
  usage: {
    topFeatures: Array<{
      feature: string;
      usageCount: number;
    }>;
    userSatisfaction: number;
    adoptionRate: number;
  };
  costs: {
    computational: number;
    storage: number;
    total: number;
  };
}

// AI SaaS Integration Types
export interface SaaSIntegration {
  id: string;
  name: string;
  category: 'crm' | 'erp' | 'accounting' | 'hr' | 'marketing' | 'project' | 'communication' | 'analytics';
  status: 'connected' | 'disconnected' | 'pending' | 'error';
  aiEnabled: boolean;
  dataPoints: number;
  syncFrequency: string;
  lastSync: Date;
  integrationHealth: number;
  features: string[];
  aiCapabilities: {
    dataMapping: boolean;
    intelligentSync: boolean;
    workflowAutomation: boolean;
    predictiveAnalytics: boolean;
  };
}

export interface IntegrationWorkflow {
  id: string;
  name: string;
  description: string;
  sourcePlatform: string;
  targetPlatforms: string[];
  triggers: string[];
  actions: string[];
  status: 'active' | 'paused' | 'draft';
  automationLevel: number;
  executionsToday: number;
  successRate: number;
  aiOptimized: boolean;
  estimatedTimeSaved: string;
}

export interface IntelligentSync {
  id: string;
  sourceSystem: string;
  targetSystem: string;
  dataMapping: Record<string, string>;
  transformationRules: any[];
  conflictResolution: 'source_wins' | 'target_wins' | 'manual' | 'ai_decide';
  syncFrequency: 'real-time' | 'hourly' | 'daily' | 'weekly';
  lastSync: Date;
  recordsProcessed: number;
  errorCount: number;
  aiConfidence: number;
}