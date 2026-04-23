
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock } from 'lucide-react';

interface Activity {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  status?: string;
}

interface ActivityFeedProps {
  activities: Activity[];
  expanded?: boolean;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({ 
  activities = [], 
  expanded = false 
}) => {
  const displayActivities = expanded ? activities : activities.slice(0, 5);

  if (activities.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p>No recent activity</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {displayActivities.map((activity) => (
        <Card key={activity.id} className="p-3">
          <CardContent className="p-0">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-medium text-sm">{activity.title}</h4>
                  {activity.status && (
                    <Badge variant="secondary" className="text-xs">
                      {activity.status}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-gray-600 mb-2">{activity.description}</p>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Clock className="h-3 w-3" />
                  {new Date(activity.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
      {!expanded && activities.length > 5 && (
        <p className="text-sm text-gray-500 text-center">
          And {activities.length - 5} more activities...
        </p>
      )}
    </div>
  );
};
