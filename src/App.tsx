import React, { useEffect, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Toaster } from '@/components/ui/sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '@/components/theme-provider';
import { AccessibilityProvider } from '@/components/ui/enhanced/AccessibilityProvider';
import { UnifiedNotificationProvider } from '@/context/UnifiedNotificationContext';
import ErrorBoundary from '@/components/ErrorBoundary';
import PublicEngagementLauncher from '@/components/engagement/PublicEngagementLauncher';

// Layouts
import Layout from '@/components/layout/Layout';
import InternalLayout from '@/components/layout/InternalLayout';
import AppLayout from '@/components/layout/AppLayout';
import { useWorkspace } from '@/hooks/useWorkspace';

// Marketing Routes
import { marketingRouteElements } from '@/routes/MarketingRoutes';

// Portal Routes
import { superAdminRoutes, internalRoutes, appUserRoutes } from '@/routes/protected-routes';

// Assessment Tools Routes (moved to AppPortal)

// LMS Routes
import { publicLMSRoutes, studentRoutes } from '@/routes/lms-routes';
import InstructorPortal from '@/pages/instructor';

// Cross-cutting pages
import AccessDebugger from '@/components/debug/AccessDebugger';
import RoleAssignmentHelper from '@/components/debug/RoleAssignmentHelper';
import { CheckInDebugPage } from '@/pages/debug/CheckInDebugPage';
import BusinessIntelligenceHQ from '@/modules/internal/bi/components/BusinessIntelligenceHQ';
import ComplianceHome from '@/pages/compliance/ComplianceHome';
import PeopleHome from '@/pages/people/PeopleHome';

// LMS HQ
import LMSHQ from '@/pages/internal/lms/LMSHQ';
import MarketingPage from '@/modules/internal/marketing/pages/MarketingPage';
import ProjectsPage from '@/modules/internal/projects/pages/ProjectsPage';
import { UnifiedCustomerManager } from '@/modules/sales';
import CustomerMigrationPage from '@/pages/internal/CustomerMigrationPage';

// Auth components
import { EnhancedAuthGuard } from '@/components/auth/EnhancedAuthGuard';
import EnhancedAuth from '@/pages/auth/EnhancedAuth';
import RoleBasedPortalRouter from '@/components/routing/RoleBasedPortalRouter';

// Client Portal Components
import ClientPortalAuth from '@/pages/client-portal/ClientPortalAuth';
import ClientPortalDashboard from '@/pages/client-portal/ClientPortalDashboard';

// Finance Portal Components
import FinancePortalRequest from '@/pages/finance-portal/FinancePortalRequest';
import FinancePortalAccess from '@/pages/finance-portal/FinancePortalAccess';
import FinancePortalDashboard from '@/pages/finance-portal/FinancePortalDashboard';
import FinancePortalInvoices from '@/pages/finance-portal/FinancePortalInvoices';
import FinancePortalInvoiceDetail from '@/pages/finance-portal/FinancePortalInvoiceDetail';

// Visitor Management
import VisitorKiosk from '@/pages/public/VisitorKiosk';
import { KioskSafetyGate } from '@/components/kiosk/KioskSafetyGate';
import EnhancedVisitorManagement from '@/pages/EnhancedVisitorManagement';
import VisitorFeedbackPage from '@/pages/public/VisitorFeedbackPage';
const MemberArrivalKiosk = React.lazy(() => import('@/pages/public/MemberArrivalKiosk'));
const StaffKiosk = React.lazy(() => import('@/pages/public/StaffKiosk'));
const KioskHome = React.lazy(() => import('@/pages/public/KioskHome'));
const KioskNotFound = React.lazy(() => import('@/pages/public/KioskNotFound'));
const KioskSuccess = React.lazy(() => import('@/pages/public/KioskSuccess'));
const VisitorInvitePage = React.lazy(() => import('@/pages/public/VisitorInvitePage'));
const VisitorBadgePage = React.lazy(() => import('@/pages/public/VisitorBadgePage'));

