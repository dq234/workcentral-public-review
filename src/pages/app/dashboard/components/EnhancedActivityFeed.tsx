
import React from 'react';
import { Activity, Clock } from 'lucide-react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from '@/lib/utils';

interface ActivityItem {
  id: string;
  action: string;
  timestamp: string;
  service: string;
  icon?: string;
}

interface EnhancedActivityFeedProps {
  activities: ActivityItem[];
  loading?: boolean;
}

const EnhancedActivityFeed: React.FC<EnhancedActivityFeedProps> = ({ 
  activities,
  loading = false 
}) => {
  
  const getServiceColor = (service: string) => {
    switch (service.toLowerCase()) {
      case 'business setup':
        return "bg-blue-100 text-blue-800";
      case 'virtual office':
        return "bg-purple-100 text-purple-800";
      case 'digital tools':
        return "bg-emerald-100 text-emerald-800";
      case 'recruitment':
        return "bg-amber-100 text-amber-800";
      case 'training':
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="flex flex-col items-center">
          <Clock className="animate-spin h-8 w-8 mb-4 text-primary" />
          <p>Loading activity feed...</p>
        </div>
      </div>
    );
  }

  if (!activities || activities.length === 0) {
    return (
      <div className="text-center py-8 border rounded-xl bg-muted/10">
        <Activity className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
        <h3 className="text-lg font-medium mb-1">No Recent Activity</h3>
        <p className="text-muted-foreground mb-4">Your recent activities will appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity, index) => (
        <Card 
          key={activity.id || index} 
          className={cn(
            "overflow-hidden border-border/50",
            "animate-fade-in transition-all duration-300 hover:shadow-sm"
          )}
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-primary/10 p-2 mt-0.5">
                <Activity className="h-4 w-4 text-primary" />
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-medium text-sm">{activity.action}</h3>
                  <Badge variant="outline" className={cn("text-xs font-normal px-2 py-0.5 rounded-full", getServiceColor(activity.service))}>
                    {activity.service}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{activity.timestamp}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default EnhancedActivityFeed;
