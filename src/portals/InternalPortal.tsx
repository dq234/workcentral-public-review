import React, { Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { TenantProvider } from '@/contexts/TenantContext';
import { Loader2 } from 'lucide-react';

import InternalLayout from '@/components/layout/InternalLayout';
import InternalAccessGate from '@/components/auth/InternalAccessGate';
import InternalDashboard from '@/pages/internal/InternalDashboard';

// ─── Lazy-loaded feature areas ───────────────────────────────────────────────
// Each group is its own async chunk — only downloaded when first navigated to.

// CRM
const CRMDashboardPage     = React.lazy(() => import('@/pages/internal/crm/CRMDashboardPage'));
const CRMContactsPage      = React.lazy(() => import('@/pages/internal/crm/CRMContactsPage'));
const CRMDealsPage         = React.lazy(() => import('@/pages/internal/crm/CRMDealsPage'));
const CRMLeadsPage         = React.lazy(() => import('@/pages/internal/crm/CRMLeadsPage'));
const CRMActivitiesPage    = React.lazy(() => import('@/pages/internal/crm/CRMActivitiesPage'));
const CRMCalendarPage      = React.lazy(() => import('@/pages/internal/crm/CRMCalendarPage'));
const AccountsPage         = React.lazy(() => import('@/pages/internal/crm/AccountsPage'));

// Finance
const FinanceHQ            = React.lazy(() => import('@/pages/internal/FinanceHQ'));
const ClientManagementPage = React.lazy(() => import('@/pages/internal/ClientManagementPage'));

// HR
const HRPage               = React.lazy(() => import('@/pages/internal/hr'));
const ApprovalsHubPage     = React.lazy(() => import('@/pages/internal/hr/ApprovalsHubPage'));

// Recruitment
const RecruitmentRoutes    = React.lazy(() => import('@/pages/internal/recruitment'));
const RecruitmentHQ        = React.lazy(() => import('@/pages/internal/recruitment/RecruitmentHQ'));

// Projects
const ProjectsHQ           = React.lazy(() => import('@/pages/internal/projects/ProjectsHQ'));
const ProjectsOperationsHQ = React.lazy(() => import('@/modules/internal/projects/components/ProjectsOperationsHQ'));

// Marketing
const MarketingOperations  = React.lazy(() => import('@/pages/internal/MarketingOperations'));
const CampaignsPage        = React.lazy(() => import('@/pages/internal/marketing/CampaignsPage'));
const EmailCommsPage       = React.lazy(() => import('@/pages/internal/marketing/EmailCommsPage'));
const MarketingAnalyticsPage = React.lazy(() => import('@/pages/internal/marketing/MarketingAnalyticsPage'));

// Legal
const UnifiedLegalOperationsHQModule = React.lazy(() =>
  import('@/modules/legal').then(m => ({ default: m.UnifiedLegalOperationsHQ }))
);

// Executive, Support, AI
const ExecutivePage        = React.lazy(() => import('@/pages/internal/executive'));
const CustomerSupportPage  = React.lazy(() => import('@/pages/internal/CustomerSupportPage'));
const AIOperationsPage     = React.lazy(() => import('@/pages/internal/AIOperationsPage'));
const AIWhatsAppAssistantPage = React.lazy(() => import('@/pages/internal/AIWhatsAppAssistantPage'));

// Collaboration & BI
const CollaborationPage    = React.lazy(() => import('@/modules/internal/collaboration/pages/CollaborationPage'));
const CollabAdminPage      = React.lazy(() => import('@/modules/collaboration/pages/CollabAdminPage'));
const BusinessIntelligencePage = React.lazy(() => import('@/modules/internal/bi/pages/BusinessIntelligencePage'));

// Placement, Workspace, Feedback
const PlacementEnginePage  = React.lazy(() => import('@/pages/internal/placement/PlacementEnginePage'));
const InternalWorkspaceManagement = React.lazy(() => import('@/pages/internal/InternalWorkspaceManagement'));
const FeedbackManagementPage = React.lazy(() => import('@/pages/internal/FeedbackManagementPage'));
const FeedbackMarketingToolsPage = React.lazy(() => import('@/pages/internal/FeedbackMarketingToolsPage'));
const CustomerMigrationPage = React.lazy(() => import('@/pages/internal/CustomerMigrationPage'));
const StaffOnboardingPage  = React.lazy(() => import('@/pages/internal/StaffOnboardingPage'));

// Admin / System
const InternalUsersPage    = React.lazy(() => import('@/pages/internal/InternalUsersPage'));
const TeamManagementPage   = React.lazy(() => import('@/pages/internal/TeamManagementPage'));
const WorkflowsPage        = React.lazy(() => import('@/pages/internal/WorkflowsPage'));
const SystemMonitoringPage = React.lazy(() => import('@/pages/internal/SystemMonitoringPage'));
const RevenueAnalyticsPage = React.lazy(() => import('@/pages/internal/RevenueAnalyticsPage'));

// User profile pages (lightweight, keep small)
import InternalProfilePage from '@/pages/internal/InternalProfilePage';
import InternalSettingsPage from '@/pages/internal/InternalSettingsPage';
import InternalSubscriptionPage from '@/pages/internal/InternalSubscriptionPage';
import InternalNotificationsPage from '@/pages/internal/InternalNotificationsPage';

// Reception
const ReceptionDashboardPage     = React.lazy(() => import('@/pages/reception/ReceptionDashboardPage'));
const VisitorManagementPage      = React.lazy(() => import('@/pages/visitor-management/VisitorManagementPage'));
const BadgeManagementPage        = React.lazy(() => import('@/pages/reception/BadgeManagementPage'));
const ReceptionSettingsPage      = React.lazy(() => import('@/pages/reception/ReceptionSettingsPage'));
const ReceptionQueuePage         = React.lazy(() => import('@/pages/reception/ReceptionQueuePage'));
const ReceptionActiveVisitorsPage = React.lazy(() => import('@/pages/reception/ReceptionActiveVisitorsPage'));
const ReceptionPreregistrationsPage = React.lazy(() => import('@/pages/reception/ReceptionPreregistrationsPage'));
const ReceptionHistoryPage       = React.lazy(() => import('@/pages/reception/ReceptionHistoryPage'));
const ReceptionSecurityPage      = React.lazy(() => import('@/pages/reception/ReceptionSecurityPage'));
const ReceptionIntegrationsPage  = React.lazy(() => import('@/pages/reception/ReceptionIntegrationsPage'));
const ReceptionWorkflowsPage     = React.lazy(() => import('@/pages/reception/ReceptionWorkflowsPage'));

// Reception internal pages (lazy bundle together)
const ReceptionInternalPages = React.lazy(() =>
  import('@/pages/internal/reception').then(m => ({ default: () => null }))
);
import {
  ReceptionLiveDashboard,
  ReceptionCheckInOut,
  ReceptionQueueManagement,
  ReceptionPreregistrations,
  ReceptionVisitorHistory,
  ReceptionWorkflowAutomation,
  ReceptionBookingLookup
} from '@/pages/internal/reception';

// HRM modules (heavy — lazy as a group via barrel)
import {
  LeavePolicyBuilder,
  LeaveBalanceAdmin,
  LeaveApprovalInbox,
  EmployeeDirectory,
  AttendanceTracker,
  LeaveManagement,
  PayrollManager,
  VisualOrgChart,
  HRAnalyticsDashboard,
  OnboardingWorkflow,
  OffboardingWorkflow,
  AdvancedPerformanceReview,
  GoalManagement,
  TrainingDevelopment,
  BenefitsAdministration,
  HRCaseManagement,
  DocumentManagement,
  PolicyDocumentsViewer,
  ShiftScheduling,
  CompetencyMatrix,
} from '@/modules/hrm';

// ─── Shared lazy fallback ─────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="flex items-center justify-center h-64 w-full">
    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
  </div>
);

