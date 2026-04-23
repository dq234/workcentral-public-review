
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building, Users, Settings, Plus, Rocket, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWorkspace } from '@/hooks/useWorkspace';
import { convertToWorkspace } from './workspaces/types';
import { CreateWorkspaceDialog } from '@/components/workspaces/CreateWorkspaceDialog';
import { WorkspaceTemplates } from '@/components/workspaces/WorkspaceTemplates';
import { WorkspaceManagementDashboard } from '@/components/workspace/WorkspaceManagementDashboard';
import { EnhancedWorkspacesList } from '@/components/workspace/EnhancedWorkspacesList';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const Workspaces: React.FC = () => {
  const { workspaces, switchWorkspace } = useWorkspace();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("workspaces");

  // Check if user has admin role for management features
  const isAdmin = user && ['admin', 'super_admin'].includes(user.role || '');

  const handleWorkspaceSwitch = (workspaceId: string) => {
    switchWorkspace.mutate(workspaceId);
  };

  const handleSettingsClick = (workspaceId: string) => {
    // Switch to workspace first, then navigate to settings
    switchWorkspace.mutate(workspaceId, {
      onSuccess: () => {
        navigate('/app/workspaces/settings');
      }
    });
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Workspaces</h1>
        <CreateWorkspaceDialog />
      </div>
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="workspaces" className="flex items-center gap-2">
            <Building className="h-4 w-4" />
            My Workspaces
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <Rocket className="h-4 w-4" />
            Templates
          </TabsTrigger>
          {isAdmin && (
            <TabsTrigger value="management" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Management
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="workspaces" className="space-y-6">
          <EnhancedWorkspacesList />
        </TabsContent>

        <TabsContent value="templates">
          <WorkspaceTemplates />
        </TabsContent>

        {isAdmin && (
          <TabsContent value="management">
            <WorkspaceManagementDashboard />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
};

export default Workspaces;
