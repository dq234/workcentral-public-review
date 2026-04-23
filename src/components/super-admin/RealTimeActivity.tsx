import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Users, FileText, Settings, DollarSign } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface RealTimeActivityProps {
  className?: string;
}

interface ActivityWithProfile {
  id: string;
  user_id: string | null;
  activity_type: string;
  description: string;
  metadata: any;
  created_at: string;
  profile?: {
    id: string;
    first_name: string | null;
    last_name: string | null;
    email: string;
  } | null;
}

const RealTimeActivity: React.FC<RealTimeActivityProps> = ({ className }) => {
  const { data: activities, isLoading, error } = useQuery<ActivityWithProfile[]>({
    queryKey: ['real-time-activities'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('real_time_activities')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;

      // Get user profiles separately
      const userIds = data?.filter(activity => activity.user_id).map(activity => activity.user_id) || [];
      
      if (userIds.length > 0) {
        const { data: profiles, error: profileError } = await supabase
          .from('profiles')
          .select('id, first_name, last_name, email')
          .in('id', userIds);

        if (!profileError && profiles) {
          return data?.map(activity => ({
            ...activity,
            profile: profiles.find(p => p.id === activity.user_id) || null
          })) || [];
        }
      }

      return data || [];
    },
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Real-time Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading activities...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !activities) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Real-time Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Unable to load activities</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'user_registration':
      case 'user_login':
        return <Users className="h-4 w-4 text-blue-500" />;
      case 'payment':
      case 'subscription':
        return <DollarSign className="h-4 w-4 text-green-500" />;
      case 'document_upload':
      case 'file_access':
        return <FileText className="h-4 w-4 text-purple-500" />;
      case 'settings_change':
      case 'admin_action':
        return <Settings className="h-4 w-4 text-orange-500" />;
      default:
        return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getActivityBadgeColor = (type: string) => {
    switch (type) {
      case 'user_registration':
      case 'user_login':
        return 'bg-blue-100 text-blue-800';
      case 'payment':
      case 'subscription':
        return 'bg-green-100 text-green-800';
      case 'document_upload':
      case 'file_access':
        return 'bg-purple-100 text-purple-800';
      case 'settings_change':
      case 'admin_action':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const activityDate = new Date(date);
    const diffInSeconds = Math.floor((now.getTime() - activityDate.getTime()) / 1000);

    if (diffInSeconds < 60) return `${diffInSeconds}s ago`;
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return activityDate.toLocaleDateString();
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Real-time Activity
          </div>
          <Badge variant="outline" className="bg-green-50 text-green-700">
            Live
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-80 overflow-y-auto">
          {activities.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">No recent activity</p>
            </div>
          ) : (
            activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg border bg-muted/50">
                <div className="mt-0.5">
                  {getActivityIcon(activity.activity_type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge className={`text-xs ${getActivityBadgeColor(activity.activity_type)}`}>
                      {activity.activity_type.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {formatTimeAgo(activity.created_at)}
                    </span>
                  </div>
                  <p className="text-sm">{activity.description}</p>
                  {activity.profile && (
                    <p className="text-xs text-muted-foreground mt-1">
                      by {activity.profile.first_name} {activity.profile.last_name}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-4 pt-4 border-t">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              Showing last 10 activities • Updates every 5 seconds
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RealTimeActivity;