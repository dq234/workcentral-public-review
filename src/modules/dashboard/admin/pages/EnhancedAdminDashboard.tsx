import React from 'react';
import { Helmet } from 'react-helmet-async';
import OrganizationSubscriptionManager from '../components/OrganizationSubscriptionManager';
import { OrganizationWorkspaceAnalytics } from '../components/OrganizationWorkspaceAnalytics';
import WorkspaceManagement from '../components/WorkspaceManagement';
import { useTenant } from '@/contexts/TenantContext';

const EnhancedAdminDashboard: React.FC = () => {
  const { tenantName } = useTenant();

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | {tenantName || 'WorkCentral'}</title>
        <meta name="description" content="Organization administration and management dashboard" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Organization Dashboard</h1>
          <p className="text-muted-foreground">Manage your organization, monitor performance, and control access</p>
        </div>

        {/* Top Row - Organization Overview */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <OrganizationSubscriptionManager />
          <WorkspaceManagement />
        </div>

        {/* Second Row - Full Width Analytics */}
        <OrganizationWorkspaceAnalytics />
      </div>
    </>
  );
};

export default EnhancedAdminDashboard;