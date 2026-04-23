import React from 'react';
import { Helmet } from 'react-helmet-async';
import { MyWorkspaces } from '@/modules/dashboard/app/components/MyWorkspaces';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase } from 'lucide-react';

const WorkspacePage: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Workspace | WorkCentral</title>
        <meta name="description" content="Manage your workspaces and physical office bookings" />
      </Helmet>
      
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Briefcase className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Workspace Management</h1>
            <p className="text-muted-foreground">
              Manage your physical workspace bookings and office spaces
            </p>
          </div>
        </div>
        
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>My Workspaces</CardTitle>
            </CardHeader>
            <CardContent>
              <MyWorkspaces />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default WorkspacePage;