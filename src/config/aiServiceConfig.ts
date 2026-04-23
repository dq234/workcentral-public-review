/**
 * AI Service Production Configuration
 * Phase 1 AI-First Transformation Deployment Settings
 */

export interface AIServiceConfig {
  // Facial Recognition Service
  facialRecognition: {
    provider: 'aws' | 'azure' | 'mock';
    awsConfig?: {
      region: string;
      accessKeyId: string;
      secretAccessKey: string;
      rekognitionEndpoint?: string;
    };
    azureConfig?: {
      endpoint: string;
      subscriptionKey: string;
      region: string;
    };
    settings: {
      qualityThreshold: number;
      confidenceThreshold: number;
      maxFaceSize: number;
      enableLivenessDetection: boolean;
      enableSpoofDetection: boolean;
      retentionDays: number;
    };
  };

  // Security Intelligence
  securityIntelligence: {
    enabled: boolean;
    riskThresholds: {
      low: number;
      medium: number;
      high: number;
      critical: number;
    };
    autoResponseEnabled: boolean;
    notificationChannels: Array<'email' | 'sms' | 'webhook' | 'telegram'>;
    watchlistIntegration: boolean;
  };

  // Predictive Analytics
  predictiveAnalytics: {
    enabled: boolean;
    modelAccuracyThreshold: number;
    predictionHorizon: number; // hours
    updateFrequency: number; // minutes
    confidenceThreshold: number;
    capacityOptimization: boolean;
  };

  // Compliance Automation
  complianceAutomation: {
    enabled: boolean;
    frameworks: Array<'gdpr' | 'hipaa' | 'sox' | 'ccpa'>;
    auditFrequency: number; // hours
    autoRemediation: boolean;
    reportGeneration: boolean;
    dataRetentionDays: number;
  };

  // Performance & Monitoring
  monitoring: {
    performanceLogging: boolean;
    errorTracking: boolean;
    metricsCollection: boolean;
    healthChecks: boolean;
    alertingEnabled: boolean;
    maxProcessingTime: number; // milliseconds
  };

  // Scaling & Infrastructure
  scaling: {
    maxConcurrentRequests: number;
    requestTimeout: number; // milliseconds
    retryAttempts: number;
    circuitBreakerEnabled: boolean;
    loadBalancing: boolean;
  };
}

// Production Configuration
export const PRODUCTION_AI_CONFIG: AIServiceConfig = {
  facialRecognition: {
    provider: 'aws', // Use AWS Rekognition in production
    awsConfig: {
      region: process.env.AWS_REGION || 'us-east-1',
      accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      rekognitionEndpoint: process.env.AWS_REKOGNITION_ENDPOINT,
    },
    azureConfig: {
      endpoint: process.env.AZURE_FACE_ENDPOINT || '',
      subscriptionKey: process.env.AZURE_FACE_KEY || '',
      region: process.env.AZURE_REGION || 'eastus',
    },
    settings: {
      qualityThreshold: 80.0,
      confidenceThreshold: 95.0,
      maxFaceSize: 1024 * 1024, // 1MB
      enableLivenessDetection: true,
      enableSpoofDetection: true,
      retentionDays: 30,
    },
  },

  securityIntelligence: {
    enabled: true,
    riskThresholds: {
      low: 25,
      medium: 50,
      high: 75,
      critical: 90,
    },
    autoResponseEnabled: true,
    notificationChannels: ['email', 'webhook', 'telegram'],
    watchlistIntegration: true,
  },

  predictiveAnalytics: {
    enabled: true,
    modelAccuracyThreshold: 85.0,
    predictionHorizon: 24, // 24 hours ahead
    updateFrequency: 30, // Update every 30 minutes
    confidenceThreshold: 80.0,
    capacityOptimization: true,
  },

  complianceAutomation: {
    enabled: true,
    frameworks: ['gdpr', 'sox'],
    auditFrequency: 24, // Daily audits
    autoRemediation: true,
    reportGeneration: true,
    dataRetentionDays: 90,
  },

  monitoring: {
    performanceLogging: true,
    errorTracking: true,
    metricsCollection: true,
    healthChecks: true,
    alertingEnabled: true,
    maxProcessingTime: 5000, // 5 seconds max
  },

  scaling: {
    maxConcurrentRequests: 100,
    requestTimeout: 30000, // 30 seconds
    retryAttempts: 3,
    circuitBreakerEnabled: true,
    loadBalancing: true,
  },
};

// Development Configuration (with mock services)
export const DEVELOPMENT_AI_CONFIG: AIServiceConfig = {
  ...PRODUCTION_AI_CONFIG,
  facialRecognition: {
    ...PRODUCTION_AI_CONFIG.facialRecognition,
    provider: 'mock', // Use mock service in development
  },
  monitoring: {
    ...PRODUCTION_AI_CONFIG.monitoring,
    performanceLogging: false,
    errorTracking: false,
    metricsCollection: false,
    alertingEnabled: false,
  },
};

// Testing Configuration
export const TESTING_AI_CONFIG: AIServiceConfig = {
  ...DEVELOPMENT_AI_CONFIG,
  facialRecognition: {
    ...DEVELOPMENT_AI_CONFIG.facialRecognition,
    settings: {
      ...DEVELOPMENT_AI_CONFIG.facialRecognition.settings,
      qualityThreshold: 50.0,
      confidenceThreshold: 70.0,
    },
  },
  securityIntelligence: {
    ...DEVELOPMENT_AI_CONFIG.securityIntelligence,
    autoResponseEnabled: false,
  },
  complianceAutomation: {
    ...DEVELOPMENT_AI_CONFIG.complianceAutomation,
    auditFrequency: 1, // Hourly for testing
    autoRemediation: false,
  },
};