// Documentation System
import DocumentationHub from '@/pages/internal/documentation/DocumentationHub';
import DocumentationViewer from '@/pages/internal/documentation/DocumentationViewer';
import CreateDocumentation from '@/pages/internal/documentation/CreateDocumentation';
import ManageDocumentation from '@/pages/internal/documentation/ManageDocumentation';
import VisitorCheckout from '@/pages/public/VisitorCheckout';
import KioskMonitoringPage from '@/pages/internal/KioskMonitoringPage';

// Booking Page (standalone without footer)
const UnifiedBookingPage = React.lazy(() => import('@/pages/website/UnifiedBookingPage'));
// Public Invoice Lookup (QR code target)
const InvoiceLookupPage = React.lazy(() => import('@/pages/invoice/InvoiceLookupPage'));
const ResourceBookingRedirect = React.lazy(() => import('@/pages/website/ResourceBookingRedirect'));
const OfficeLeaseFlowPage = React.lazy(() => import('@/pages/offices/OfficeLeaseFlowPage'));
// Removed deprecated VisitorManagementPage - using /internal/reception instead
import { UnifiedPlatformPage } from '@/pages/unified-platform/UnifiedPlatformPage';
import { trackEvent } from '@/lib/analytics';
// Office Suite routes moved to InternalPortal.tsx

// Signature Solution Components
import SignatureDashboard from '@/pages/signature/SignatureDashboard';
import ClientOnboarding from '@/pages/signature/ClientOnboarding';
import PublicSigningPage from '@/pages/signature/PublicSigningPage';

// Test Components
import ChatSecurityTest from '@/components/test/ChatSecurityTest';
import TestMigrationPage from '@/pages/test-migration';

// Client Components
import ClientDashboard from '@/pages/client/ClientDashboard';

// Recruitment Components
import { RecruitmentAuth } from '@/pages/RecruitmentAuth';
import CandidatePortal from '@/pages/candidate/CandidatePortal';
import CandidatePortalLayout from '@/layouts/CandidatePortalLayout';
import RecruitmentLayout from '@/layouts/RecruitmentLayout';
import InternalRecruitmentDashboard from '@/pages/internal/recruitment/InternalRecruitmentDashboard';
import ConversationalRecruitmentPage from '@/pages/recruitment/ConversationalRecruitmentPage';
import AIWhatsAppAssistantPage from '@/pages/internal/AIWhatsAppAssistantPage';
import WorkflowAutomationPage from '@/pages/internal/WorkflowAutomationPage';
import { StaffOnboardingPage } from '@/components/auth/StaffOnboardingPage';
import MultiPositionRecruitmentPage from '@/pages/MultiPositionRecruitmentPage';
import InsightsPage from '@/pages/internal/InsightsPage';
import Phase4AIIntelligence from '@/pages/internal/phase4-ai-intelligence';
import FeedbackManagementPage from '@/pages/internal/FeedbackManagementPage';
import ServiceFeedbackPage from '@/pages/feedback/ServiceFeedbackPage';
import { PWAInstallPrompt } from '@/components/mobile/PWAInstallPrompt';
import InstallApp from '@/pages/mobile/InstallApp';
import BizavestCallbackPage from '@/pages/auth/BizavestCallbackPage';

function LogAndRedirect({ to }: { to: string }) {
  const location = useLocation();
  const { activeWorkspace } = useWorkspace();
  useEffect(() => {
    trackEvent('nav_error', { type: 'legacy_redirect', from: location.pathname, to }, { workspaceId: activeWorkspace?.id });
  }, [location.pathname, to, activeWorkspace?.id]);
  return <Navigate to={to} replace />;
}

