import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Activity, 
  Folder, 
  Clock, 
  TrendingUp,
  Eye,
  MessageSquare,
  Calendar
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface RealtimeStats {
  onlineUsers: number;
  totalActivities: number;
  workspaceUptime: string;
  lastActivity: string;
  activeConnections: number;
  messagesThisHour: number;
  eventsToday: number;
}

interface RealtimeWorkspaceStatsProps {
  workspaceId?: string;
  isConnected: boolean;
  onlineUsersCount: number;
  activitiesCount: number;
  className?: string;
}

export const RealtimeWorkspaceStats: React.FC<RealtimeWorkspaceStatsProps> = ({
  workspaceId,
  isConnected,
  onlineUsersCount,
  activitiesCount,
  className,
}) => {
  const [stats, setStats] = useState<RealtimeStats>({
    onlineUsers: 0,
    totalActivities: 0,
    workspaceUptime: '0 minutes',
    lastActivity: 'Never',
    activeConnections: 0,
    messagesThisHour: 0,
    eventsToday: 0,
  });

  const [uptimeStart] = useState(new Date());

  useEffect(() => {
    setStats(prev => ({
      ...prev,
      onlineUsers: onlineUsersCount,
      totalActivities: activitiesCount,
      workspaceUptime: formatDistanceToNow(uptimeStart, { addSuffix: false }),
      lastActivity: activitiesCount > 0 ? formatDistanceToNow(new Date(), { addSuffix: true }) : 'Never',
      activeConnections: isConnected ? 1 : 0,
    }));
  }, [onlineUsersCount, activitiesCount, isConnected, uptimeStart]);

  const statCards = [
    {
      title: 'Online Users',
      value: stats.onlineUsers,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      description: 'Currently active',
      trend: isConnected ? 'Live' : 'Offline',
      trendColor: isConnected ? 'text-green-600' : 'text-red-600',
    },
    {
      title: 'Activities',
      value: stats.totalActivities,
      icon: Activity,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      description: 'Recent actions',
      trend: 'Real-time',
      trendColor: 'text-blue-600',
    },
    {
      title: 'Workspace Uptime',
      value: stats.workspaceUptime,
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      description: 'Session duration',
      trend: 'Active',
      trendColor: 'text-purple-600',
    },
    {
      title: 'Connection Status',
      value: isConnected ? 'Connected' : 'Disconnected',
      icon: Eye,
      color: isConnected ? 'text-green-600' : 'text-red-600',
      bgColor: isConnected ? 'bg-green-100' : 'bg-red-100',
      description: 'Real-time sync',
      trend: isConnected ? 'Live' : 'Offline',
      trendColor: isConnected ? 'text-green-600' : 'text-red-600',
    },
  ];

  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {statCards.map((stat) => {
        const IconComponent = stat.icon;
        
        return (
          <Card key={stat.title} className="relative overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`h-8 w-8 rounded-full ${stat.bgColor} flex items-center justify-center`}>
                <IconComponent className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">
                    {typeof stat.value === 'string' ? stat.value : stat.value.toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">{stat.description}</p>
                </div>
                <Badge 
                  variant="outline" 
                  className={`${stat.trendColor} border-current text-xs`}
                >
                  {stat.trend}
                </Badge>
              </div>
              
              {/* Real-time indicator */}
              <div className="mt-3 flex items-center gap-1">
                <div 
                  className={`h-2 w-2 rounded-full ${
                    isConnected ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                  }`} 
                />
                <span className="text-xs text-muted-foreground">
                  {isConnected ? 'Live updates' : 'No connection'}
                </span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};