// Configuration selector based on environment
export const getAIConfig = (): AIServiceConfig => {
  const environment = process.env.NODE_ENV || 'development';
  
  switch (environment) {
    case 'production':
      return PRODUCTION_AI_CONFIG;
    case 'test':
      return TESTING_AI_CONFIG;
    case 'development':
    default:
      return DEVELOPMENT_AI_CONFIG;
  }
};

// Environment validation
export const validateAIConfig = (config: AIServiceConfig): { valid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Validate facial recognition config
  if (config.facialRecognition.provider === 'aws') {
    if (!config.facialRecognition.awsConfig?.accessKeyId) {
      errors.push('AWS Access Key ID is required for AWS Rekognition');
    }
    if (!config.facialRecognition.awsConfig?.secretAccessKey) {
      errors.push('AWS Secret Access Key is required for AWS Rekognition');
    }
  }

  if (config.facialRecognition.provider === 'azure') {
    if (!config.facialRecognition.azureConfig?.endpoint) {
      errors.push('Azure endpoint is required for Azure Face API');
    }
    if (!config.facialRecognition.azureConfig?.subscriptionKey) {
      errors.push('Azure subscription key is required for Azure Face API');
    }
  }

  // Validate thresholds
  if (config.facialRecognition.settings.confidenceThreshold < 50 || config.facialRecognition.settings.confidenceThreshold > 100) {
    errors.push('Facial recognition confidence threshold must be between 50 and 100');
  }

  if (config.predictiveAnalytics.modelAccuracyThreshold < 70) {
    errors.push('Predictive analytics accuracy threshold should be at least 70%');
  }

  // Validate security settings
  if (config.securityIntelligence.riskThresholds.low >= config.securityIntelligence.riskThresholds.medium) {
    errors.push('Security risk thresholds must be in ascending order');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

// Health check endpoints configuration
export const AI_HEALTH_CHECKS = {
  facialRecognition: '/api/ai/facial-recognition/health',
  securityIntelligence: '/api/ai/security-intelligence/health',
  predictiveAnalytics: '/api/ai/predictive-analytics/health',
  complianceAutomation: '/api/ai/compliance-automation/health',
};

// Performance monitoring metrics
export const AI_METRICS = {
  facialRecognition: {
    processingTime: 'ai_facial_recognition_processing_time_ms',
    accuracy: 'ai_facial_recognition_accuracy_percentage',
    throughput: 'ai_facial_recognition_requests_per_second',
    errors: 'ai_facial_recognition_errors_total',
  },
  securityIntelligence: {
    riskAssessmentTime: 'ai_security_risk_assessment_time_ms',
    alertsGenerated: 'ai_security_alerts_generated_total',
    autoResolutions: 'ai_security_auto_resolutions_total',
    accuracyRate: 'ai_security_accuracy_percentage',
  },
  predictiveAnalytics: {
    predictionTime: 'ai_prediction_generation_time_ms',
    accuracy: 'ai_prediction_accuracy_percentage',
    predictionVolume: 'ai_predictions_generated_total',
    modelUpdates: 'ai_model_updates_total',
  },
  complianceAutomation: {
    auditTime: 'ai_compliance_audit_time_ms',
    violationsDetected: 'ai_compliance_violations_detected_total',
    autoRemediations: 'ai_compliance_auto_remediations_total',
    complianceScore: 'ai_compliance_overall_score_percentage',
  },
};

// Database schema for AI data
export const AI_DATABASE_TABLES = {
  ai_facial_recognition: `
    CREATE TABLE IF NOT EXISTS ai_facial_recognition (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      visitor_id UUID NOT NULL REFERENCES reception_visitors(id),
      face_id VARCHAR(255) NOT NULL,
      confidence_score DECIMAL(5,2) NOT NULL,
      quality_score DECIMAL(5,2) NOT NULL,
      liveness_verified BOOLEAN DEFAULT false,
      spoof_detected BOOLEAN DEFAULT false,
      processing_time_ms INTEGER,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `,
  ai_security_events: `
    CREATE TABLE IF NOT EXISTS ai_security_events (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      visitor_id UUID NOT NULL REFERENCES reception_visitors(id),
      event_type VARCHAR(50) NOT NULL,
      severity VARCHAR(20) NOT NULL,
      risk_score DECIMAL(5,2),
      description TEXT,
      ai_confidence DECIMAL(5,2),
      auto_resolved BOOLEAN DEFAULT false,
      resolution_action TEXT,
      metadata JSONB,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      resolved_at TIMESTAMP WITH TIME ZONE
    );
  `,
  ai_predictions: `
    CREATE TABLE IF NOT EXISTS ai_predictions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      workspace_id UUID NOT NULL,
      prediction_type VARCHAR(50) NOT NULL,
      prediction_data JSONB NOT NULL,
      confidence_score DECIMAL(5,2),
      accuracy_score DECIMAL(5,2),
      model_version VARCHAR(20),
      valid_from TIMESTAMP WITH TIME ZONE,
      valid_until TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `,
  ai_compliance_reports: `
    CREATE TABLE IF NOT EXISTS ai_compliance_reports (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      workspace_id UUID NOT NULL,
      framework VARCHAR(20) NOT NULL,
      overall_score DECIMAL(5,2) NOT NULL,
      violations_count INTEGER DEFAULT 0,
      report_data JSONB NOT NULL,
      generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      period_start TIMESTAMP WITH TIME ZONE,
      period_end TIMESTAMP WITH TIME ZONE
    );
  `
};

export default {
  getAIConfig,
  validateAIConfig,
  PRODUCTION_AI_CONFIG,
  DEVELOPMENT_AI_CONFIG,
  TESTING_AI_CONFIG,
  AI_HEALTH_CHECKS,
  AI_METRICS,
  AI_DATABASE_TABLES
};