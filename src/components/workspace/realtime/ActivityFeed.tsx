import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Activity, 
  UserPlus, 
  UserMinus, 
  Settings, 
  FileText, 
  Upload,
  MessageSquare,
  Calendar,
  Folder,
  Clock
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface WorkspaceActivity {
  id: string;
  workspace_id: string;
  user_id: string | null;
  action: string;
  details: any;
  created_at: string;
}

interface ActivityFeedProps {
  activities: WorkspaceActivity[];
  className?: string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  className,
}) => {
  const getActivityIcon = (action: string) => {
    const icons: Record<string, React.ReactNode> = {
      member_added: <UserPlus className="h-4 w-4 text-green-600" />,
      member_removed: <UserMinus className="h-4 w-4 text-red-600" />,
      member_role_updated: <UserPlus className="h-4 w-4 text-blue-600" />,
      workspace_updated: <Settings className="h-4 w-4 text-purple-600" />,
      workspace_created: <Folder className="h-4 w-4 text-green-600" />,
      file_uploaded: <Upload className="h-4 w-4 text-blue-600" />,
      message_sent: <MessageSquare className="h-4 w-4 text-indigo-600" />,
      event_created: <Calendar className="h-4 w-4 text-orange-600" />,
      project_created: <FileText className="h-4 w-4 text-green-600" />,
      settings_updated: <Settings className="h-4 w-4 text-gray-600" />,
    };

    return icons[action] || <Activity className="h-4 w-4 text-gray-600" />;
  };

  const getActivityDescription = (activity: WorkspaceActivity) => {
    const { action, details } = activity;
    
    const descriptions: Record<string, string> = {
      member_added: `Added ${details?.email || 'a new member'} to the workspace`,
      member_removed: `Removed ${details?.email || 'a member'} from the workspace`,
      member_role_updated: `Updated ${details?.email || 'member'} role to ${details?.new_role || 'member'}`,
      workspace_updated: `Updated workspace settings`,
      workspace_created: `Created the workspace`,
      file_uploaded: `Uploaded file: ${details?.file_name || 'Unknown file'}`,
      message_sent: `Sent a message: "${details?.message?.substring(0, 50) || '...'}"`,
      event_created: `Created event: ${details?.title || 'New event'}`,
      project_created: `Created project: ${details?.name || 'New project'}`,
      settings_updated: `Updated ${details?.setting || 'workspace'} settings`,
    };

    return descriptions[action] || `Performed action: ${action}`;
  };

  const getActivityColor = (action: string) => {
    const colors: Record<string, string> = {
      member_added: 'border-l-green-500',
      member_removed: 'border-l-red-500',
      member_role_updated: 'border-l-blue-500',
      workspace_updated: 'border-l-purple-500',
      workspace_created: 'border-l-green-500',
      file_uploaded: 'border-l-blue-500',
      message_sent: 'border-l-indigo-500',
      event_created: 'border-l-orange-500',
      project_created: 'border-l-green-500',
      settings_updated: 'border-l-gray-500',
    };

    return colors[action] || 'border-l-gray-400';
  };

  const getUserDisplayName = (activity: WorkspaceActivity) => {
    const userInfo = activity.details?.user_info;
    if (userInfo?.first_name && userInfo?.last_name) {
      return `${userInfo.first_name} ${userInfo.last_name}`;
    }
    return userInfo?.email || 'System';
  };

  const getUserInitials = (activity: WorkspaceActivity) => {
    const userInfo = activity.details?.user_info;
    if (userInfo?.first_name && userInfo?.last_name) {
      return `${userInfo.first_name[0]}${userInfo.last_name[0]}`;
    }
    return userInfo?.email?.[0]?.toUpperCase() || 'S';
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Activity className="h-4 w-4" />
          Recent Activity
        </CardTitle>
        <Badge variant="secondary" className="h-6 px-2">
          {activities.length}
        </Badge>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <div
                  key={activity.id}
                  className={`flex items-start gap-3 p-3 rounded-lg border-l-4 bg-muted/30 ${getActivityColor(activity.action)}`}
                >
                  <div className="flex-shrink-0 mt-1">
                    {getActivityIcon(activity.action)}
                  </div>
                  
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage 
                          src={activity.details?.user_info?.avatar_url} 
                          alt={getUserDisplayName(activity)}
                        />
                        <AvatarFallback className="text-xs">
                          {getUserInitials(activity)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">
                        {getUserDisplayName(activity)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      {getActivityDescription(activity)}
                    </p>
                    
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>
                        {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};