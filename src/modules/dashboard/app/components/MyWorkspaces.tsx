
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Folder, Users, Calendar, Settings, CheckCircle } from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatDistanceToNow } from 'date-fns';

interface MyWorkspacesProps {
  className?: string;
}

export const MyWorkspaces: React.FC<MyWorkspacesProps> = ({ className }) => {
  const { 
    workspaces, 
    activeWorkspace, 
    workspaceMembers,
    isLoading, 
    switchWorkspace 
  } = useWorkspace();

  // Ensure workspaces is always an array
  const workspaceList = Array.isArray(workspaces) ? workspaces : [];

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            My Organizations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-muted rounded-lg"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const getColorFromName = (name: string) => {
    const colors = ['blue', 'green', 'purple', 'red', 'yellow', 'indigo'];
    const index = name.length % colors.length;
    return colors[index];
  };

  const getColorClass = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-100 text-blue-600 border-blue-200';
      case 'green':
        return 'bg-green-100 text-green-600 border-green-200';
      case 'purple':
        return 'bg-purple-100 text-purple-600 border-purple-200';
      case 'red':
        return 'bg-red-100 text-red-600 border-red-200';
      case 'yellow':
        return 'bg-yellow-100 text-yellow-600 border-yellow-200';
      case 'indigo':
        return 'bg-indigo-100 text-indigo-600 border-indigo-200';
      default:
        return 'bg-muted text-foreground border-border';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'owner':
        return 'bg-red-100 text-red-800';
      case 'admin':
        return 'bg-blue-100 text-blue-800';
      case 'member':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const isActiveWorkspace = (workspaceId: string) => {
    return activeWorkspace?.id === workspaceId;
  };

  const getMemberCount = (workspaceId: string) => {
    return workspaceMembers?.filter(member => member.workspace_id === workspaceId)?.length || 0;
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Folder className="h-5 w-5" />
          My Organizations
        </CardTitle>
        {/* Note: Create button removed for customers - org creation is admin-only */}
      </CardHeader>
      <CardContent>
        {workspaceList.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No organizations yet</h3>
            <p className="text-sm mb-4">Contact your administrator to be added to an organization</p>
          </div>
        ) : (
          <div className="space-y-4">
            {workspaceList.map((workspace) => {
              const isActive = isActiveWorkspace(workspace.id);
              const memberCount = getMemberCount(workspace.id);
              const workspaceColor = getColorFromName(workspace.name);
              
              return (
                <div
                  key={workspace.id}
                  className={`p-4 border-2 rounded-lg transition-all cursor-pointer hover:shadow-md ${
                    isActive 
                      ? `${getColorClass(workspaceColor)} border-2` 
                      : 'border-border hover:border-muted-foreground'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <Avatar className={`h-10 w-10 ${getColorClass(workspaceColor)}`}>
                        <AvatarFallback className="text-sm font-medium">
                          {workspace.name.split(' ').map(w => w[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{workspace.name}</h4>
                          {isActive && (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {workspace.description || 'No description provided'}
                        </p>
                      </div>
                    </div>
                    <Badge className={`text-xs ${getRoleColor((workspace as any).role || 'member')}`}>
                      {(workspace as any).role || 'member'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-3">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{memberCount} member{memberCount !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDistanceToNow(new Date(workspace.created_at), { addSuffix: true })}</span>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-3">
                    Status: <span className="capitalize">{workspace.status}</span>
                  </p>

                  <div className="flex gap-2">
                    <Button 
                      variant={isActive ? "default" : "outline"} 
                      size="sm"
                      onClick={() => !isActive && switchWorkspace.mutate(workspace.id)}
                      disabled={switchWorkspace.isPending}
                    >
                      {isActive ? 'Active' : 'Switch To'}
                    </Button>
                    <Button variant="outline" size="sm">
                      <Settings className="h-4 w-4 mr-1" />
                      Manage
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Quick Stats */}
        {workspaceList.length > 0 && (
          <div className="mt-6 grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{workspaceList.length}</div>
              <p className="text-xs text-muted-foreground">Total Organizations</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {workspaceList.reduce((sum, w) => sum + getMemberCount(w.id), 0)}
              </div>
              <p className="text-xs text-muted-foreground">Total Members</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {workspaceList.filter(w => (w as any).role?.toLowerCase() === 'owner').length}
              </div>
              <p className="text-xs text-muted-foreground">Owned</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MyWorkspaces;
