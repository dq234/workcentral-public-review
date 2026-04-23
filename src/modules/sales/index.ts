export { default as SalesPipelineManager } from './components/SalesPipelineManager';
export { default as LeadScoringEngine } from './components/LeadScoringEngine';
export { default as DealTracker } from './components/DealTracker';
export { default as SalesAutomation } from './components/SalesAutomation';
export { default as SalesForecasting } from './components/SalesForecasting';
export { default as TerritoryManagement } from './components/TerritoryManagement';

// NEW: Unified Sales & CRM Components
export { default as UnifiedCustomerManager } from './components/UnifiedCustomerManager';
export { default as UnifiedAnalyticsDashboard } from './components/UnifiedAnalyticsDashboard';
export { default as UnifiedSalesHQ } from './pages/UnifiedSalesHQ';

// Hooks
export { useSalesPipeline } from './hooks/useSalesPipeline';
export { useLeadScoring } from './hooks/useLeadScoring';
export { useSalesAutomation } from './hooks/useSalesAutomation';
export { useSalesForecasting } from './hooks/useSalesForecasting';

// NEW: Unified Data Hook
export { useUnifiedCustomerData } from './hooks/useUnifiedCustomerData';

// AI-Enhanced Components
export { default as AISalesIntelligenceDashboard } from './components/AISalesIntelligenceDashboard';
export { default as EnhancedAILeadScoring } from './components/EnhancedAILeadScoring';

// Types
export type * from './types';
export type * from './types/unified';