// Wraps any lazy component in Suspense with the shared fallback
const Lazy = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={<PageLoader />}>{children}</Suspense>
);

const KioskSetupWizard = React.lazy(() => import('@/pages/internal/reception/KioskSetupWizard'));

// Phase 4 AI Intelligence
const Phase4AIIntelligence = React.lazy(() => import('@/pages/internal/phase4-ai-intelligence'));

// Kiosk Monitoring
const KioskMonitoringPage  = React.lazy(() => import('@/pages/internal/KioskMonitoringPage'));

// Documentation System
const DocumentationHub     = React.lazy(() => import('@/pages/internal/documentation/DocumentationHub'));
const DocumentationViewer  = React.lazy(() => import('@/pages/internal/documentation/DocumentationViewer'));
const CreateDocumentation  = React.lazy(() => import('@/pages/internal/documentation/CreateDocumentation'));
const ManageDocumentation  = React.lazy(() => import('@/pages/internal/documentation/ManageDocumentation'));

// Scorecard pages
const ScorecardsHomePage       = React.lazy(() => import('@/pages/internal/scorecards/ScorecardsHomePage'));
const ScorecardTemplatesPage   = React.lazy(() => import('@/pages/internal/scorecards/ScorecardTemplatesPage'));
const ScorecardWeekPage        = React.lazy(() => import('@/pages/internal/scorecards/ScorecardWeekPage'));
const ScorecardInstancePage    = React.lazy(() => import('@/pages/internal/scorecards/ScorecardInstancePage'));
const ScorecardActionItemsPage = React.lazy(() => import('@/pages/internal/scorecards/ScorecardActionItemsPage'));

