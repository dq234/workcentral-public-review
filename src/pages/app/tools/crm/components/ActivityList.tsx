
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Mail, Phone } from 'lucide-react';

interface ActivityListProps {
  limit?: number;
}

const ActivityList: React.FC<ActivityListProps> = ({ limit = 5 }) => {
  const activityIcons = [
    <Phone className="h-4 w-4" />,
    <Mail className="h-4 w-4" />,
    <Calendar className="h-4 w-4" />
  ];

  const activityTypes = ["Call", "Email", "Meeting"];

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium">Recent Activities</CardTitle>
      </CardHeader>
      <CardContent>
        {Array.from({ length: limit }).map((_, i) => {
          const iconIndex = i % activityIcons.length;
          return (
            <div key={i} className="mb-4 last:mb-0">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 mt-0.5">
                  {activityIcons[iconIndex]}
                </div>
                <div>
                  <div className="font-medium flex items-center">
                    <span>{activityTypes[iconIndex]}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {i < 2 ? 'Today' : i < 4 ? 'Yesterday' : '3 days ago'}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {activityTypes[iconIndex] === "Call" 
                      ? "Call with Client " + (i + 1) 
                      : activityTypes[iconIndex] === "Email" 
                        ? "Email sent to Customer " + (i + 1)
                        : "Meeting scheduled with Prospect " + (i + 1)
                    }
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {new Date(Date.now() - i * 3600000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
};

export default ActivityList;
