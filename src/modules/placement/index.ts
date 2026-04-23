/**
 * Recraft Placement Engine Module
 * Phase 2: Cohorts, Partner Employers, Internships, Eligibility, Job-Readiness
 * Phase 3: AI Matching, Forecasting, Explainability, Governance
 */

// Types
export * from './types/placement';

// Phase 2 Hooks
export * from './hooks/usePlacementData';

// Phase 3 AI Hooks
export * from './hooks/useAIPlacement';

// Phase 2 Admin Components
export { default as CohortManager } from './components/CohortManager';
export { default as PartnerEmployerManager } from './components/PartnerEmployerManager';
export { default as InternshipManager } from './components/InternshipManager';
export { default as EligibilityRulesEditor } from './components/EligibilityRulesEditor';
export { default as PlacementFunnelDashboard } from './components/PlacementFunnelDashboard';

// Phase 2 Learner Components
export { default as JobReadinessScorecard } from './components/JobReadinessScorecard';
export { default as EligibilityChecker } from './components/EligibilityChecker';

// Phase 3 AI Components
export { default as AISettingsManager } from './components/AISettingsManager';
export { default as AIMatchPanel } from './components/AIMatchPanel';
export { default as ForecastDashboard } from './components/ForecastDashboard';
export { default as AIAuditLogViewer } from './components/AIAuditLogViewer';
export { default as LearnerReadinessView } from './components/LearnerReadinessView';
