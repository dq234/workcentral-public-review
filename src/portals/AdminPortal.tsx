import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import PortalNavigator from '@/components/navigation/PortalNavigator';
import UserProfileDropdown from '@/components/navigation/UserProfileDropdown';
import AdminSidebar from '@/components/layout/admin/AdminSidebar';
import { AdminErrorBoundary } from '@/components/admin/AdminErrorBoundary';
import AdminDashboard from '@/modules/dashboard/admin/pages/AdminDashboard';
import BookingManagement from '@/pages/admin/BookingManagement';
import UserManagement from '@/components/admin/UserManagement';
import ServiceManagement from '@/components/admin/ServiceManagement';
import EnhancedBillingManagement from '@/components/admin/EnhancedBillingManagement';
import SystemConfiguration from '@/components/admin/SystemConfiguration';
import AdminAnalytics from '@/components/admin/AdminAnalytics';
import { TenantProvider } from '@/contexts/TenantContext';
import AdminProfilePage from '@/pages/admin/AdminProfilePage';

import AdminWorkspaceManagementPage from '@/pages/admin/WorkspaceManagementPage';
import VOBillingDashboard from '@/pages/admin/VOBillingDashboard';
import { AdminBottomNav } from '@/components/navigation/AdminBottomNav';

// LMS Admin Pages
import LearnAdminDashboard from '@/pages/admin/learn/LearnAdminDashboard';
import OrganizationsPage from '@/pages/admin/learn/OrganizationsPage';
import OrgDetailPage from '@/pages/admin/learn/OrgDetailPage';
import CoworkingBillingDashboard from '@/pages/admin/CoworkingBillingDashboard';
import CoworkingInventoryDashboard from '@/pages/admin/CoworkingInventoryDashboard';
import OfficeLeasesAdminPage from '@/pages/admin/OfficeLeasesAdminPage';

const AdminPortal: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Admin Portal | WorkCentral</title>
        <meta name="description" content="Admin organization management portal" />
      </Helmet>
      
      <TenantProvider>
        <AdminErrorBoundary>
          <SidebarProvider>
          <div className="flex min-h-screen w-full">
            <AdminSidebar />
            
            <div className="flex-1 flex flex-col">
              <header className="h-12 flex items-center justify-between border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4">
                <div className="flex items-center gap-2">
                  <SidebarTrigger className="md:hidden" />
                  <h1 className="text-lg font-semibold hidden sm:block">Admin Portal</h1>
                </div>
                <div className="flex items-center gap-4">
                  <PortalNavigator />
                  <UserProfileDropdown />
                </div>
              </header>
              
              <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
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
                  
                  {/* LMS Admin Routes */}
                  <Route path="learn" element={<LearnAdminDashboard />} />
                  <Route path="learn/orgs" element={<OrganizationsPage />} />
                  <Route path="learn/orgs/:id" element={<OrgDetailPage />} />
                  
                  <Route path="*" element={<Navigate to="dashboard" replace />} />
                </Routes>
              </main>
            </div>
          </div>
          <AdminBottomNav />
        </SidebarProvider>
        </AdminErrorBoundary>
      </TenantProvider>
    </>
  );
};

export default AdminPortal;