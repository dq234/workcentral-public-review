import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Users, Wifi, WifiOff } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface UserPresence {
  user_id: string;
  workspace_id: string;
  status: 'online' | 'away' | 'offline';
  last_seen: string;
  current_page?: string;
  user_info?: {
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string;
  };
}

interface OnlineUsersWidgetProps {
  onlineUsers: UserPresence[];
  isConnected: boolean;
  className?: string;
}

export const OnlineUsersWidget: React.FC<OnlineUsersWidgetProps> = ({
  onlineUsers,
  isConnected,
  className,
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      case 'offline':
        return 'bg-gray-400';
      default:
        return 'bg-gray-400';
    }
  };

  const getPageName = (path?: string) => {
    if (!path) return 'Unknown';
    
    const pageNames: Record<string, string> = {
      '/app/dashboard': 'Dashboard',
      '/app/workspaces': 'Workspaces',
      '/app/team': 'Team',
      '/app/analytics': 'Analytics',
      '/app/settings': 'Settings',
      '/app/calendar': 'Calendar',
      '/app/chat': 'Chat',
    };

    return pageNames[path] || path.split('/').pop() || 'Unknown';
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Users className="h-4 w-4" />
          Online Users
        </CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant={isConnected ? 'default' : 'destructive'} className="h-6 px-2">
            {isConnected ? (
              <>
                <Wifi className="h-3 w-3 mr-1" />
                Live
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3 mr-1" />
                Offline
              </>
            )}
          </Badge>
          <Badge variant="secondary" className="h-6 px-2">
            {onlineUsers.length}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {onlineUsers.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No one else is online</p>
          </div>
        ) : (
          <div className="space-y-3">
            {onlineUsers.map((user) => {
              const displayName = user.user_info?.first_name && user.user_info?.last_name
                ? `${user.user_info.first_name} ${user.user_info.last_name}`
                : user.user_info?.email || 'Unknown User';

              const initials = user.user_info?.first_name && user.user_info?.last_name
                ? `${user.user_info.first_name[0]}${user.user_info.last_name[0]}`
                : user.user_info?.email?.[0]?.toUpperCase() || '?';

              return (
                <TooltipProvider key={user.user_id}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="relative">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={user.user_info?.avatar_url} alt={displayName} />
                            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                          </Avatar>
                          <div
                            className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background ${getStatusColor(user.status)}`}
                          />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{displayName}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{getPageName(user.current_page)}</span>
                            {user.current_page && (
                              <>
                                <span>•</span>
                                <span>{formatDistanceToNow(new Date(user.last_seen), { addSuffix: true })}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <Badge 
                          variant="outline" 
                          className={`text-xs h-5 ${
                            user.status === 'online' 
                              ? 'border-green-200 text-green-700' 
                              : 'border-gray-200 text-gray-600'
                          }`}
                        >
                          {user.status}
                        </Badge>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent>
                      <div className="text-xs">
                        <p className="font-medium">{displayName}</p>
                        <p className="text-muted-foreground">{user.user_info?.email}</p>
                        <p className="text-muted-foreground">
                          Currently on: {getPageName(user.current_page)}
                        </p>
                        <p className="text-muted-foreground">
                          Last seen: {formatDistanceToNow(new Date(user.last_seen), { addSuffix: true })}
                        </p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};