// Tenant Operations
const TenantOperationsPage = React.lazy(() => import('@/pages/internal/TenantOperationsPage'));

// Finance Pages
const ExpenseTrackingPage        = React.lazy(() => import('@/pages/internal/finance/ExpenseTrackingPage'));
const PaymentsAdminPage          = React.lazy(() => import('@/pages/internal/finance/PaymentsAdminPage'));
const FinancialReportsPage       = React.lazy(() => import('@/pages/internal/finance/FinancialReportsPage'));
const BudgetPlanningPage         = React.lazy(() => import('@/pages/internal/finance/BudgetPlanningPage'));
const TaxPolicyManagementPage    = React.lazy(() => import('@/pages/internal/finance/TaxPolicyManagementPage'));
const CreditNotesManagementPage  = React.lazy(() => import('@/pages/internal/finance/CreditNotesManagementPage'));
const QuoteManagementSystem      = React.lazy(() => import('@/components/finance/advanced/QuoteManagementSystem'));
const NotificationConfigPage     = React.lazy(() => import('@/pages/internal/finance/NotificationConfigPage'));
const VendorManagementPage       = React.lazy(() => import('@/pages/internal/finance/VendorManagementPage'));
const BillsManagementPage        = React.lazy(() => import('@/pages/internal/finance/BillsManagementPage'));
const FinanceHomeDashboard       = React.lazy(() => import('@/pages/internal/finance/FinanceHomeDashboard'));
const ItemsCatalogPage           = React.lazy(() => import('@/pages/internal/finance/ItemsCatalogPage'));
const PurchaseOrdersPage         = React.lazy(() => import('@/pages/internal/finance/PurchaseOrdersPage'));
const SalesOrdersPage            = React.lazy(() => import('@/pages/internal/finance/SalesOrdersPage'));
const PaymentsMadePage           = React.lazy(() => import('@/pages/internal/finance/PaymentsMadePage'));
const ManualJournalsPage         = React.lazy(() => import('@/pages/internal/finance/ManualJournalsPage'));
const PaymentsReceivedPage       = React.lazy(() => import('@/pages/internal/finance/PaymentsReceivedPage'));
const RetainerInvoicesPage       = React.lazy(() => import('@/pages/internal/finance/RetainerInvoicesPage'));
const SalesReceiptsPage          = React.lazy(() => import('@/pages/internal/finance/SalesReceiptsPage'));
const VendorCreditsPage          = React.lazy(() => import('@/pages/internal/finance/VendorCreditsPage'));
const BankReconciliationPage     = React.lazy(() => import('@/pages/internal/finance/BankReconciliationPage'));
const SalesReturnsPage           = React.lazy(() => import('@/pages/internal/finance/SalesReturnsPage'));
const PurchaseReceivesPage       = React.lazy(() => import('@/pages/internal/finance/PurchaseReceivesPage'));
const PaymentLinksPage           = React.lazy(() => import('@/pages/internal/finance/PaymentLinksPage'));
const FinanceDocumentsPage       = React.lazy(() => import('@/pages/internal/finance/FinanceDocumentsPage'));
const SubscriptionsManagementPage = React.lazy(() => import('@/pages/internal/finance/SubscriptionsManagementPage'));

// Sales Pages
const SalesInvoicesPage  = React.lazy(() => import('@/pages/internal/sales/SalesInvoicesPage'));
const InventoryPage      = React.lazy(() => import('@/pages/internal/sales/InventoryPage'));
const PipelinePage       = React.lazy(() => import('@/pages/internal/sales/PipelinePage'));
const InvoicesPage       = React.lazy(() => import('@/pages/internal/finance/InvoicesPage'));

