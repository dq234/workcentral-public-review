
import React from 'react';
import InternalGoalsPage from '@/pages/internal/InternalGoalsPage';
import InternalActivityPage from '@/pages/internal/InternalActivityPage';
import { RouteObject } from 'react-router-dom';
import CleanSuperAdminDashboard from '@/pages/super-admin/CleanSuperAdminDashboard';
import PlatformAnalytics from '@/pages/super-admin/PlatformAnalytics';
import SuperAdminUserManagement from '@/pages/super-admin/SuperAdminUserManagement';
import AutomatedAlertSystem from '@/pages/super-admin/AutomatedAlertSystem';
import DataExportReportingCenter from '@/pages/super-admin/DataExportReportingCenter';
import AdvancedAPIIntegrationsPage from '@/pages/super-admin/AdvancedAPIIntegrationsPage';
import RealtimeSynchronizationPage from '@/pages/super-admin/RealtimeSynchronizationPage';
import PerformanceOptimizationPage from '@/pages/super-admin/PerformanceOptimizationPage';
import IntelligentResourceManager from '@/pages/super-admin/IntelligentResourceManager';
import SuperAdminSettings from '@/pages/super-admin/SuperAdminSettings';
import SuperAdminProfile from '@/pages/super-admin/SuperAdminProfile';
import WorkspaceManagement from '@/pages/super-admin/WorkspaceManagement';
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

import BillingControlPlane from '@/pages/super-admin/billing/BillingControlPlane';

export const superAdminRoutes: RouteObject[] = [
  {
    index: true,
    element: <CleanSuperAdminDashboard />,
  },
  {
    path: 'dashboard',
    element: <CleanSuperAdminDashboard />,
  },
  {
    path: 'platform-analytics',
    element: <PlatformAnalytics />,
  },
  {
    path: 'security',
    element: <EnhancedSecurityManagement />,
  },
  {
    path: 'user-management',
    element: <EnhancedUserManagement />,
  },
  {
    path: 'workspaces',
    element: <WorkspaceManagement />,
  },
  {
    path: 'analytics',
    element: <EnhancedAnalyticsCenter />,
  },
  {
    path: 'alerts',
    element: <AutomatedAlertSystem />,
  },
  {
    path: 'reports',
    element: <DataExportReportingCenter />,
  },
  {
    path: 'api-integrations',
    element: <AdvancedAPIIntegrationsPage />,
  },
  {
    path: 'realtime-sync',
    element: <RealtimeSynchronizationPage />,
  },
  {
    path: 'performance-optimization',
    element: <PerformanceOptimizationPage />,
  },
  {
    path: 'resource-management',
    element: <IntelligentResourceManager />,
  },
  {
    path: 'multi-tenant',
    element: <MultiTenantManager />,
  },
  {
    path: 'white-label',
    element: <WhiteLabelManager />,
  },
  {
    path: 'ai-infrastructure',
    element: <SelfHealingInfrastructure />,
  },
  {
    path: 'mobile-alerts',
    element: <MobileCriticalAlerts />,
  },
  {
    path: 'financial-dashboard',
    element: <AdvancedFinancialDashboard />,
  },
  {
    path: 'performance-monitoring',
    element: <PerformanceMonitoringCenter />,
  },
  {
    path: 'security-audit',
    element: <SecurityAuditCenter />,
  },
  {
    path: 'settings',
    element: <SuperAdminSettings />,
  },
  {
    path: 'profile',
    element: <SuperAdminProfile />,
  },
  {
    path: 'goals',
    element: <InternalGoalsPage />,
  },
  {
    path: 'activity',
    element: <InternalActivityPage />,
  },
  {
    path: 'billing/*',
    element: <BillingControlPlane />,
  },
];
