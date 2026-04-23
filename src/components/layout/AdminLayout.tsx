
import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ModernSidebar } from './ModernSidebar';
import { ModernDashboardLayout } from './ModernDashboardLayout';
import { ModernDashboardHeader } from '@/components/dashboard/ModernDashboardHeader';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { Loader2, LayoutDashboard, Users, Briefcase, Settings, Zap, BarChart3, Shield, Database, Monitor, Lock, TrendingUp, DollarSign, Activity, Bell, FileText, Wifi, Target, Building, Building2, Palette, Cpu, UserCog, Cog } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import WorkspaceSelector from '../workspace/WorkspaceSelector';
import PortalContextIndicator from '@/components/navigation/PortalContextIndicator';
import { useCrossPortalSync } from '@/hooks/useCrossPortalSync';

const AdminLayout: React.FC = () => {
  const { isLoading: workspaceLoading, activeWorkspace } = useWorkspace();
  const { currentUserRole } = useUnifiedRoleAccess();
  // Wire cross-portal sync for admin/super-admin portals
  useCrossPortalSync({ showToasts: true, workspaceId: activeWorkspace?.id });
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // For admin users, workspace is not strictly required
  const canProceedWithoutWorkspace = currentUserRole === 'admin' || currentUserRole === 'super_admin';

  // Determine if this is super admin context
  const isSuperAdminContext = location.pathname.startsWith('/super-admin');
  
  if (workspaceLoading && !canProceedWithoutWorkspace) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Loading workspace...</p>
      </div>
    );
  }

  // Different navigation items based on context
  const adminNavigationItems = [
    { name: 'Dashboard', href: '/app/admin', icon: LayoutDashboard },
    { name: 'Users', href: '/app/admin/users', icon: Users },
    { name: 'Companies', href: '/app/admin/companies', icon: Briefcase },
    { name: 'Analytics', href: '/app/admin/analytics', icon: BarChart3 },
    { name: 'System', href: '/app/admin/system', icon: Settings },
    { name: 'Modules', href: '/app/admin/modules', icon: Zap },
    { name: 'Security', href: '/app/admin/security', icon: Shield }
  ];

  const superAdminNavigationItems = [
    { name: 'Dashboard', href: '/super-admin/dashboard', icon: LayoutDashboard },
    { name: 'Platform Analytics', href: '/super-admin/platform-analytics', icon: TrendingUp },
    { name: 'Financial Dashboard', href: '/super-admin/financial-dashboard', icon: DollarSign },
    { name: 'Performance Monitoring', href: '/super-admin/performance-monitoring', icon: Activity },
    { name: 'Security & Compliance', href: '/super-admin/security', icon: Lock },
    { name: 'Users', href: '/internal/users', icon: Users },
    { name: 'Workspaces', href: '/super-admin/workspaces', icon: Building },
    { name: 'Multi-Tenant Manager', href: '/super-admin/multi-tenant', icon: Building2 },
    { name: 'White Label Manager', href: '/super-admin/white-label', icon: Palette },
    { name: 'Self-Healing Infrastructure', href: '/super-admin/ai-infrastructure', icon: Cpu },
    { name: 'API Integrations', href: '/super-admin/api-integrations', icon: Settings },
    { name: 'Real-time Sync', href: '/super-admin/realtime-sync', icon: Wifi },
    { name: 'Performance Optimization', href: '/super-admin/performance-optimization', icon: Target },
    { name: 'Alerts & Monitoring', href: '/super-admin/alerts', icon: Bell },
    { name: 'Reports & Analytics', href: '/super-admin/reports', icon: FileText },
    { name: 'System Settings', href: '/super-admin/settings', icon: Cog },
    { name: 'Admin Profile', href: '/super-admin/profile', icon: UserCog }
  ];

  const navigationItems = isSuperAdminContext ? superAdminNavigationItems : adminNavigationItems;
  const portalTitle = isSuperAdminContext ? 'WorkCentral Platform' : 'Organization Admin';
  const portalSubtitle = isSuperAdminContext ? 'System-wide administration and monitoring' : 'Manage organization settings, users, and configurations';

  const headerActions = (
    <div className="flex items-center gap-4">
      <PortalContextIndicator />
      {!isSuperAdminContext && <WorkspaceSelector />}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>{isSuperAdminContext ? 'Platform Admin' : 'Admin Dashboard'} | WorkCentral</title>
      </Helmet>
      
      <ModernDashboardLayout
        sidebar={
          <ModernSidebar
            title={portalTitle}
            items={navigationItems}
            defaultCollapsed={sidebarCollapsed}
          />
        }
        header={
          <ModernDashboardHeader
            title={portalTitle}
            subtitle={portalSubtitle}
            actions={headerActions}
          />
        }
        sidebarCollapsed={sidebarCollapsed}
      >
        {!activeWorkspace && !canProceedWithoutWorkspace && (
          <Alert className="mb-6 border-amber-200 bg-amber-50">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              No workspace is currently selected. Some features may be limited.
            </AlertDescription>
          </Alert>
        )}
        <Outlet />
      </ModernDashboardLayout>
    </div>
  );
};

export default AdminLayout;
