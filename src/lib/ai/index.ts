// Centralized AI Services Export
export { default as AIService } from '@/lib/ai/AIService';
export { ClientTierAI, InternalTierAI } from '@/lib/ai/AIService';

// AI Types Export
export type {
  // Core AI Types
  AIInsight,
  BusinessSetupAI,
  ComplianceAIAnalysis,
  WorkspaceAIOptimization,
  AIIntegrationSuggestion,
  
  // Sales AI Types
  SalesAIAnalysis,
  LeadAIScore,
  PipelineOptimization,
  
  // HR AI Types
  HRMAIAnalysis,
  ResumeAIScore,
  TurnoverPrediction,
  
  // Finance AI Types
  FinanceAIAnalysis,
  FraudDetectionResult,
  FinanceWorkflowOptimization,
  
  // Client-Tier AI Types (for client business optimization)
  ClientSalesIntelligence,
  ClientHRIntelligence,
  ClientFinanceIntelligence,
  
  // Internal-Tier AI Types (for WorkCentral operations)
  ClientHealthAnalysis,
  StaffOperationsOptimization,
  WorkCentralBusinessIntelligence
} from '@/lib/ai/AIService';

// AI Components Export
export { default as AISalesIntelligenceDashboard } from '@/modules/sales/components/AISalesIntelligenceDashboard';
export { default as EnhancedAILeadScoring } from '@/modules/sales/components/EnhancedAILeadScoring';
export { default as AIHRIntelligenceDashboard } from '@/modules/hrm/components/AIHRIntelligenceDashboard';
export { default as ClientBusinessIntelligenceDashboard } from '@/pages/app/tools/ClientBusinessIntelligenceDashboard';
export { default as InternalOperationsIntelligenceDashboard } from '@/modules/internal/intelligence/components/InternalOperationsIntelligenceDashboard';