
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, MapPin, Users, Calendar as CalendarIcon } from 'lucide-react';
import { CoworkingEvent, EventRegistration } from '@/services/workspace/community/eventsService';
import { useMemberCommunity } from '@/hooks/useMemberCommunity';
import { toast } from 'sonner';

interface EventsCalendarProps {
  events: CoworkingEvent[];
  userRegistrations: (EventRegistration & { event: CoworkingEvent })[];
}

const EventsCalendar = ({ events, userRegistrations }: EventsCalendarProps) => {
  const { registerForEvent, cancelEventRegistration } = useMemberCommunity();
  const [selectedTab, setSelectedTab] = useState('upcoming');

  const isRegistered = (eventId: string) => {
    return userRegistrations.some(reg => 
      reg.event_id === eventId && 
      reg.registration_status === 'registered'
    );
  };

  const handleEventRegistration = async (eventId: string) => {
    try {
      if (isRegistered(eventId)) {
        await cancelEventRegistration(eventId);
        toast.success('Registration cancelled successfully!');
      } else {
        await registerForEvent(eventId);
        toast.success('Registered for event successfully!');
      }
    } catch (error) {
      toast.error('Failed to update registration');
      console.error('Error updating registration:', error);
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'networking':
        return 'bg-blue-100 text-blue-800';
      case 'workshop':
        return 'bg-green-100 text-green-800';
      case 'meetup':
        return 'bg-purple-100 text-purple-800';
      case 'social':
        return 'bg-pink-100 text-pink-800';
      case 'training':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const upcomingEvents = events.filter(event => 
    new Date(event.start_time) > new Date()
  );

  const registeredEvents = userRegistrations.filter(reg => 
    reg.registration_status === 'registered' &&
    new Date(reg.event.start_time) > new Date()
  );

  const EventCard = ({ event }: { event: CoworkingEvent }) => (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
            <p className="text-muted-foreground text-sm mb-3">{event.description}</p>
            
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge className={getEventTypeColor(event.event_type)}>
                {event.event_type}
              </Badge>
              {event.tags.map((tag, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>
                  {new Date(event.start_time).toLocaleDateString()} at{' '}
                  {new Date(event.start_time).toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </span>
              </div>
              
              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{event.location}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span>
                  {event.current_attendees}
                  {event.max_attendees && ` / ${event.max_attendees}`} attendees
                </span>
              </div>
            </div>
          </div>
          
          <div className="ml-4">
            {event.registration_required && (
              <Button
                variant={isRegistered(event.id) ? "outline" : "default"}
                size="sm"
                onClick={() => handleEventRegistration(event.id)}
                disabled={event.max_attendees && event.current_attendees >= event.max_attendees && !isRegistered(event.id)}
              >
                {isRegistered(event.id) ? 'Cancel' : 'Register'}
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          Community Events
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upcoming">
              Upcoming Events ({upcomingEvents.length})
            </TabsTrigger>
            <TabsTrigger value="registered">
              My Events ({registeredEvents.length})
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="upcoming" className="mt-6">
            {upcomingEvents.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Upcoming Events</h3>
                <p className="text-muted-foreground">
                  Check back later for new community events
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="registered" className="mt-6">
            {registeredEvents.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Registered Events</h3>
                <p className="text-muted-foreground">
                  Register for events to see them here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {registeredEvents.map((registration) => (
                  <EventCard key={registration.id} event={registration.event} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default EventsCalendar;
