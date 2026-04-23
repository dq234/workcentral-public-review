
import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ContactActivity } from '../types';
import { Calendar, Mail, Phone, Edit, MessageSquare, Clock } from 'lucide-react';

interface ActivityTimelineProps {
  activities: ContactActivity[];
  contactName?: string;
}

const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities, contactName }) => {
  const getActivityIcon = (action: string) => {
    if (action.includes('email') || action.includes('Email')) return <Mail className="h-5 w-5 text-primary" />;
    if (action.includes('call') || action.includes('Call')) return <Phone className="h-5 w-5 text-primary" />;
    if (action.includes('meeting') || action.includes('Meeting')) return <Calendar className="h-5 w-5 text-primary" />;
    if (action.includes('note') || action.includes('Note')) return <Edit className="h-5 w-5 text-primary" />;
    if (action.includes('message') || action.includes('Message')) return <MessageSquare className="h-5 w-5 text-primary" />;
    return <Clock className="h-5 w-5 text-primary" />;
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {contactName ? `${contactName}'s Activity Timeline` : 'Activity Timeline'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length > 0 ? (
          <div className="relative space-y-8">
            {/* Timeline vertical line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-muted"></div>
            
            {activities.map((activity, index) => (
              <div key={activity.id || index} className="relative flex items-start">
                {/* Activity Icon */}
                <div className="absolute left-0 rounded-full bg-primary/10 p-2">
                  {getActivityIcon(activity.action)}
                </div>
                
                {/* Activity Content */}
                <div className="ml-12 space-y-1">
                  <p className="text-sm font-medium">{activity.action}</p>
                  {activity.details && (
                    <p className="text-sm text-muted-foreground">{activity.details}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{formatDate(activity.date)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <p>No activities recorded yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ActivityTimeline;
