
// Export all HRM components and types
export { default as HRHomePage } from './pages/HRHomePage';
export { default as MyHRProfile } from './pages/MyHRProfile';
export { default as AdminHRPanel } from './pages/AdminHRPanel';
export { default as EmployeePortal } from './pages/EmployeePortal';
export { default as HRReports } from './pages/HRReports';
export { default as UnifiedHROperationsHQ } from './pages/UnifiedHROperationsHQ';

export { default as EmployeeDirectory } from './components/EmployeeDirectory';
export { default as EmployeeProfileCard } from './components/EmployeeProfileCard';
export { default as EmployeeProfile } from './components/EmployeeProfile';
export { default as AttendanceTracker } from './components/AttendanceTracker';
export { default as LeaveManagement } from './components/LeaveManagement';
export { default as LeaveBalanceCard } from './components/LeaveBalanceCard';
export { default as PerformanceReviewComponent } from './components/PerformanceReview';
export { default as PerformanceReviewWorkflow } from './components/PerformanceReviewWorkflow';
export { default as PayrollManager } from './components/PayrollManager';
export { default as PayrollBatchProcessor } from './components/PayrollBatchProcessor';
export { default as HRAnalyticsDashboard } from './components/HRAnalyticsDashboard';
export { default as OnboardingWorkflow } from './components/OnboardingWorkflow';
export { default as OffboardingWorkflow } from './components/OffboardingWorkflow';
export { default as PolicyDocumentsViewer } from './components/PolicyDocumentsViewer';
export { default as EmployeeOnboarding } from './components/EmployeeOnboarding';
export { default as DocumentManagement } from './components/DocumentManagement';
export { default as HRNotifications } from './components/HRNotifications';
export { default as OrganizationChart } from './components/OrganizationChart';
export { default as VisualOrgChart } from './components/VisualOrgChart';
export { default as HRCaseManagement } from './components/HRCaseManagement';
export { HRErrorBoundary } from './components/HRErrorBoundary';
export { default as MobileAttendanceWidget } from './components/MobileAttendanceWidget';
export { default as EmployeeLearningDashboard } from './components/EmployeeLearningDashboard';

// Leave Policy Builder, Balance Admin & Approval Workflows (Sprint 1 & 1.5)
export { default as LeavePolicyBuilder } from './components/LeavePolicyBuilder';
export { default as LeaveBalanceAdmin } from './components/LeaveBalanceAdmin';
export { default as LeaveApprovalInbox } from './components/LeaveApprovalInbox';
export { default as ApprovalChainEditor } from './components/ApprovalChainEditor';

// Advanced HR Management Components
export { default as AdvancedPerformanceReview } from './components/AdvancedPerformanceReview';
export { default as AdvancedOnboardingWorkflow } from './components/AdvancedOnboardingWorkflow';
export { default as GoalManagement } from './components/GoalManagement';
export { default as TrainingDevelopment } from './components/TrainingDevelopment';

export { useHRData } from './hooks/useHRData';
export { useAIInsights } from './hooks/useAIInsights';
export { useHRAnalytics } from './hooks/useHRAnalytics';
export { useUnifiedTraining } from './hooks/useUnifiedTraining';
export { useLeavePolicies } from './hooks/useLeavePolicies';
export { useLeaveBalanceAdmin } from './hooks/useLeaveBalanceAdmin';
export { useLeaveWorkflow, createDefaultApprovalChain, validateApprovalChain } from './hooks/useLeaveWorkflow';
export { useOffboarding, useOffboardingCase } from './hooks/useOffboarding';
export type { ApprovalChainConfig, ApprovalChainStep, Workflow, WorkflowStep, WorkflowEvent } from './hooks/useLeaveWorkflow';
export type { OffboardingCase, OffboardingTask, OffboardingEvent } from './hooks/useOffboarding';

// AI-Enhanced Components
export { default as AIHRIntelligenceDashboard } from './components/AIHRIntelligenceDashboard';
export { default as PredictiveHRAnalytics } from './components/PredictiveHRAnalytics';

// Benefits Administration
export { default as BenefitsAdministration } from './components/BenefitsAdministration';

// IT/Device Management
export { default as ITDeviceManagement } from './components/ITDeviceManagement';

// Shift Scheduling & Competency Matrix (Zoho People parity)
export { default as ShiftScheduling } from './components/ShiftScheduling';
export { default as CompetencyMatrix } from './components/CompetencyMatrix';

export type {
  Employee,
  AttendanceRecord,
  LeaveRequest,
  PerformanceReview,
  PayrollRecord,
  HRAnalytics,
  AIInsight
} from './types';
