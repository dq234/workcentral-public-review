import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building, Users, Plus, Settings, Activity, Calendar } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useNavigate } from 'react-router-dom';

interface WorkspaceManagementProps {
  className?: string;
}

export const WorkspaceManagement: React.FC<WorkspaceManagementProps> = ({ className }) => {
  const { workspaces, isLoading: loading } = useWorkspace();
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Workspace Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-16 bg-muted rounded-lg"></div>
            <div className="h-16 bg-muted rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock workspace members data since it's not available in the workspace hook
  const managedWorkspaces = workspaces?.map(workspace => ({
    ...workspace,
    members: [], // This would come from a separate workspace members query
    memberCount: 0,
    isAdmin: true // Mock admin status
  })) || [];

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Workspace Management
        </CardTitle>
        <Button size="sm" className="gap-2" onClick={() => navigate('/app/admin/workspaces/create')}>
          <Plus className="h-4 w-4" />
          New Workspace
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {managedWorkspaces.length === 0 ? (
          <div className="text-center py-6">
            <Building className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-3">No workspaces under your management</p>
            <Button size="sm" onClick={() => navigate('/app/admin/workspaces/create')}>
              Create First Workspace
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {managedWorkspaces.map((workspace) => (
              <div key={workspace.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium">{workspace.name}</h3>
                      <Badge variant="outline" className="text-xs">
                        {workspace.isAdmin ? 'admin' : 'member'}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      {workspace.description || 'No description provided'}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="gap-2">
                    <Settings className="h-3 w-3" />
                    Manage
                  </Button>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Users className="h-3 w-3 text-muted-foreground" />
                    <span>{workspace.memberCount} members</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="h-3 w-3 text-muted-foreground" />
                    <span>Active</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3 w-3 text-muted-foreground" />
                    <span>{new Date(workspace.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Management Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t">
          <Button size="sm" variant="outline" onClick={() => navigate('/app/admin/workspaces')}>
            All Workspaces
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/admin/user-management')}>
            User Management
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/app/admin/settings')}>
            Global Settings
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default WorkspaceManagement;