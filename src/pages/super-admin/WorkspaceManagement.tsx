import React from 'react';
import { Helmet } from 'react-helmet-async';
import { WorkspaceManagementDashboard } from '@/components/workspace/WorkspaceManagementDashboard';

const WorkspaceManagement: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Workspace Management | Super Admin | WorkCentral</title>
        <meta name="description" content="Platform-wide workspace administration and customer onboarding" />
      </Helmet>
      
      <div className="space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-2xl font-bold">Platform Workspace Management</h1>
          <p className="text-muted-foreground">
            Manage customer workspaces, migrations, and platform-wide workspace administration
          </p>
        </div>
        
        <WorkspaceManagementDashboard />
      </div>
    </>
  );
};

export default WorkspaceManagement;