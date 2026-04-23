import React from 'react';
import { Helmet } from 'react-helmet-async';
import UsageInsights from '../components/UsageInsights';
import AppWidgets from '../components/AppWidgets';
import EnhancedMyWorkspaces from '../components/EnhancedMyWorkspaces';
import PersonalSubscriptionStatus from '../components/PersonalSubscriptionStatus';
import PersonalGoals from '../components/PersonalGoals';
import PersonalActivityFeed from '../components/PersonalActivityFeed';

const EnhancedAppUserDashboard: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Personal Dashboard | WorkCentral</title>
        <meta name="description" content="Your personal dashboard for managing account, goals, and workspace activities" />
      </Helmet>

      <div className="space-y-8">
        {/* Enhanced Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-secondary/10 to-primary/5 p-8 border border-primary/20">
          <div className="relative z-10">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Personal Dashboard
            </h1>
            <p className="text-lg text-muted-foreground mt-2">
              Manage your account, track goals, and stay productive with intelligent insights
            </p>
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-secondary/5 opacity-50"></div>
        </div>

        {/* Top Row - Personal Overview */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <PersonalSubscriptionStatus />
          <PersonalGoals />
          <PersonalActivityFeed />
        </div>

        {/* Second Row - Personal Workspace Participation */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <EnhancedMyWorkspaces />
          <UsageInsights />
        </div>

        {/* Third Row - Custom Widgets */}
        <AppWidgets />
      </div>
    </>
  );
};

export default EnhancedAppUserDashboard;