// Misc pages
const BlogManagement         = React.lazy(() => import('@/pages/internal/BlogManagement'));
const EnquiryReplyGenerator  = React.lazy(() => import('@/pages/internal/enquiry/EnquiryReplyGenerator'));
const InternalGoalsPage      = React.lazy(() => import('@/pages/internal/InternalGoalsPage'));
const InternalActivityPage   = React.lazy(() => import('@/pages/internal/InternalActivityPage'));
const OfficePage             = React.lazy(() => import('@/pages/internal/office/OfficePage'));
const DocumentsPage          = React.lazy(() => import('@/pages/internal/office/DocumentsPage'));
const SpreadsheetsPage       = React.lazy(() => import('@/pages/internal/office/SpreadsheetsPage'));
const PresentationsPage      = React.lazy(() => import('@/pages/internal/office/PresentationsPage'));
const CompanyConnectPage     = React.lazy(() => import('@/pages/internal/connect/CompanyConnectPage'));
const LMSHQ                  = React.lazy(() => import('@/pages/internal/lms/LMSHQ'));
const InsightDetailPage      = React.lazy(() => import('@/pages/internal/insights/InsightDetailPage'));
const VOOnboardingQueuePage  = React.lazy(() => import('@/pages/internal/virtual-office/VOOnboardingQueuePage'));
const InsightsPage           = React.lazy(() => import('@/pages/internal/InsightsPage'));
const RouteNotImplemented    = React.lazy(() => import('@/pages/internal/RouteNotImplemented'));

// Hub Operations
import HubOperationsDashboardPage from '@/pages/internal/operations/HubOperationsDashboardPage';
import HubOperationsNotFound from '@/pages/internal/operations/HubOperationsNotFound';
import HubOperationsShell from '@/components/internal/hub-operations/HubOperationsShell';
import { HubOpsFeatureGate } from '@/components/internal/hub-operations/HubOpsFeatureGate';
const HubOperationsTodayPage      = React.lazy(() => import('@/pages/internal/operations/HubOperationsTodayPage'));
const HubOperationsHistoryPage    = React.lazy(() => import('@/pages/internal/operations/HubOperationsHistoryPage'));
const HubOperationsAnalyticsPage  = React.lazy(() => import('@/pages/internal/operations/HubOperationsAnalyticsPage'));
const HubOperationsBookingsPage   = React.lazy(() => import('@/pages/internal/operations/HubOperationsBookingsPage'));
const HubOperationsBulkUploadPage = React.lazy(() => import('@/pages/internal/operations/HubOperationsBulkUploadPage'));
const HubOperationsAnomaliesPage  = React.lazy(() => import('@/pages/internal/operations/HubOperationsAnomaliesPage'));
const HubOperationsReceptionPage  = React.lazy(() => import('@/pages/internal/operations/HubOperationsReceptionPage'));
const HubOperationsInsightsPage   = React.lazy(() => import('@/pages/internal/operations/HubOperationsInsightsPage'));
const HubOpsExecutiveBriefPage    = React.lazy(() => import('@/pages/internal/operations/HubOpsExecutiveBriefPage'));
const HubOpsIntelligenceSettingsPage = React.lazy(() => import('@/pages/internal/operations/HubOpsIntelligenceSettingsPage'));
const HubOpsDeliveryPage          = React.lazy(() => import('@/pages/internal/operations/HubOpsDeliveryPage'));
const HubOpsEscalationsPage       = React.lazy(() => import('@/pages/internal/operations/HubOpsEscalationsPage'));
const HubOpsProductSettingsPage   = React.lazy(() => import('@/pages/internal/operations/HubOpsProductSettingsPage'));

