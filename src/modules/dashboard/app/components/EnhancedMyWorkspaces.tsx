import React, { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Folder, Users, Calendar, Activity } from 'lucide-react';
import { usePersonalWorkspaces } from '@/hooks/personal/usePersonalWorkspaces';
import { supabase } from '@/integrations/supabase/client';
import { formatDistanceToNow } from 'date-fns';

const EnhancedMyWorkspaces: React.FC = () => {
  const { workspaces, loading, error, refetch } = usePersonalWorkspaces();

  // Set up real-time subscription for workspace changes
  useEffect(() => {
    const channel = supabase
      .channel('workspace-member-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_members'
        },
        () => {
          refetch();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refetch]);

  return (
    <Card className="dashboard-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5" />
            My Workspaces
          </CardTitle>
          <CardDescription>
            Active workspaces and collaboration spaces
          </CardDescription>
        </div>
        <Button size="sm" className="dashboard-action-button">
          <Plus className="h-4 w-4" />
          New Workspace
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="animate-pulse p-4 border rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <div className="h-5 bg-muted rounded w-1/3"></div>
                  <div className="h-3 bg-muted rounded w-16"></div>
                </div>
                <div className="h-4 bg-muted rounded w-3/4 mb-3"></div>
                <div className="flex items-center justify-between">
                  <div className="flex gap-4">
                    <div className="h-4 bg-muted rounded w-12"></div>
                    <div className="h-4 bg-muted rounded w-8"></div>
                  </div>
                  <div className="h-8 bg-muted rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-6">
            <Folder className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-3">{error}</p>
            <Button size="sm" onClick={() => refetch()}>Try Again</Button>
          </div>
        ) : workspaces.length === 0 ? (
          <div className="text-center py-6">
            <Folder className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-3">No workspaces found</p>
            <Button size="sm" className="dashboard-action-button">
              <Plus className="h-4 w-4" />
              Create Workspace
            </Button>
          </div>
        ) : (
          workspaces.map((workspace) => (
            <div key={workspace.id} className="premium-card p-4 hover:scale-[1.02] transition-all duration-300">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium">{workspace.name}</h3>
                  <div className={`status-indicator ${workspace.role === 'owner' ? 'active' : workspace.role === 'admin' ? 'pending' : 'inactive'}`}>
                    {workspace.role}
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(workspace.updated_at), { addSuffix: true })}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mb-3">
                {workspace.description || 'No description provided'}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {workspace.member_count} {workspace.member_count === 1 ? 'member' : 'members'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Activity className="h-3 w-3" />
                    <div className={workspace.is_active ? 'status-indicator active' : 'status-indicator inactive'}>
                      {workspace.is_active ? 'Active' : 'Inactive'}
                    </div>
                  </span>
                </div>
                <Button variant="outline" size="sm" className="hover:scale-105 transition-transform">
                  Open
                </Button>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default EnhancedMyWorkspaces;