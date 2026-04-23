import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  Folder, 
  Users, 
  Calendar, 
  CheckCircle,
  Settings,
  ArrowRight,
  Building
} from 'lucide-react';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const SimpleWorkspacePage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    workspaces, 
    activeWorkspace, 
    workspaceMembers,
    isLoading, 
    switchWorkspace 
  } = useWorkspace();

  if (isLoading) {
    return (
      <>
        <Helmet>
          <title>My Workspaces | WorkCentral</title>
        </Helmet>
        <div className="space-y-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid gap-4">
              {[1,2,3].map(i => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </>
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

  const isActiveWorkspace = (workspaceId: string) => {
    return activeWorkspace?.id === workspaceId;
  };

  const getMemberCount = (workspaceId: string) => {
    return workspaceMembers?.filter(member => member.workspace_id === workspaceId)?.length || 0;
  };

  return (
    <>
      <Helmet>
        <title>My Workspaces | WorkCentral</title>
        <meta name="description" content="Access and switch between your workspaces" />
      </Helmet>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Folder className="h-8 w-8" />
              My Workspaces
            </h1>
            <p className="text-muted-foreground">
              Access and switch between your personal workspace participations
            </p>
          </div>
        </div>

        {/* Current Active Workspace */}
        {activeWorkspace && (
          <Card className="border-2 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                Currently Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <Avatar className={`h-12 w-12 ${getColorClass(getColorFromName(activeWorkspace.name))}`}>
                  <AvatarFallback className="text-sm font-medium">
                    {activeWorkspace.name.split(' ').map(w => w[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{activeWorkspace.name}</h3>
                  <p className="text-muted-foreground">
                    {activeWorkspace.description || 'No description provided'}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                    <div className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      <span>{getMemberCount(activeWorkspace.id)} members</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDistanceToNow(new Date(activeWorkspace.created_at), { addSuffix: true })}</span>
                    </div>
                  </div>
                </div>
                <Button 
                  variant="outline" 
                  className="gap-2"
                  onClick={() => navigate('/app/workspaces/settings')}
                >
                  <Settings className="h-4 w-4" />
                  Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Available Workspaces */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Available Workspaces
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!workspaces || workspaces.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Folder className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">No workspaces available</h3>
                <p className="text-sm mb-4">You haven't been added to any workspaces yet</p>
                <p className="text-xs">Contact your organization admin to get workspace access</p>
              </div>
            ) : (
              <div className="space-y-3">
                {workspaces.map((workspace) => {
                  const isActive = isActiveWorkspace(workspace.id);
                  const memberCount = getMemberCount(workspace.id);
                  const workspaceColor = getColorFromName(workspace.name);
                  
                  if (isActive) return null; // Skip active workspace as it's shown above
                  
                  return (
                    <div
                      key={workspace.id}
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 flex-1">
                          <Avatar className={`h-10 w-10 ${getColorClass(workspaceColor)}`}>
                            <AvatarFallback className="text-sm font-medium">
                              {workspace.name.split(' ').map(w => w[0]).join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{workspace.name}</h4>
                              <Badge variant="outline" className="text-xs">
                                {(workspace as any).role || 'member'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">
                              {workspace.description || 'No description provided'}
                            </p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                <span>{memberCount} members</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>{formatDistanceToNow(new Date(workspace.created_at), { addSuffix: true })}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="gap-2"
                          onClick={() => switchWorkspace.mutate(workspace.id)}
                          disabled={switchWorkspace.isPending}
                        >
                          Switch To
                          <ArrowRight className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Access Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="cursor-pointer hover:bg-muted/50 transition-colors" 
                onClick={() => navigate('/app/workspace-hub')}>
            <CardContent className="p-6 text-center">
              <Building className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Workspace Hub</h3>
              <p className="text-sm text-muted-foreground">
                Access all workspace features and collaboration tools
              </p>
            </CardContent>
          </Card>
          
          <Card className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => navigate('/app/virtual-office')}>
            <CardContent className="p-6 text-center">
              <Folder className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Virtual Office</h3>
              <p className="text-sm text-muted-foreground">
                Book meeting rooms and manage office resources
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Workspace Stats */}
        {workspaces && workspaces.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{workspaces.length}</div>
                  <p className="text-xs text-muted-foreground">Available Workspaces</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {workspaces.reduce((sum, w) => sum + getMemberCount(w.id), 0)}
                  </div>
                  <p className="text-xs text-muted-foreground">Total Members</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {workspaces.filter(w => (w as any).role?.toLowerCase() === 'admin').length}
                  </div>
                  <p className="text-xs text-muted-foreground">Admin Access</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">1</div>
                  <p className="text-xs text-muted-foreground">Active Session</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
};

export default SimpleWorkspacePage;