
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { File, Building2, UserPlus, Calendar, ActivityIcon, Clock, ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from 'date-fns';

interface ActivityItem {
  id: string;
  action: string;
  timestamp: string;
  service: string;
  icon: 'document' | 'office' | 'user' | 'calendar' | 'default';
}

interface ActivityTimelineProps {
  activities: ActivityItem[];
}

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
  // Function to get the appropriate icon based on the type
  const getIcon = (type: string) => {
    switch (type) {
      case 'document':
        return <File className="h-4 w-4 text-blue-500" />;
      case 'office':
        return <Building2 className="h-4 w-4 text-green-500" />;
      case 'user':
        return <UserPlus className="h-4 w-4 text-purple-500" />;
      case 'calendar':
        return <Calendar className="h-4 w-4 text-amber-500" />;
      default:
        return <ActivityIcon className="h-4 w-4 text-gray-500" />;
    }
  };

  // Function to format timestamp to a relative time (e.g., '2 hours ago')
  const formatTimestamp = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
    } catch (error) {
      return timestamp;
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-medium">Recent Activity</CardTitle>
        {activities.length > 0 && (
          <Button variant="ghost" size="sm" className="text-xs h-7 px-2">
            <span>View All</span>
            <ArrowRight className="ml-1 h-3 w-3" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[240px] pr-4">
          {activities.length > 0 ? (
            <div className="relative space-y-4">
              {/* Timeline line */}
              <div className="absolute top-0 bottom-0 left-4 w-0.5 bg-gray-200 dark:bg-gray-700 z-0" />
              
              {activities.map((activity) => (
                <div key={activity.id} className="relative z-10 flex items-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-card border-2 border-background shadow-sm">
                    {getIcon(activity.icon)}
                  </div>
                  <div className="ml-4 space-y-1">
                    <div className="flex items-center">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <span className="ml-2 inline-flex items-center rounded-full bg-gray-100 dark:bg-gray-800 px-2 py-0.5 text-xs font-medium">
                        {activity.service}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="mr-1 h-3 w-3" />
                      {formatTimestamp(activity.timestamp)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-8">
              <ActivityIcon className="h-10 w-10 mb-4 text-muted-foreground opacity-40" />
              <p className="text-sm text-muted-foreground">No recent activity</p>
              <p className="text-xs text-muted-foreground mt-1">Your activities will appear here</p>
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default ActivityTimeline;
