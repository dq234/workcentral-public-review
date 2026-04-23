
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  Users, 
  Video, 
  Plus,
  Play,
  Download
} from 'lucide-react';
import { Workshop, WorkshopAttendance } from '@/types/lms-enhanced';

interface WorkshopSchedulerViewProps {
  courseId?: string;
  enrollmentId?: string;
  userId: string;
  isInstructor?: boolean;
}

const WorkshopSchedulerView: React.FC<WorkshopSchedulerViewProps> = ({
  courseId,
  enrollmentId,
  userId,
  isInstructor = false
}) => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [userAttendance, setUserAttendance] = useState<WorkshopAttendance[]>([]);
  const [loading, setLoading] = useState(true);

  // Workshops and attendance populated when API is connected
  useEffect(() => {
    setTimeout(() => {
      setWorkshops([]);
      setUserAttendance([]);
      setLoading(false);
    }, 300);
  }, [courseId, userId, enrollmentId]);

  const handleRegisterWorkshop = async (workshopId: string) => {
    // In real implementation, this would make an API call
    console.log('Registering for workshop:', workshopId);
    
    const newAttendance: WorkshopAttendance = {
      id: Date.now().toString(),
      workshop_id: workshopId,
      user_id: userId,
      enrollment_id: enrollmentId,
      status: 'registered',
      created_at: new Date().toISOString()
    };

    setUserAttendance(prev => [...prev, newAttendance]);
  };

  const handleJoinWorkshop = (workshop: Workshop) => {
    if (workshop.meeting_link) {
      window.open(workshop.meeting_link, '_blank');
    }
  };

  const getUserAttendanceStatus = (workshopId: string): WorkshopAttendance | undefined => {
    return userAttendance.find(attendance => attendance.workshop_id === workshopId);
  };

  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (workshop: Workshop, attendance?: WorkshopAttendance) => {
    if (workshop.status === 'completed') {
      return <Badge variant="secondary">Completed</Badge>;
    }
    
    if (workshop.status === 'live') {
      return <Badge variant="destructive">Live Now</Badge>;
    }

    if (attendance) {
      return <Badge variant="default">Registered</Badge>;
    }

    if (workshop.status === 'scheduled') {
      return <Badge variant="outline">Scheduled</Badge>;
    }

    return <Badge variant="secondary">{workshop.status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const upcomingWorkshops = workshops.filter(w => w.status === 'scheduled' || w.status === 'live');
  const pastWorkshops = workshops.filter(w => w.status === 'completed');

  return (
    <div className="space-y-6">
      {isInstructor && (
        <div className="flex justify-end">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Workshop
          </Button>
        </div>
      )}

      {/* Upcoming Workshops */}
      <div>
        <h3 className="text-lg font-semibold mb-4">Upcoming Workshops</h3>
        {upcomingWorkshops.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No upcoming workshops scheduled</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {upcomingWorkshops.map((workshop) => {
              const attendance = getUserAttendanceStatus(workshop.id);
              return (
                <Card key={workshop.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle>{workshop.title}</CardTitle>
                        <CardDescription>{workshop.description}</CardDescription>
                      </div>
                      {getStatusBadge(workshop, attendance)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDateTime(workshop.scheduled_at)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4" />
                        <span>{workshop.duration_minutes} minutes</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Users className="h-4 w-4" />
                        <span>
                          {workshop.max_attendees ? `Max ${workshop.max_attendees} attendees` : 'Unlimited'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Video className="h-4 w-4" />
                        <span className="capitalize">{workshop.meeting_platform}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {workshop.status === 'live' ? (
                        <Button onClick={() => handleJoinWorkshop(workshop)} className="bg-red-600 hover:bg-red-700">
                          <Play className="h-4 w-4 mr-2" />
                          Join Live Session
                        </Button>
                      ) : attendance ? (
                        <Button 
                          variant="outline" 
                          onClick={() => handleJoinWorkshop(workshop)}
                          disabled={!workshop.meeting_link}
                        >
                          <Video className="h-4 w-4 mr-2" />
                          Join at Scheduled Time
                        </Button>
                      ) : (
                        <Button onClick={() => handleRegisterWorkshop(workshop.id)}>
                          <Plus className="h-4 w-4 mr-2" />
                          Register
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Past Workshops */}
      {pastWorkshops.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Past Workshops</h3>
          <div className="grid gap-4">
            {pastWorkshops.map((workshop) => {
              const attendance = getUserAttendanceStatus(workshop.id);
              return (
                <Card key={workshop.id} className="opacity-80">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <CardTitle>{workshop.title}</CardTitle>
                        <CardDescription>{workshop.description}</CardDescription>
                      </div>
                      {getStatusBadge(workshop, attendance)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDateTime(workshop.scheduled_at)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4" />
                        <span>{workshop.duration_minutes} minutes</span>
                      </div>
                    </div>

                    {workshop.recording_url && (
                      <div className="flex gap-2">
                        <Button variant="outline" onClick={() => window.open(workshop.recording_url, '_blank')}>
                          <Download className="h-4 w-4 mr-2" />
                          Watch Recording
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkshopSchedulerView;
