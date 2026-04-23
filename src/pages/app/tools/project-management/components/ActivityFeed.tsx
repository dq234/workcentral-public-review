import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  Plus, 
  Edit, 
  UserPlus, 
  CheckCircle, 
  MessageCircle,
  AtSign,
  Folder,
  FolderEdit
} from 'lucide-react';
import { useActivityFeed } from '../hooks/useCollaboration';
import { formatDistanceToNow } from 'date-fns';

interface ActivityFeedProps {
  workspaceId: string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ workspaceId }) => {
  const { activities, isLoading } = useActivityFeed(workspaceId);

  const getActivityIcon = (actionType: string) => {
    switch (actionType) {
      case 'task_created':
        return <Plus className="h-4 w-4 text-blue-600" />;
      case 'task_updated':
        return <Edit className="h-4 w-4 text-yellow-600" />;
      case 'task_assigned':
        return <UserPlus className="h-4 w-4 text-green-600" />;
      case 'task_completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'comment_added':
        return <MessageCircle className="h-4 w-4 text-purple-600" />;
      case 'mention_added':
        return <AtSign className="h-4 w-4 text-orange-600" />;
      case 'project_created':
        return <Folder className="h-4 w-4 text-blue-600" />;
      case 'project_updated':
        return <FolderEdit className="h-4 w-4 text-yellow-600" />;
      default:
        return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActivityDescription = (activity: any) => {
    const taskTitle = activity.metadata?.task_title || 'Unknown Task';
    const userName = getUserName(activity.user);

    switch (activity.action_type) {
      case 'task_created':
        return `${userName} created task "${taskTitle}"`;
      case 'task_updated':
        return `${userName} updated task "${taskTitle}"`;
      case 'task_assigned':
        return `${userName} was assigned to task "${taskTitle}"`;
      case 'task_completed':
        return `${userName} completed task "${taskTitle}"`;
      case 'comment_added':
        return `${userName} commented on task "${taskTitle}"`;
      case 'mention_added':
        return `${userName} mentioned someone in "${taskTitle}"`;
      case 'project_created':
        return `${userName} created a new project`;
      case 'project_updated':
        return `${userName} updated a project`;
      default:
        return `${userName} performed an action`;
    }
  };

  const getUserName = (user: any) => {
    if (user?.profile?.first_name || user?.profile?.last_name) {
      return `${user.profile.first_name || ''} ${user.profile.last_name || ''}`.trim();
    }
    return user?.email?.split('@')[0] || 'Unknown User';
  };

  const getUserInitials = (user: any) => {
    const name = getUserName(user);
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activity Feed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground">Loading activity...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center text-muted-foreground py-8">
            No recent activity in this workspace.
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="flex-shrink-0 mt-1">
                  {getActivityIcon(activity.action_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {getUserInitials(activity.user)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="text-sm text-foreground">
                          {getActivityDescription(activity)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {activity.resource_type}
                    </Badge>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};