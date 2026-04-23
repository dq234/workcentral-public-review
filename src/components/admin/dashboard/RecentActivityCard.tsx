import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { BookOpen, Users, Building2, FileText, Shield, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface ActivityItem {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  icon: React.ReactNode;
  iconBg: string;
}

const RecentActivityCard: React.FC = () => {
  const { data: activities, isLoading } = useQuery({
    queryKey: ['recent-activity-admin'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      return data || [];
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  const getActivityIcon = (resourceType: string) => {
    const iconMap: Record<string, { icon: React.ReactNode; bg: string }> = {
      'course': { icon: <BookOpen className="h-5 w-5 text-blue-600" />, bg: 'bg-blue-100' },
      'user': { icon: <Users className="h-5 w-5 text-green-600" />, bg: 'bg-green-100' },
      'workspace': { icon: <Building2 className="h-5 w-5 text-amber-600" />, bg: 'bg-amber-100' },
      'document': { icon: <FileText className="h-5 w-5 text-purple-600" />, bg: 'bg-purple-100' },
      'security': { icon: <Shield className="h-5 w-5 text-red-600" />, bg: 'bg-red-100' },
      'default': { icon: <Clock className="h-5 w-5 text-gray-600" />, bg: 'bg-gray-100' }
    };
    return iconMap[resourceType?.toLowerCase()] || iconMap['default'];
  };

  const formatAction = (action: string, resourceType: string): string => {
    const actionMap: Record<string, string> = {
      'create': 'created',
      'update': 'updated',
      'delete': 'deleted',
      'login': 'logged in',
      'logout': 'logged out'
    };
    const formattedAction = actionMap[action?.toLowerCase()] || action;
    return `${resourceType || 'Item'} ${formattedAction}`;
  };

  const formatTimestamp = (dateStr: string): string => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return date.toLocaleDateString();
  };

  const getDetailsFromLog = (details: any): string => {
    if (!details) return '';
    if (typeof details === 'string') return details;
    return details.description || details.message || '';
  };

  if (isLoading) {
    return (
      <Card className="overflow-hidden">
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Latest actions across all services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="w-10 h-10 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-3/4 mb-2" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const activityItems: ActivityItem[] = (activities || []).map(log => {
    const { icon, bg } = getActivityIcon(log.resource_type);
    return {
      id: log.id,
      action: formatAction(log.action, log.resource_type),
      details: getDetailsFromLog(log.details) || `${log.resource_type} • ${formatTimestamp(log.created_at)}`,
      timestamp: formatTimestamp(log.created_at),
      icon,
      iconBg: bg
    };
  });

  return (
    <Card className="overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-1 bg-gradient-to-l from-primary to-primary/10"></div>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest actions across all services</CardDescription>
      </CardHeader>
      <CardContent>
        {activityItems.length > 0 ? (
          <div className="space-y-4">
            {activityItems.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full ${item.iconBg} flex items-center justify-center`}>
                  {item.icon}
                </div>
                <div>
                  <p className="font-medium">{item.action}</p>
                  <p className="text-sm text-muted-foreground">{item.details}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p>No recent activity</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivityCard;
