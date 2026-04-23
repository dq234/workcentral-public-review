import React from 'react';
const MyApplicationsPage = React.lazy(() => import('@/pages/app/MyApplicationsPage'));
import { Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import AppSidebarLayout from '@/layouts/AppSidebarLayout';
import MemberDashboard from '@/modules/dashboard/app/pages/MemberDashboard';
import { WorkspaceSettings } from '@/pages/workspaces/WorkspaceSettings';
import ToolsLayout from '@/pages/app/tools/ToolsLayout';
import CRMToolPage from '@/pages/app/tools/CRMToolPage';
import ProjectManagementTool from '@/pages/app/tools/project-management/ProjectManagementTool';
import MarketingTool from '@/pages/app/tools/MarketingTool';
import AnalyticsTool from '@/pages/app/tools/analytics/AnalyticsTool';
import HRManagementTool from '@/pages/app/tools/HRManagementTool';
import AccountingTool from '@/pages/app/tools/AccountingTool';
import SalesForceTool from '@/pages/app/tools/SalesForceTool';
import EmailTool from '@/pages/app/tools/EmailTool';
import WebsiteTool from '@/pages/app/tools/WebsiteTool';
import AttendanceTool from '@/pages/app/tools/AttendanceTool';
import BusinessOperationsPage from '@/pages/app/tools/BusinessOperationsPage';
import ProjectsPage from '@/pages/app/ProjectsPage';
import SubscriptionPage from '@/pages/app/SubscriptionPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';
import ComprehensiveAnalyticsPage from '@/pages/app/analytics/ComprehensiveAnalyticsPage';
import WorkspacePage from '@/pages/app/WorkspacePage';
import SupportToolPage from '@/pages/app/tools/SupportToolPage';
import BulkOperationsPage from '@/pages/app/BulkOperationsPage';
import ThirdPartyIntegrationsPage from '@/pages/app/integrations/ThirdPartyIntegrationsPage';
import { AnalyticsRoutes } from '@/routes/components/app/AnalyticsRoutes';
import { TemplateRoutes } from '@/routes/components/app/TemplateRoutes';
import { FeedbackRoutes } from '@/routes/components/app/FeedbackRoutes';
import CommunityPage from '@/pages/app/CommunityPage';
import AppProfilePage from '@/pages/app/ProfilePage';
import SimpleWorkspacePage from '@/pages/app/SimpleWorkspacePage';

import VirtualOfficePage from '@/pages/app/VirtualOfficePage';
import VOBillingPage from '@/pages/app/VOBillingPage';
import UnifiedBillingPage from '@/pages/app/UnifiedBillingPage';
import PersonalWorkspaceSettings from '@/pages/app/PersonalWorkspaceSettings';
import BookingsPage from '@/pages/app/BookingsPage';
import BookingDetailPage from '@/pages/app/BookingDetailPage';
import MyServicesHubPage from '@/pages/app/MyServicesHubPage';

// Subscription Gate for tool entitlement enforcement
import { SubscriptionGate } from '@/components/app/SubscriptionGate';

// Office Booking Pages
import OfficeCatalogPage from '@/pages/app/office/OfficeCatalogPage';
import PrivateOfficePortalPage from '@/pages/app/office/PrivateOfficePortalPage';
import BookOfficeSuitePage from '@/pages/app/BookOfficeSuitePage';
import BookCoworkingSpacePage from '@/pages/app/BookCoworkingSpacePage';

// Assessment Tools Pages
import BusinessFormationAssessmentPage from '@/pages/tools/BusinessFormationAssessmentPage';
import RecruitmentAssessmentPage from '@/pages/tools/RecruitmentAssessmentPage';
import TrainingNeedsAnalysisPage from '@/pages/tools/TrainingNeedsAnalysisPage';
import BusinessAnalyticsAssessmentPage from '@/pages/tools/BusinessAnalyticsAssessmentPage';

// LMS Student Pages
import StudentDashboard from '@/pages/app/learn/StudentDashboard';
import CoursePlayer from '@/pages/app/learn/CoursePlayer';
import AssessmentPage from '@/pages/app/learn/AssessmentPage';
import OperationsAssessmentPage from '@/pages/tools/OperationsAssessmentPage';
import SocialMediaAuditPage from '@/pages/tools/SocialMediaAuditPage';
import CoworkingMemberDashboard from '@/pages/app/CoworkingMemberDashboard';
import { 
  CoworkingMobileHome, 
  CoworkingCheckInPage, 
  CoworkingCommunityGate, 
  CoworkingNotificationsPage 
} from '@/pages/app/coworking';

// Credits, Maintenance, and CAC Pages
import CreditsPage from '@/pages/app/CreditsPage';
import MaintenancePage from '@/pages/app/MaintenancePage';
import { CACRegistrationList } from '@/components/business/CACRegistrationList';

// Admin page imports (merged from AdminPortal)
import RequireRole from '@/components/auth/RequireRole';
import { TenantProvider } from '@/contexts/TenantContext';
import { AdminErrorBoundary } from '@/components/admin/AdminErrorBoundary';
import AdminDashboard from '@/modules/dashboard/admin/pages/AdminDashboard';
import BookingManagement from '@/pages/admin/BookingManagement';
import UserManagement from '@/components/admin/UserManagement';
import ServiceManagement from '@/components/admin/ServiceManagement';
import EnhancedBillingManagement from '@/components/admin/EnhancedBillingManagement';
import SystemConfiguration from '@/components/admin/SystemConfiguration';
import AdminAnalytics from '@/components/admin/AdminAnalytics';
import AdminProfilePage from '@/pages/admin/AdminProfilePage';
import AdminWorkspaceManagementPage from '@/pages/admin/WorkspaceManagementPage';
import VOBillingDashboard from '@/pages/admin/VOBillingDashboard';
import LearnAdminDashboard from '@/pages/admin/learn/LearnAdminDashboard';
import OrganizationsPage from '@/pages/admin/learn/OrganizationsPage';
import OrgDetailPage from '@/pages/admin/learn/OrgDetailPage';
import CoworkingBillingDashboard from '@/pages/admin/CoworkingBillingDashboard';
import CoworkingInventoryDashboard from '@/pages/admin/CoworkingInventoryDashboard';
import OfficeLeasesAdminPage from '@/pages/admin/OfficeLeasesAdminPage';

const AppPortal: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>App Portal | WorkCentral</title>
        <meta name="description" content="Customer workspace and service management portal" />
      </Helmet>
      
      <AppSidebarLayout>
        <Routes>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<MemberDashboard />} />
          <Route path="my-services" element={<MyServicesHubPage />} />
          {/* Organization settings - accessible but not primary navigation */}
          <Route path="workspace" element={<PersonalWorkspaceSettings />} />
          <Route path="workspace/settings" element={<PersonalWorkspaceSettings />} />
          <Route path="virtual-office" element={<VOBillingPage />} />
          <Route path="community" element={<CommunityPage />} />
          <Route path="billing" element={<UnifiedBillingPage />} />
          <Route path="billing/general" element={<Navigate to="/app/subscription" replace />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="subscription" element={<SubscriptionPage />} />
          
          {/* Tools Routes — gated by SubscriptionGate entitlements */}
          <Route path="tools" element={<ToolsLayout />}>
            <Route index element={<div className="p-6 text-center text-muted-foreground">Select a tool from the sidebar to get started</div>} />
            <Route path="crm" element={<SubscriptionGate toolId="crm"><CRMToolPage /></SubscriptionGate>} />
            <Route path="project-management/*" element={<SubscriptionGate toolId="projects"><ProjectManagementTool /></SubscriptionGate>} />
            <Route path="marketing" element={<SubscriptionGate toolId="marketing"><MarketingTool /></SubscriptionGate>} />
            <Route path="analytics" element={<SubscriptionGate toolId="analytics"><AnalyticsTool /></SubscriptionGate>} />
            <Route path="hr" element={<SubscriptionGate toolId="hr"><HRManagementTool /></SubscriptionGate>} />
            <Route path="accounting" element={<SubscriptionGate toolId="accounting"><AccountingTool /></SubscriptionGate>} />
            <Route path="salesforce" element={<SalesForceTool />} />
            <Route path="email" element={<SubscriptionGate toolId="email"><EmailTool /></SubscriptionGate>} />
            <Route path="website" element={<WebsiteTool />} />
            <Route path="attendance" element={<AttendanceTool />} />
            <Route path="business-operations" element={<BusinessOperationsPage />} />
            
            {/* Candidate Portal */}
            <Route path="my-applications" element={<React.Suspense fallback={<div />}><MyApplicationsPage /></React.Suspense>} />
            {/* Assessment Tools — no gate (free tools for lead gen) */}
            <Route path="assessments/business-formation" element={<BusinessFormationAssessmentPage />} />
            <Route path="assessments/recruitment" element={<RecruitmentAssessmentPage />} />
            <Route path="assessments/training" element={<TrainingNeedsAnalysisPage />} />
            <Route path="assessments/analytics" element={<BusinessAnalyticsAssessmentPage />} />
            <Route path="assessments/operations" element={<OperationsAssessmentPage />} />
            <Route path="assessments/social-media" element={<SocialMediaAuditPage />} />
          </Route>
          
          {/* Individual workspace components for deep linking */}
          <Route path="projects" element={<SubscriptionGate toolId="projects"><ProjectsPage /></SubscriptionGate>} />
          <Route path="analytics" element={<SubscriptionGate toolId="analytics"><ComprehensiveAnalyticsPage /></SubscriptionGate>} />
          {AnalyticsRoutes}
          {TemplateRoutes}
          {FeedbackRoutes}
          <Route path="bulk-operations" element={<BulkOperationsPage />} />
          <Route path="integrations" element={<ThirdPartyIntegrationsPage />} />
          <Route path="profile" element={<AppProfilePage />} />
          <Route path="support" element={<SupportToolPage />} />
          <Route path="member-community" element={<Navigate to="/app/community" replace />} />
          
          {/* Coworking Routes */}
          <Route path="coworking" element={<CoworkingMobileHome />} />
          <Route path="coworking/check-in" element={<CoworkingCheckInPage />} />
          <Route path="coworking/community" element={<CoworkingCommunityGate />} />
          <Route path="coworking/notifications" element={<CoworkingNotificationsPage />} />
          <Route path="coworking/dashboard" element={<CoworkingMemberDashboard />} />
          
          {/* Credits, Maintenance & CAC Routes */}
          <Route path="credits" element={<CreditsPage />} />
          <Route path="maintenance" element={<MaintenancePage />} />
          <Route path="cac-tracker" element={<CACRegistrationList />} />
          
          {/* LMS Student Routes */}
          <Route path="learn" element={<StudentDashboard />} />
          <Route path="learn/course/:courseId" element={<CoursePlayer />} />
          <Route path="learn/assessment/:assessmentId" element={<AssessmentPage />} />
          
          {/* Office Booking Routes - Consolidated */}
          <Route path="office" element={<PrivateOfficePortalPage />} />
          <Route path="office-suites" element={<OfficeCatalogPage />} />
          <Route path="office-suites/:type" element={<OfficeCatalogPage />} />
          <Route path="book" element={<Navigate to="/book" replace />} />
          <Route path="book-office-suite/:id" element={<Navigate to="/book?service=office-suite" replace />} />
          <Route path="book-coworking/:id" element={<Navigate to="/services/coworking" replace />} />
          <Route path="workspace-booking" element={<Navigate to="/book" replace />} />
          
          {/* Customer Bookings — no entitlement gate, auth-only */}
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="bookings/:id" element={<BookingDetailPage />} />
          
          {/* ─── Admin Routes (merged from AdminPortal) ─── */}
          <Route path="admin/*" element={
            <RequireRole role="admin">
              <TenantProvider>
                <AdminErrorBoundary>
                  <Routes>
                    <Route index element={<Navigate to="dashboard" replace />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="users" element={<UserManagement />} />
                    <Route path="services" element={<ServiceManagement />} />
                    <Route path="billing" element={<EnhancedBillingManagement />} />
                    <Route path="billing/virtual-office" element={<VOBillingDashboard />} />
                    <Route path="billing/coworking" element={<CoworkingBillingDashboard />} />
                    <Route path="settings" element={<SystemConfiguration />} />
                    <Route path="analytics" element={<AdminAnalytics />} />
                    <Route path="workspaces" element={<AdminWorkspaceManagementPage />} />
                    <Route path="bookings" element={<BookingManagement />} />
                    <Route path="office-leases" element={<OfficeLeasesAdminPage />} />
                    <Route path="coworking-inventory" element={<CoworkingInventoryDashboard />} />
                    <Route path="profile" element={<AdminProfilePage />} />
                    <Route path="learn" element={<LearnAdminDashboard />} />
                    <Route path="learn/orgs" element={<OrganizationsPage />} />
                    <Route path="learn/orgs/:id" element={<OrgDetailPage />} />
                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                  </Routes>
                </AdminErrorBoundary>
              </TenantProvider>
            </RequireRole>
          } />
          
          <Route path="*" element={<Navigate to="dashboard" replace />} />
        </Routes>
      </AppSidebarLayout>
    </>
  );
};

export default AppPortal;