const InternalPortal: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Internal Portal | WorkCentral</title>
        <meta name="description" content="WorkCentral team operations portal" />
      </Helmet>
      
      <TenantProvider>
      <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<InternalLayout />}>
          <Route index element={<InternalDashboard />} />
          {/* CRM HQ — sub-routes for full Zoho-parity CRM */}
          <Route 
            path="crm" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'support_team', 'finance_team', 'hr_team', 'legal_team']}>
                <Lazy><CRMDashboardPage /></Lazy>
              </InternalAccessGate>
            } 
          />
          <Route path="crm/contacts" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'support_team']}>
              <Lazy><CRMContactsPage /></Lazy>
            </InternalAccessGate>
          } />
          <Route path="crm/leads" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team']}>
              <Lazy><CRMLeadsPage /></Lazy>
            </InternalAccessGate>
          } />
          <Route path="crm/accounts" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'finance_team']}>
              <AccountsPage />
            </InternalAccessGate>
          } />
          <Route path="crm/deals" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team']}>
              <CRMDealsPage />
            </InternalAccessGate>
          } />
          <Route path="crm/calendar" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'support_team']}>
              <CRMCalendarPage />
            </InternalAccessGate>
          } />
          <Route path="crm/activities" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'support_team']}>
              <CRMActivitiesPage />
            </InternalAccessGate>
          } />
          <Route path="sales" element={<Navigate to="/internal/crm" replace />} />
          <Route 
            path="client-management" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'support_team']}>
                <ClientManagementPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="support" 
            element={
              <InternalAccessGate requiredRoles={['support_team', 'super_admin', 'admin']}>
                <CustomerSupportPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="finance" 
            element={
              <InternalAccessGate requiredRoles={['finance_team']}>
                <FinanceHQ />
              </InternalAccessGate>
            }
          />
          {/* Hub Operations — URL-based routing with HubContextProvider shell */}
          <Route path="hub-operations" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive']}>
              <HubOperationsShell />
            </InternalAccessGate>
          }>
            <Route index element={<HubOperationsDashboardPage />} />
            <Route
              path="today"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOperationsTodayPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="history"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOperationsHistoryPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="analytics"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOperationsAnalyticsPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="anomalies"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOperationsAnomaliesPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="bookings"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'staff', 'admin']}>
                  <HubOperationsBookingsPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="bulk-upload"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOperationsBulkUploadPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="reception"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'executive', 'support_team', 'reception_team']}>
                  <HubOperationsReceptionPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="insights"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOpsFeatureGate featureKey="hub_ops_insights_enabled">
                    <HubOperationsInsightsPage />
                  </HubOpsFeatureGate>
                </InternalAccessGate>
              }
            />
            <Route
              path="executive-brief"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOpsFeatureGate featureKey="hub_ops_exec_brief_enabled">
                    <HubOpsExecutiveBriefPage />
                  </HubOpsFeatureGate>
                </InternalAccessGate>
              }
            />
            <Route
              path="intelligence-settings"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOpsIntelligenceSettingsPage />
                </InternalAccessGate>
              }
            />
            <Route
              path="delivery"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOpsFeatureGate featureKey="hub_ops_delivery_enabled">
                    <HubOpsDeliveryPage />
                  </HubOpsFeatureGate>
                </InternalAccessGate>
              }
            />
            <Route
              path="escalations"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOpsFeatureGate featureKey="hub_ops_escalations_enabled">
                    <HubOpsEscalationsPage />
                  </HubOpsFeatureGate>
                </InternalAccessGate>
              }
            />
            <Route
              path="product"
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'operations_team', 'manager', 'executive']}>
                  <HubOpsProductSettingsPage />
                </InternalAccessGate>
              }
            />
            {/* Hub Operations wildcard fallback — shows diagnostic, never blank */}
            <Route path="*" element={<HubOperationsNotFound />} />
          </Route>
          {/* P0-3: Primary recruitment route - RecruitmentHQ handles all sub-routes */}
          <Route 
            path="recruitment/*" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'hr_team']}>
                <RecruitmentHQ />
              </InternalAccessGate>
            } 
          />
          <Route
            path="placement"
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'recruiter']}>
                <PlacementEnginePage />
              </InternalAccessGate>
            }
          />
          <Route 
            path="legal" 
            element={
              <InternalAccessGate requiredRoles={['legal_team']}>
                <UnifiedLegalOperationsHQModule />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="executive" 
            element={
              <InternalAccessGate requiredRoles={['executive_team']}>
                <ExecutivePage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="projects" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <ProjectsHQ />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="marketing" 
            element={
              <InternalAccessGate requiredRoles={['marketing_team']}>
                <MarketingOperations />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="marketing/campaigns" 
            element={
              <InternalAccessGate requiredRoles={['marketing_team']}>
                <CampaignsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="marketing/email" 
            element={
              <InternalAccessGate requiredRoles={['marketing_team']}>
                <EmailCommsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="marketing/analytics" 
            element={
              <InternalAccessGate requiredRoles={['marketing_team']}>
                <MarketingAnalyticsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="collaboration" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <CollaborationPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="bi" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <BusinessIntelligencePage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="collaboration/admin" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin']}>
                <CollabAdminPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="users" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin']}>
                <InternalUsersPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="teams" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin']}>
                <TeamManagementPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="ai-operations" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <AIOperationsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="workflows" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <WorkflowsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="monitoring" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <SystemMonitoringPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="analytics" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'operations_team', 'executive']}>
                <RevenueAnalyticsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="tenant-operations" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'executive_team', 'operations_team', 'finance_team', 'sales_team']}>
                <TenantOperationsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="workspaces" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <InternalWorkspaceManagement />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/manage" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionLiveDashboard />
              </InternalAccessGate>
            } 
          />
          {/* Removed duplicate - use /internal/reception/manage instead */}
          <Route 
            path="reception/badges" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <BadgeManagementPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/settings" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionSettingsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/checkin" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionCheckInOut />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/queue" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionQueueManagement />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/active" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionActiveVisitorsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/preregistrations" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionPreregistrations />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/history" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionVisitorHistory />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/security" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionSecurityPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/integrations" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionIntegrationsPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/workflows" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'support_team', 'reception_team']}>
                <ReceptionWorkflowAutomation />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="reception/booking-lookup" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'support_team', 'reception_team', 'operations_team']}>
                <ReceptionBookingLookup />
              </InternalAccessGate>
            } 
          />
          <Route
            path="reception/kiosk-setup" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'reception_team']}>
                <React.Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                  <KioskSetupWizard />
                </React.Suspense>
              </InternalAccessGate>
            } 
          />
          <Route 
            path="ai-whatsapp-assistant" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <AIWhatsAppAssistantPage />
              </InternalAccessGate>
            } 
          />
          {/* P0-3: Removed duplicate recruitment/* route - consolidated above at line 120 */}
            {/* Staff onboarding management moved to StaffOnboardingPage in /internal/staff-onboarding */}
            <Route 
              path="staff-onboarding" 
              element={
                <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                  <StaffOnboardingPage />
                </InternalAccessGate>
              } 
            />
          
          {/* VO Onboarding Queue */}
          <Route
            path="virtual-office/onboarding"
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'operations_team']}>
                <VOOnboardingQueuePage />
              </InternalAccessGate>
            }
          />

          {/* Feedback Management Routes */}
          <Route 
            path="feedback-management" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
                <FeedbackManagementPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="feedback-tools" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'support_team']}>
                <FeedbackMarketingToolsPage />
              </InternalAccessGate>
            } 
          />

          {/* Hub Operations Routes — consolidated into nested hub-operations route above */}

          {/* HR Base Route */}
          <Route 
            path="hr" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <HRPage />
              </InternalAccessGate>
            } 
          />
          
          {/* Customer Migration */}
          <Route 
            path="customer-migration" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin']}>
                <CustomerMigrationPage />
              </InternalAccessGate>
            } 
          />

          {/* HR Admin Routes - Leave Policy Builder, Balance Admin, Approvals (Sprint 1 & 1.5) */}
          <Route 
            path="hr/leave-policies" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <LeavePolicyBuilder />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/leave-balances" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <LeaveBalanceAdmin />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/leave-approvals" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <LeaveApprovalInbox />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/employees" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <EmployeeDirectory />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/attendance" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <AttendanceTracker />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/leave" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <LeaveManagement />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/payroll" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'finance_team']}>
                <PayrollManager />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/org-chart" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <VisualOrgChart />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/analytics" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <HRAnalyticsDashboard />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/onboarding" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <OnboardingWorkflow />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/offboarding" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <OffboardingWorkflow />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/performance" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <AdvancedPerformanceReview />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/goals" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <GoalManagement />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/training" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <TrainingDevelopment />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/benefits" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'finance_team']}>
                <BenefitsAdministration />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/cases" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <HRCaseManagement />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/documents" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <DocumentManagement />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/policies" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team']}>
                <PolicyDocumentsViewer />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/approvals" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <ApprovalsHubPage />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/shifts" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <ShiftScheduling />
              </InternalAccessGate>
            } 
          />
          <Route 
            path="hr/competencies" 
            element={
              <InternalAccessGate requiredRoles={['super_admin', 'admin', 'hr_team', 'manager']}>
                <CompetencyMatrix />
              </InternalAccessGate>
            } 
          />
          
          {/* Drilldown Pages */}
          <Route path="insights/:id" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'executive']}>
              <InsightDetailPage />
            </InternalAccessGate>
          } />
          <Route path="sales/pipeline" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team']}>
              <PipelinePage />
            </InternalAccessGate>
          } />
          {/* finance/invoices removed — canonical route is sales/invoices below */}

          {/* Finance Pages (Real CRUD) */}
          <Route path="finance/expenses" element={
            <InternalAccessGate requiredRoles={['finance_team']}>
              <ExpenseTrackingPage />
            </InternalAccessGate>
          } />
          <Route path="finance/payments" element={
            <InternalAccessGate requiredRoles={['finance_team']}>
              <PaymentsAdminPage />
            </InternalAccessGate>
          } />
          <Route path="finance/reports" element={
            <InternalAccessGate requiredRoles={['finance_team']}>
              <FinancialReportsPage />
            </InternalAccessGate>
          } />
          <Route path="finance/budgets" element={
            <InternalAccessGate requiredRoles={['finance_team']}>
              <BudgetPlanningPage />
            </InternalAccessGate>
          } />
          <Route path="finance/tax-policies" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <TaxPolicyManagementPage />
            </InternalAccessGate>
          } />
          <Route path="finance/credit-notes" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <CreditNotesManagementPage />
            </InternalAccessGate>
          } />
          <Route path="finance/quotes" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team', 'sales_team']}>
              <QuoteManagementSystem />
            </InternalAccessGate>
          } />
          <Route path="finance/notifications" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <NotificationConfigPage />
            </InternalAccessGate>
          } />
          <Route path="finance/vendors" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <VendorManagementPage />
            </InternalAccessGate>
          } />
          <Route path="finance/bills" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <BillsManagementPage />
            </InternalAccessGate>
          } />
          <Route path="finance/overview" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <FinanceHomeDashboard />
            </InternalAccessGate>
          } />
          <Route path="finance/items" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <ItemsCatalogPage />
            </InternalAccessGate>
          } />
          <Route path="finance/purchase-orders" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <PurchaseOrdersPage />
            </InternalAccessGate>
          } />
          <Route path="finance/sales-orders" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team', 'sales_team']}>
              <SalesOrdersPage />
            </InternalAccessGate>
          } />
          <Route path="finance/payments-made" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <PaymentsMadePage />
            </InternalAccessGate>
          } />
          <Route path="finance/journals" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <ManualJournalsPage />
            </InternalAccessGate>
          } />
          <Route path="finance/payments-received" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <PaymentsReceivedPage />
            </InternalAccessGate>
          } />
          <Route path="finance/retainers" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <RetainerInvoicesPage />
            </InternalAccessGate>
          } />
          <Route path="finance/sales-receipts" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <SalesReceiptsPage />
            </InternalAccessGate>
          } />
          <Route path="finance/vendor-credits" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <VendorCreditsPage />
            </InternalAccessGate>
          } />
          <Route path="finance/reconciliation" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <BankReconciliationPage />
            </InternalAccessGate>
          } />
          <Route path="finance/sales-returns" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <SalesReturnsPage />
            </InternalAccessGate>
          } />
          <Route path="finance/purchase-receives" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <PurchaseReceivesPage />
            </InternalAccessGate>
          } />
          <Route path="finance/payment-links" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <PaymentLinksPage />
            </InternalAccessGate>
          } />
          <Route path="finance/documents" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <FinanceDocumentsPage />
            </InternalAccessGate>
          } />
          <Route path="finance/subscriptions" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team']}>
              <SubscriptionsManagementPage />
            </InternalAccessGate>
          } />

          {/* Sales Pages (Real CRUD) */}
          <Route path="sales/invoices" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'finance_team', 'sales_team']}>
              <SalesInvoicesPage />
            </InternalAccessGate>
          } />
          <Route path="sales/inventory" element={
            <InternalAccessGate requiredRoles={['sales_team']}>
              <InventoryPage />
            </InternalAccessGate>
          } />

          {/* People & Culture canonical redirect — /internal/people → /internal/hr */}
          <Route path="people" element={<Navigate to="/internal/hr" replace />} />
          <Route path="people/*" element={<Navigate to="/internal/hr" replace />} />

          {/* Weekly Scorecards — Accountability OS */}
          <Route path="scorecards" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'executive', 'operations_team', 'hr_team', 'finance_team', 'sales_team']}>
              <ScorecardsHomePage />
            </InternalAccessGate>
          } />
          <Route path="scorecards/templates" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
              <ScorecardTemplatesPage />
            </InternalAccessGate>
          } />
          <Route path="scorecards/week/:periodId" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'executive', 'operations_team']}>
              <ScorecardWeekPage />
            </InternalAccessGate>
          } />
          <Route path="scorecards/instance/:id" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'executive', 'operations_team', 'hr_team', 'finance_team', 'sales_team']}>
              <ScorecardInstancePage />
            </InternalAccessGate>
          } />
          <Route path="scorecards/action-items" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'executive', 'operations_team', 'hr_team', 'finance_team', 'sales_team']}>
              <ScorecardActionItemsPage />
            </InternalAccessGate>
          } />

          {/* Blog CMS */}
          <Route path="blog" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'operations_team']}>
              <BlogManagement />
            </InternalAccessGate>
          } />

          {/* Enquiry Reply Generator */}
          <Route path="enquiry-reply" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'sales_team', 'operations_team']}>
              <EnquiryReplyGenerator />
            </InternalAccessGate>
          } />
          {/* User Settings Routes — gated for any authenticated internal staff */}
          <Route path="profile" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'finance_team', 'sales_team', 'hr_team', 'marketing_team', 'support_team', 'legal_team', 'executive_team']}>
              <InternalProfilePage />
            </InternalAccessGate>
          } />
          <Route path="settings" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'finance_team', 'sales_team', 'hr_team', 'marketing_team', 'support_team', 'legal_team', 'executive_team']}>
              <InternalSettingsPage />
            </InternalAccessGate>
          } />
          <Route path="subscription" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'finance_team', 'sales_team', 'hr_team', 'marketing_team', 'support_team', 'legal_team', 'executive_team']}>
              <InternalSubscriptionPage />
            </InternalAccessGate>
          } />
          <Route path="notifications" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'finance_team', 'sales_team', 'hr_team', 'marketing_team', 'support_team', 'legal_team', 'executive_team']}>
              <InternalNotificationsPage />
            </InternalAccessGate>
          } />
          <Route path="goals" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'finance_team', 'sales_team', 'hr_team', 'marketing_team', 'support_team', 'legal_team', 'executive_team']}>
              <InternalGoalsPage />
            </InternalAccessGate>
          } />
          <Route path="activity" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff', 'operations_team', 'finance_team', 'sales_team', 'hr_team', 'marketing_team', 'support_team', 'legal_team', 'executive_team']}>
              <InternalActivityPage />
            </InternalAccessGate>
          } />

          {/* LMS Routes — consolidated from App.tsx */}
          <Route path="lms" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'instructor', 'training_admin']}>
              <LMSHQ defaultModule="dashboard" />
            </InternalAccessGate>
          } />
          <Route path="lms/:module" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'instructor', 'training_admin']}>
              <LMSHQ />
            </InternalAccessGate>
          } />

          {/* Office Suite — Workplace parity (Writer, Sheet, Show) */}
          <Route path="office" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <OfficePage />
            </InternalAccessGate>
          } />
          <Route path="office/documents" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <DocumentsPage />
            </InternalAccessGate>
          } />
          <Route path="office/spreadsheets" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <SpreadsheetsPage />
            </InternalAccessGate>
          } />
          <Route path="office/presentations" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <PresentationsPage />
            </InternalAccessGate>
          } />

          {/* Company Connect — Intranet Hub */}
          <Route path="connect" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <CompanyConnectPage />
            </InternalAccessGate>
          } />

          {/* Insights Hub — migrated from /insights */}
          <Route path="insights-hub" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
              <InsightsPage />
            </InternalAccessGate>
          } />

          {/* Phase 4: AI Intelligence Engine */}
          <Route path="phase4-ai-intelligence" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
              <Phase4AIIntelligence />
            </InternalAccessGate>
          } />

          {/* Kiosk Monitoring Dashboard */}
          <Route path="kiosk-monitoring" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'operations_team']}>
              <KioskMonitoringPage />
            </InternalAccessGate>
          } />

          {/* Documentation System Routes */}
          <Route path="documentation" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <DocumentationHub />
            </InternalAccessGate>
          } />
          <Route path="documentation/view/:id" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager', 'member', 'staff']}>
              <DocumentationViewer />
            </InternalAccessGate>
          } />
          <Route path="documentation/create" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
              <CreateDocumentation />
            </InternalAccessGate>
          } />
          <Route path="documentation/manage" element={
            <InternalAccessGate requiredRoles={['super_admin', 'admin', 'manager']}>
              <ManageDocumentation />
            </InternalAccessGate>
          } />

          {/* Wildcard fallback — NON-HIDING: shows diagnostic, never redirects */}
          <Route path="*" element={<RouteNotImplemented />} />
        </Route>
      </Routes>
      </Suspense>
      </TenantProvider>
    </>
  );
};

export default InternalPortal;