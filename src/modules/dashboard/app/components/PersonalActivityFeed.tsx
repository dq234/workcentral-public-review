import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  FileText, 
  Users, 
  Settings, 
  CheckCircle, 
  AlertCircle,
  Clock,
  ExternalLink
} from 'lucide-react';
import { usePersonalActivityFeed } from '@/hooks/personal/usePersonalActivityFeed';
import { formatDistanceToNow } from 'date-fns';

interface PersonalActivityFeedProps {
  className?: string;
}

export const PersonalActivityFeed: React.FC<PersonalActivityFeedProps> = ({ className }) => {
  const { activities, loading, markAsRead } = usePersonalActivityFeed();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'workspace_activity':
        return <Users className="h-4 w-4" />;
      case 'goal_progress':
        return <CheckCircle className="h-4 w-4" />;
      case 'subscription_update':
        return <AlertCircle className="h-4 w-4" />;
      case 'document_created':
      case 'document_updated':
        return <FileText className="h-4 w-4" />;
      case 'settings_changed':
        return <Settings className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'goal_progress':
        return 'text-green-600 dark:text-green-400';
      case 'workspace_activity':
        return 'text-blue-600 dark:text-blue-400';
      default:
        return 'text-muted-foreground';
    }
  };

  // Remove priority badge function since PersonalActivity doesn't have priority

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Activity Feed
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse flex items-center gap-3">
                <div className="h-8 w-8 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="dashboard-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Recent Activity
          </CardTitle>
          <p className="text-sm text-muted-foreground">Stay updated with your latest actions</p>
        </div>
        <Button variant="outline" size="sm">
          View All
        </Button>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.slice(0, 6).map((activity) => (
              <div 
                key={activity.id} 
                className="flex items-start gap-3 p-3 rounded-lg transition-all duration-200 hover:bg-muted/50"
              >
                <div className={`mt-1 ${getActivityColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium truncate">
                      {activity.title}
                    </p>
                  </div>
                  
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {activity.description}
                  </p>
                  
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}</span>
                    </div>
                    {/* Remove action URL functionality for now */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Activity Summary */}
        {activities.length > 0 && (
          <div className="mt-6 pt-4 border-t">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="dashboard-metric">
                <div className="text-lg font-bold text-primary">
                  {activities.length}
                </div>
                <p className="text-xs text-muted-foreground">Activities</p>
              </div>
              <div className="dashboard-metric">
                <div className="text-lg font-bold text-secondary">3</div>
                <p className="text-xs text-muted-foreground">This Week</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PersonalActivityFeed;