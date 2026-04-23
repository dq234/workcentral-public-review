import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Calendar,
  Clock,
  Plus,
  Check,
  ExternalLink,
  Users,
  MapPin,
  Mic,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  duration: number;
  attendees: string[];
  location?: string;
  type: 'meeting' | 'call' | 'event' | 'reminder';
  isVoiceCreated: boolean;
}

const CalendarSync: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: '1',
      title: 'Team Standup',
      date: new Date(Date.now() + 86400000), // Tomorrow
      duration: 30,
      attendees: ['John', 'Sarah', 'Mike'],
      location: 'Conference Room A',
      type: 'meeting',
      isVoiceCreated: false
    },
    {
      id: '2',
      title: 'Client Call with ABC Corp',
      date: new Date(Date.now() + 172800000), // Day after tomorrow
      duration: 60,
      attendees: ['Jane Smith', 'Bob Johnson'],
      type: 'call',
      isVoiceCreated: true
    },
    {
      id: '3',
      title: 'Project Review',
      date: new Date(Date.now() + 259200000), // 3 days from now
      duration: 90,
      attendees: ['Team Alpha', 'Manager'],
      type: 'meeting',
      isVoiceCreated: true
    }
  ]);

  const [newEventText, setNewEventText] = useState('');
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);

  const createEventFromText = () => {
    if (!newEventText.trim()) return;

    setIsCreatingEvent(true);
    
    // Simulate AI parsing
    setTimeout(() => {
      const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        title: newEventText,
        date: new Date(Date.now() + 86400000),
        duration: 60,
        attendees: [],
        type: 'meeting',
        isVoiceCreated: true
      };

      setEvents(prev => [...prev, newEvent].sort((a, b) => a.date.getTime() - b.date.getTime()));
      setNewEventText('');
      setIsCreatingEvent(false);
      
      toast.success("Event created", {
        description: "Added to your calendar with AI assistance"
      });
    }, 1500);
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'call': return '📞';
      case 'meeting': return '🤝';
      case 'event': return '📅';
      case 'reminder': return '⏰';
      default: return '📅';
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'call': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      case 'meeting': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'event': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400';
      case 'reminder': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    }
  };

  const upcomingEvents = events.filter(event => event.date > new Date()).slice(0, 5);
  const voiceCreatedCount = events.filter(event => event.isVoiceCreated).length;

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {upcomingEvents.length} upcoming events
        </span>
        <Badge variant="outline" className="text-xs">
          <Mic className="h-3 w-3 mr-1" />
          {voiceCreatedCount} voice-created
        </Badge>
      </div>

      {/* Quick Create */}
      <div className="flex gap-2">
        <Input
          placeholder="Say or type: 'Meeting with John tomorrow at 2 PM'..."
          value={newEventText}
          onChange={(e) => setNewEventText(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && createEventFromText()}
          className="premium-input"
          disabled={isCreatingEvent}
        />
        <Button 
          onClick={createEventFromText} 
          disabled={!newEventText.trim() || isCreatingEvent}
          className="premium-button"
        >
          {isCreatingEvent ? (
            <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Upcoming Events */}
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {upcomingEvents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No upcoming events</p>
          </div>
        ) : (
          upcomingEvents.map(event => (
            <Card key={event.id} className="p-3 hover-card">
              <CardContent className="p-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="text-2xl mt-0.5">
                      {getEventTypeIcon(event.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-sm">{event.title}</h4>
                        {event.isVoiceCreated && (
                          <Badge variant="outline" className="text-xs">
                            <Mic className="h-3 w-3 mr-1" />
                            Voice
                          </Badge>
                        )}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {event.date.toLocaleDateString()} at {event.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </div>
                        
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {event.duration} minutes
                        </div>
                        
                        {event.attendees.length > 0 && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Users className="h-3 w-3" />
                            {event.attendees.join(', ')}
                          </div>
                        )}
                        
                        {event.location && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <MapPin className="h-3 w-3" />
                            {event.location}
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-2">
                        <Badge className={getEventTypeColor(event.type)}>
                          {event.type}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Voice Commands Examples */}
      <Card className="bg-muted/30">
        <CardContent className="p-3">
          <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Try voice commands:
          </h4>
          <div className="text-xs text-muted-foreground space-y-1">
            <p>• "Schedule a meeting with Sarah tomorrow at 3 PM"</p>
            <p>• "Block 2 hours for project work on Friday"</p>
            <p>• "Remind me to call the client in 30 minutes"</p>
            <p>• "Move my 2 PM meeting to 3 PM"</p>
          </div>
        </CardContent>
      </Card>

      {/* Calendar Integration Status */}
      <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg border border-primary/20">
        <div className="flex items-center gap-2">
          <Check className="h-4 w-4 text-green-500" />
          <span className="text-sm font-medium">Google Calendar Connected</span>
        </div>
        <Button variant="ghost" size="sm" className="text-xs">
          <ExternalLink className="h-3 w-3 mr-1" />
          Manage
        </Button>
      </div>
    </div>
  );
};

export default CalendarSync;