function AppContent() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="workcentral-theme">
      <AccessibilityProvider>
        <UnifiedNotificationProvider>
          <ErrorBoundary>
            
              <div className="min-h-screen bg-background">
                <Helmet>
                  <title>Member Portal - Powered by Bizavest</title>
                  <meta name="description" content="Your complete member portal for workspace and business solutions" />
                </Helmet>
                
                  <Routes>
                  {/* Authentication Routes */}
                  <Route path="/auth/*" element={<EnhancedAuth />} />
                  <Route path="/auth" element={<EnhancedAuth />} />
                  {/* Bizavest SSO Callback */}
                  <Route path="/auth/bizavest-callback" element={
                    <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                      <BizavestCallbackPage />
                    </Suspense>
                  } />
                  {/* Staff Onboarding - Must be accessible without authentication */}
                  <Route path="/auth/staff-onboarding" element={<StaffOnboardingPage />} />
                  
                  {/* Portal Routes - Full portal implementations */}
                  {superAdminRoutes.map((route, index) => (
                    <Route key={`super-admin-${index}`} path={route.path} element={route.element} />
                  ))}
                  {/* Admin routes now merged into AppPortal */}
                  {internalRoutes.map((route, index) => (
                    <Route key={`internal-${index}`} path={route.path} element={route.element} />
                  ))}
                  {appUserRoutes.map((route, index) => (
                    <Route key={`app-${index}`} path={route.path} element={route.element} />
                  ))}
                  {/* Backward-compat redirect: /admin/* → /app/admin/* (G6 governance) */}
                  <Route path="/admin/*" element={<Navigate to="/app/admin" replace />} />

                  {/* Assessment Tools Routes moved to AppPortal */}

                  {/* LMS Student Routes */}
                  {studentRoutes.map((route, index) => (
                    <Route key={`student-${index}`} path={route.path} element={route.element}>
                      {route.children?.map((childRoute, childIndex) => (
                        <Route 
                          key={`student-child-${childIndex}`} 
                          path={childRoute.path}
                          index={childRoute.index}
                          element={childRoute.element} 
                        />
                      ))}
                    </Route>
                  ))}

                  {/* Instructor Portal Routes */}
                  <Route path="/instructor/*" element={<InstructorPortal />} />

                  {/* Public LMS Routes */}
                  {publicLMSRoutes.map((route, index) => (
                    <Route key={`lms-public-${index}`} path={route.path} element={route.element} />
                  ))}

                  {/* /internal/lms/* routes now handled by InternalPortal */}
                  
                  {/* HQ Alias Routes with unified layout */}
                  <Route path="/hq/lms/*" element={
                    <EnhancedAuthGuard requiredRole="instructor">
                      <AppLayout />
                    </EnhancedAuthGuard>
                  }>
                    <Route index element={<LMSHQ defaultModule="dashboard" />} />
                  </Route>

                  {/* HQ: Marketing & Projects */}
                  <Route
                    path="/hq/marketing"
                    element={
                      <EnhancedAuthGuard>
                        <AppLayout>
                          <MarketingPage />
                        </AppLayout>
                      </EnhancedAuthGuard>
                    }
                  />
                  <Route
                    path="/hq/projects"
                    element={
                      <EnhancedAuthGuard>
                        <AppLayout>
                          <ProjectsPage />
                        </AppLayout>
                      </EnhancedAuthGuard>
                    }
                  />

                   {/* Redirect /insights to internal portal */}
                   <Route path="/insights" element={<Navigate to="/internal/insights-hub" replace />} />
                   <Route path="/compliance" element={<InternalLayout><ComplianceHome /></InternalLayout>} />
                   {/* Legacy /people redirect to /internal/hr */}
                   <Route path="/people" element={<LogAndRedirect to="/internal/hr" />} />
                   
                    {/* CRM Import - Internal route */}
                      <Route path="/crm/import" element={
                        <EnhancedAuthGuard>
                          <InternalLayout>
                            <UnifiedCustomerManager />
                          </InternalLayout>
                        </EnhancedAuthGuard>
                      } />

                   {/* Legacy /internal/* redirects removed — all handled by InternalPortal */}
                   
                    {/* Legacy routes redirect to unified reception dashboard */}
                    <Route path="/internal/reception/visitors" element={<LogAndRedirect to="/internal/reception/manage" />} />

                   {/* Standalone Kiosk Routes - No Layout Wrapper, No Auth Required */}
                   {/* SECURITY: All kiosk routes wrapped with KioskSafetyGate to prevent role leakage */}
                   <Route path="/kiosk" element={
                     <KioskSafetyGate>
                       <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                         <KioskHome />
                       </Suspense>
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/visitor" element={
                     <KioskSafetyGate>
                       <VisitorKiosk />
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/checkout" element={
                     <KioskSafetyGate>
                       <VisitorCheckout />
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/members" element={
                     <KioskSafetyGate>
                       <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                         <MemberArrivalKiosk />
                       </Suspense>
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/staff" element={
                     <KioskSafetyGate>
                       <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                         <StaffKiosk />
                       </Suspense>
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/success" element={
                     <KioskSafetyGate>
                       <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                         <KioskSuccess />
                       </Suspense>
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/badge" element={
                     <KioskSafetyGate>
                       <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                         <VisitorBadgePage />
                       </Suspense>
                     </KioskSafetyGate>
                   } />
                   <Route path="/kiosk/*" element={
                      <KioskSafetyGate>
                        <Suspense fallback={<div className="flex items-center justify-center min-h-screen">Loading...</div>}>
                          <KioskNotFound />
                        </Suspense>
                      </KioskSafetyGate>
                    } />
                    
                   {/* Visitor Invite (public, token-based) */}
                   <Route path="/invite/:token" element={
                     <React.Suspense fallback={<div />}>
                       <VisitorInvitePage />
                     </React.Suspense>
                   } />
                  {/* Visitor Management - Redirects to /internal/reception/manage */}
                  <Route path="/visitor-management" element={<LogAndRedirect to="/internal/reception/manage" />} />
                  
                  {/* Enhanced Visitor Management Page */}
                  <Route path="/enhanced-visitor-management" element={
                    <EnhancedAuthGuard>
                      <AppLayout>
                        <EnhancedVisitorManagement />
                      </AppLayout>
                    </EnhancedAuthGuard>
                  } />
                  
                  {/* Access Debugger - Temporary for troubleshooting */}
                  <Route path="/debug/access" element={
                    <EnhancedAuthGuard>
                      <AppLayout>
                        <AccessDebugger />
                      </AppLayout>
                    </EnhancedAuthGuard>
                  } />
                  
                  {/* Role Assignment Helper - Temporary for troubleshooting */}
                  <Route path="/debug/roles" element={
                    <EnhancedAuthGuard>
                      <AppLayout>
                        <RoleAssignmentHelper />
                      </AppLayout>
                    </EnhancedAuthGuard>
                  } />
                  
                  {/* Check-in Debug - Diagnose visitor check-in issues */}
                  <Route path="/debug/checkin" element={<CheckInDebugPage />} />
                  
                  {/* Unified Platform */}
                  <Route path="/unified-platform" element={
                    <EnhancedAuthGuard>
                      <AppLayout>
                        <UnifiedPlatformPage />
                      </AppLayout>
                    </EnhancedAuthGuard>
                  } />
                  
                  {/* Office Suite Routes — moved to InternalPortal.tsx */}
                  {/* Legacy Office Suite Redirect */}
                  <Route path="/office" element={<LogAndRedirect to="/internal/office" />} />
                  <Route path="/office/*" element={<LogAndRedirect to="/internal/office" />} />
                  
                   {/* Test Routes */}
                  <Route path="/test/chat-security" element={
                    <EnhancedAuthGuard>
                      <AppLayout>
                        <ChatSecurityTest />
                      </AppLayout>
                    </EnhancedAuthGuard>
                  } />
                  <Route path="/test/migration" element={
                    <EnhancedAuthGuard>
                      <AppLayout>
                        <TestMigrationPage />
                      </AppLayout>
                    </EnhancedAuthGuard>
                  } />

                   {/* Signature Solution Routes */}
                  <Route path="/signature" element={
                    <EnhancedAuthGuard>
                      <SignatureDashboard />
                    </EnhancedAuthGuard>
                  } />
                  <Route path="/signature-dashboard" element={
                    <EnhancedAuthGuard>
                      <SignatureDashboard />
                    </EnhancedAuthGuard>
                  } />
                  <Route path="/signature-onboard" element={
                    <EnhancedAuthGuard>
                      <ClientOnboarding />
                    </EnhancedAuthGuard>
                  } />
                  <Route path="/sign/:documentId" element={<PublicSigningPage />} />
                  
                   {/* Client Portal Routes - Public Access */}
                   <Route path="/client-portal" element={<ClientPortalAuth />} />
                   <Route path="/client-portal/dashboard" element={<ClientPortalDashboard />} />

                   {/* Finance Portal Routes - Public Access (token-based auth) */}
                   <Route path="/finance-portal" element={<FinancePortalRequest />} />
                   <Route path="/finance-portal/access" element={<FinancePortalAccess />} />
                   <Route path="/finance-portal/dashboard" element={<FinancePortalDashboard />} />
                   <Route path="/finance-portal/invoices" element={<FinancePortalInvoices />} />
                   <Route path="/finance-portal/invoices/:id" element={<FinancePortalInvoiceDetail />} />

                   <Route path="/client/dashboard" element={<ClientDashboard />} />

                  {/* Recruitment Authentication Routes */}
                  <Route path="/recruitment/auth" element={<RecruitmentAuth />} />
                  
                  {/* Candidate Portal Routes */}
                  <Route path="/candidate" element={<CandidatePortalLayout />}>
                    <Route index element={<CandidatePortal />} />
                  </Route>
                  
                   {/* Internal Recruitment — governed by InternalPortal.tsx */}

                  
                  {/* Multi-Position Recruitment Page - Public */}
                  <Route path="/multi-position-recruitment" element={<MultiPositionRecruitmentPage />} />
                  
                  {/* AI Conversational Recruitment Survey - Public */}
                  <Route path="/recruitment/chat" element={<ConversationalRecruitmentPage />} />

                  {/* Public Feedback Route - No footer for better usability */}
                  <Route path="/feedback" element={<ServiceFeedbackPage />} />
                  
                  {/* Visitor Feedback Route - Dedicated visitor experience feedback */}
                  <Route path="/visitor-feedback" element={<VisitorFeedbackPage />} />

                  {/* Mobile Install Route */}
                  <Route path="/install" element={<InstallApp />} />

                  {/* Public Invoice Lookup - QR code target */}
                  <Route path="/invoice/:invoiceNumber" element={
                    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading invoice...</div>}>
                      <InvoiceLookupPage />
                    </Suspense>
                  } />

                  {/* Booking Routes - Standalone without footer for better UX */}
                  <Route path="/book" element={
                    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
                      <UnifiedBookingPage />
                    </Suspense>
                  } />
                  
                  {/* Deep link for shareable resource booking URLs */}
                  <Route path="/book/:locationSlug/:resourceSlug" element={
                    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading booking...</div>}>
                      <ResourceBookingRedirect />
                    </Suspense>
                  } />
                  
                  {/* Office Lease Flow - Dedicated private office checkout */}
                  <Route path="/offices/:locationSlug/:suiteSlug/lease" element={
                    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
                      <OfficeLeaseFlowPage />
                    </Suspense>
                  } />
                  <Route path="/offices/lease" element={
                    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
                      <OfficeLeaseFlowPage />
                    </Suspense>
                  } />

                  {/* Public Marketing Routes - Use Layout with Outlet for nested routes */}
                  <Route element={
                    <RoleBasedPortalRouter>
                      <Layout />
                    </RoleBasedPortalRouter>
                  }>
                    {marketingRouteElements()}
                  </Route>

                  {/* Catch all - redirect to home */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>

                <Toaster />
                <PWAInstallPrompt />
                <PublicEngagementLauncher position="bottom-right" />
              </div>
            
          </ErrorBoundary>
        </UnifiedNotificationProvider>
      </AccessibilityProvider>
    </ThemeProvider>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
