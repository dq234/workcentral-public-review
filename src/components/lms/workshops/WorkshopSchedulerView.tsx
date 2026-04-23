
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, Users, Video } from 'lucide-react';
import { LiveWorkshopIntegration } from './LiveWorkshopIntegration';

export interface WorkshopSchedulerViewProps {
  userId: string;
  isInstructor: boolean;
}

const WorkshopSchedulerView: React.FC<WorkshopSchedulerViewProps> = ({ 
  userId, 
  isInstructor 
}) => {
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock workshop data
    setWorkshops([
      {
        id: '1',
        title: 'Introduction to React',
        date: '2024-01-15',
        time: '10:00 AM',
        duration: 60,
        instructor: 'John Doe',
        attendees: 25,
        maxAttendees: 30,
        status: 'scheduled'
      },
      {
        id: '2',
        title: 'Advanced TypeScript',
        date: '2024-01-18',
        time: '2:00 PM',
        duration: 90,
        instructor: 'Jane Smith',
        attendees: 18,
        maxAttendees: 20,
        status: 'live'
      }
    ]);
    setLoading(false);
  }, [userId]);

  if (loading) {
    return <div className="p-6">Loading workshops...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Workshop Schedule</h2>
        {isInstructor && (
          <Button>Schedule New Workshop</Button>
        )}
      </div>

      <div className="grid gap-4">
        {workshops.map((workshop: any) => (
          <Card key={workshop.id}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{workshop.title}</CardTitle>
                  <CardDescription className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {workshop.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {workshop.time}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {workshop.attendees}/{workshop.maxAttendees}
                    </span>
                  </CardDescription>
                </div>
                <Badge variant={workshop.status === 'live' ? 'default' : 'secondary'}>
                  {workshop.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <span>Instructor: {workshop.instructor}</span>
                <div className="flex gap-2">
                  {workshop.status === 'live' && (
                    <Button
                      asChild
                      size="sm"
                      className="gap-2"
                      aria-label={`Join live workshop: ${workshop.title}`}
                      title={`Join live workshop: ${workshop.title}`}
                    >
                      <a
                        href={workshop.meeting_link || '#'}
                        target={workshop.meeting_link ? '_blank' : undefined}
                        rel={workshop.meeting_link ? 'noopener noreferrer' : undefined}
                      >
                        <Video className="h-4 w-4" />
                        <span>Join Live</span>
                      </a>
                    </Button>
                  )}
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <LiveWorkshopIntegration />
    </div>
  );
};

export default WorkshopSchedulerView;
