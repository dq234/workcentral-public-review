import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { SuperAdminSidebar } from '@/components/sidebar/SuperAdminSidebar';
import PortalNavigator from '@/components/navigation/PortalNavigator';
import UserProfileDropdown from '@/components/navigation/UserProfileDropdown';
import SuperAdminDashboard from '@/modules/dashboard/super-admin/pages/SuperAdminDashboard';
import { SuperAdminBottomNav } from '@/components/navigation/SuperAdminBottomNav';

// Import all super admin pages
import PlatformAnalytics from '@/pages/super-admin/PlatformAnalytics';
import SuperAdminUserManagement from '@/pages/super-admin/SuperAdminUserManagement';
import AutomatedAlertSystem from '@/pages/super-admin/AutomatedAlertSystem';
import DataExportReportingCenter from '@/pages/super-admin/DataExportReportingCenter';
import RealtimeSynchronizationPage from '@/pages/super-admin/RealtimeSynchronizationPage';
import PerformanceOptimizationPage from '@/pages/super-admin/PerformanceOptimizationPage';
import AdvancedAPIIntegrationsPage from '@/pages/super-admin/AdvancedAPIIntegrationsPage';
import IntelligentResourceManager from '@/pages/super-admin/IntelligentResourceManager';
import SuperAdminSettings from '@/pages/super-admin/SuperAdminSettings';
import SuperAdminProfile from '@/pages/super-admin/SuperAdminProfile';
import EnhancedSecurityManagement from '@/pages/admin/EnhancedSecurityManagement';
import EnhancedUserManagement from '@/components/admin/users/EnhancedUserManagement';
import EnhancedAnalyticsCenter from '@/components/admin/analytics/EnhancedAnalyticsCenter';
import MultiTenantManager from '@/components/enterprise/MultiTenantManager';
import WhiteLabelManager from '@/components/enterprise/WhiteLabelManager';
import SelfHealingInfrastructure from '@/components/ai/SelfHealingInfrastructure';
import MobileCriticalAlerts from '@/components/mobile/security/MobileCriticalAlerts';
import SecurityAuditCenter from '@/modules/dashboard/super-admin/components/security/SecurityAuditCenter';
import AdvancedFinancialDashboard from '@/modules/dashboard/super-admin/components/financial/AdvancedFinancialDashboard';
import PerformanceMonitoringCenter from '@/modules/dashboard/super-admin/components/performance/PerformanceMonitoringCenter';
import { SuperAdminImageGalleryManager } from '@/pages/super-admin/SuperAdminImageGalleryManager';
import SuperAdminSubscriptionPage from '@/pages/super-admin/SuperAdminSubscriptionPage';

import AdminBackendDashboard from '@/components/admin/AdminBackendDashboard';
import WorkspaceManagement from '@/pages/super-admin/WorkspaceManagement';
import StaffAccessManager from '@/pages/super-admin/StaffAccessManager';

const SuperAdminPortal: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Super Admin Portal | WorkCentral</title>
        <meta name="description" content="Super Admin system management portal" />
      </Helmet>
      
      <SidebarProvider>
        <div className="min-h-screen flex w-full">
          <SuperAdminSidebar />
          
          <div className="flex-1 flex flex-col">
            <header className="h-12 flex items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
              <div className="flex items-center gap-2">
                <SidebarTrigger />
                <h1 className="text-lg font-semibold hidden sm:block ml-2">Platform Administration</h1>
              </div>
              <div className="flex items-center gap-4">
                <PortalNavigator />
                <UserProfileDropdown />
              </div>
            </header>
            
            <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
              <Routes>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                
                {/* Core Management */}
                <Route path="platform-analytics" element={<PlatformAnalytics />} />
                <Route path="user-management" element={<SuperAdminUserManagement />} />
                <Route path="staff-access" element={<StaffAccessManager />} />
                <Route path="workspaces" element={<WorkspaceManagement />} />
                <Route path="backend-operations" element={<AdminBackendDashboard />} />
                
                {/* Security & Monitoring */}
                <Route path="security" element={<EnhancedSecurityManagement />} />
                <Route path="alerts" element={<AutomatedAlertSystem />} />
                <Route path="mobile-security" element={<MobileCriticalAlerts />} />
                
                {/* System Performance */}
                <Route path="performance-monitoring" element={<PerformanceMonitoringCenter />} />
                <Route path="optimization" element={<PerformanceOptimizationPage />} />
                <Route path="resources" element={<IntelligentResourceManager />} />
                
                
                {/* Integrations & APIs */}
                <Route path="integrations" element={<AdvancedAPIIntegrationsPage />} />
                <Route path="realtime" element={<RealtimeSynchronizationPage />} />
                <Route path="ai-infrastructure" element={<SelfHealingInfrastructure />} />
                
                {/* Enterprise Features */}
                <Route path="multi-tenant" element={<MultiTenantManager />} />
                <Route path="white-label" element={<WhiteLabelManager />} />
                <Route path="security-audit" element={<SecurityAuditCenter />} />
                
                {/* Financial & Reports */}
                <Route path="financial" element={<AdvancedFinancialDashboard />} />
                <Route path="data-export" element={<DataExportReportingCenter />} />
                <Route path="analytics" element={<EnhancedAnalyticsCenter />} />
                
                {/* Configuration */}
                <Route path="settings" element={<SuperAdminSettings />} />
                <Route path="profile" element={<SuperAdminProfile />} />
                <Route path="subscription" element={<SuperAdminSubscriptionPage />} />
                
                
                <Route path="image-gallery" element={<SuperAdminImageGalleryManager />} />
                
                <Route path="*" element={<Navigate to="dashboard" replace />} />
              </Routes>
            </main>
          </div>
        </div>
        <SuperAdminBottomNav />
      </SidebarProvider>
    </>
  );
};

export default SuperAdminPortal;