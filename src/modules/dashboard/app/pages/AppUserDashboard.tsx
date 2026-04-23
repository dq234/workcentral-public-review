
import React from 'react';
import { Helmet } from 'react-helmet-async';
import MyWorkspaces from '../components/MyWorkspaces';
import SubscriptionManager from '../components/SubscriptionManager';
import UsageInsights from '../components/UsageInsights';
import AppWidgets from '../components/AppWidgets';
import { WorkspaceAnalytics } from '@/components/analytics/WorkspaceAnalytics';

const AppUserDashboard: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>My Dashboard | WorkCentral</title>
        <meta name="description" content="Personal dashboard for workspace and subscription management" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground">Manage your workspaces, subscriptions, and track your productivity</p>
        </div>

        {/* Top Row - Workspaces and Subscription */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <MyWorkspaces />
          <SubscriptionManager />
        </div>

        {/* Second Row - Usage Insights and Workspace Analytics */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <UsageInsights />
          <WorkspaceAnalytics />
        </div>

        {/* Third Row - Custom Widgets */}
        <AppWidgets />
      </div>
    </>
  );
};

export default AppUserDashboard;
