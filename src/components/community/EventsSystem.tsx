import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Calendar,
  Clock,
  MapPin,
  Users,
  Plus,
  Filter,
  Search,
  Video,
  Globe,
  Building,
  Star,
  ExternalLink
} from 'lucide-react';
import { CommunityService, BusinessEvent } from '@/lib/community';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface EventsSystemProps {
  currentUserId: string;
  className?: string;
}

export function EventsSystem({ currentUserId, className = '' }: EventsSystemProps) {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('upcoming');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterFormat, setFilterFormat] = useState('all');
  
  const [events, setEvents] = useState<BusinessEvent[]>([]);
  const [registeredEvents, setRegisteredEvents] = useState<BusinessEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  
  // Event creation form state
  const [newEvent, setNewEvent] = useState({
    title: '',
    description: '',
    type: 'networking' as BusinessEvent['type'],
    format: 'online' as BusinessEvent['format'],
    startDate: '',
    endDate: '',
    venue: '',
    address: '',
    city: '',
    country: '',
    capacity: 50,
    memberPrice: 0,
    guestPrice: 0,
    free: true,
    tags: [] as string[]
  });

  useEffect(() => {
    loadEventsData();
  }, []);

  const loadEventsData = async () => {
    setIsLoading(true);
    try {
      const eventsResult = await CommunityService.getEvents({ limit: 100 });
      setEvents(eventsResult.events);
      
      // Filter registered events (this would come from user's registration data)
      const userRegistrations = eventsResult.events.filter(event => 
        Math.random() > 0.7 // Mock registration data
      );
      setRegisteredEvents(userRegistrations);
    } catch (error) {
      console.error('Failed to load events data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateEvent = async () => {
    try {
      const eventData = {
        ...newEvent,
        organizer: { id: currentUserId, name: 'Current User', type: 'member' as const },
        schedule: {
          startDate: new Date(newEvent.startDate),
          endDate: new Date(newEvent.endDate),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          duration: 60 // Default 1 hour
        },
        location: newEvent.format !== 'online' ? {
          venue: newEvent.venue,
          address: newEvent.address,
          city: newEvent.city,
          country: newEvent.country
        } : undefined,
        pricing: {
          free: newEvent.free,
          memberPrice: newEvent.free ? undefined : newEvent.memberPrice,
          guestPrice: newEvent.free ? undefined : newEvent.guestPrice,
          currency: 'USD'
        },
        requirements: {},
        status: 'draft' as const,
        featured: false,
        resources: {}
      };

      const eventId = await CommunityService.createEvent(eventData);
      if (eventId) {
        setShowCreateDialog(false);
        loadEventsData();
        // Reset form
        setNewEvent({
          title: '',
          description: '',
          type: 'networking',
          format: 'online',
          startDate: '',
          endDate: '',
          venue: '',
          address: '',
          city: '',
          country: '',
          capacity: 50,
          memberPrice: 0,
          guestPrice: 0,
          free: true,
          tags: []
        });
      }
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const handleRegisterForEvent = async (eventId: string) => {
    try {
      await CommunityService.registerForEvent(eventId, currentUserId);
      loadEventsData();
    } catch (error) {
      console.error('Failed to register for event:', error);
    }
  };

  const getEventTypeColor = (type: BusinessEvent['type']) => {
    switch (type) {
      case 'networking': return 'bg-green-500';
      case 'workshop': return 'bg-blue-500';
      case 'conference': return 'bg-purple-500';
      case 'webinar': return 'bg-orange-500';
      case 'masterclass': return 'bg-red-500';
      case 'pitch': return 'bg-yellow-500';
      case 'social': return 'bg-pink-500';
      default: return 'bg-gray-500';
    }
  };

  const getEventStatusColor = (status: BusinessEvent['status']) => {
    switch (status) {
      case 'live': return 'bg-red-500 text-white';
      case 'published': return 'bg-green-500 text-white';
      case 'completed': return 'bg-gray-500 text-white';
      case 'cancelled': return 'bg-red-600 text-white';
      default: return 'bg-yellow-500 text-black';
    }
  };

  const isEventLive = (event: BusinessEvent) => {
    const now = new Date();
    return now >= event.schedule.startDate && now <= event.schedule.endDate;
  };

  const isEventUpcoming = (event: BusinessEvent) => {
    return new Date() < event.schedule.startDate;
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = filterType === 'all' || event.type === filterType;
    const matchesFormat = filterFormat === 'all' || event.format === filterFormat;
    
    return matchesSearch && matchesType && matchesFormat;
  });

  const upcomingEvents = filteredEvents.filter(isEventUpcoming);
  const liveEvents = filteredEvents.filter(isEventLive);
  const pastEvents = filteredEvents.filter(event => new Date() > event.schedule.endDate);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading events...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Business Events</h1>
          <p className="text-muted-foreground mt-1">
            Discover, attend, and host professional events in the WorkCentral ecosystem
          </p>
        </div>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Event
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Event</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Event Title</label>
                  <Input
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({...newEvent, title: e.target.value})}
                    placeholder="Monthly Networking Mixer"
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Event Type</label>
                  <Select value={newEvent.type} onValueChange={(value: any) => setNewEvent({...newEvent, type: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="networking">Networking</SelectItem>
                      <SelectItem value="workshop">Workshop</SelectItem>
                      <SelectItem value="conference">Conference</SelectItem>
                      <SelectItem value="webinar">Webinar</SelectItem>
                      <SelectItem value="masterclass">Masterclass</SelectItem>
                      <SelectItem value="pitch">Pitch Event</SelectItem>
                      <SelectItem value="social">Social Event</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Description</label>
                <Textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({...newEvent, description: e.target.value})}
                  placeholder="Describe your event..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Format</label>
                  <Select value={newEvent.format} onValueChange={(value: any) => setNewEvent({...newEvent, format: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                      <SelectItem value="in_person">In Person</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Capacity</label>
                  <Input
                    type="number"
                    value={newEvent.capacity}
                    onChange={(e) => setNewEvent({...newEvent, capacity: parseInt(e.target.value)})}
                    placeholder="50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Start Date & Time</label>
                  <Input
                    type="datetime-local"
                    value={newEvent.startDate}
                    onChange={(e) => setNewEvent({...newEvent, startDate: e.target.value})}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">End Date & Time</label>
                  <Input
                    type="datetime-local"
                    value={newEvent.endDate}
                    onChange={(e) => setNewEvent({...newEvent, endDate: e.target.value})}
                  />
                </div>
              </div>

              {newEvent.format !== 'online' && (
                <div className="space-y-4">
                  <h4 className="font-medium">Location Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Venue Name</label>
                      <Input
                        value={newEvent.venue}
                        onChange={(e) => setNewEvent({...newEvent, venue: e.target.value})}
                        placeholder="WorkCentral Hub"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Address</label>
                      <Input
                        value={newEvent.address}
                        onChange={(e) => setNewEvent({...newEvent, address: e.target.value})}
                        placeholder="123 Business St"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">City</label>
                      <Input
                        value={newEvent.city}
                        onChange={(e) => setNewEvent({...newEvent, city: e.target.value})}
                        placeholder="New York"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Country</label>
                      <Input
                        value={newEvent.country}
                        onChange={(e) => setNewEvent({...newEvent, country: e.target.value})}
                        placeholder="United States"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="free-event"
                    checked={newEvent.free}
                    onChange={(e) => setNewEvent({...newEvent, free: e.target.checked})}
                  />
                  <label htmlFor="free-event" className="text-sm font-medium">Free Event</label>
                </div>

                {!newEvent.free && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium mb-2 block">Member Price</label>
                      <Input
                        type="number"
                        value={newEvent.memberPrice}
                        onChange={(e) => setNewEvent({...newEvent, memberPrice: parseFloat(e.target.value)})}
                        placeholder="25.00"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-medium mb-2 block">Guest Price</label>
                      <Input
                        type="number"
                        value={newEvent.guestPrice}
                        onChange={(e) => setNewEvent({...newEvent, guestPrice: parseFloat(e.target.value)})}
                        placeholder="50.00"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleCreateEvent} className="flex-1">
                  Create Event
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Live Events Banner */}
      {liveEvents.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
              <div className="flex-1">
                <h3 className="font-semibold text-red-700">Live Events Now</h3>
                <p className="text-sm text-red-600">
                  {liveEvents.length} event{liveEvents.length === 1 ? '' : 's'} happening right now
                </p>
              </div>
              <Button variant="outline" size="sm" className="border-red-300 text-red-700 hover:bg-red-100">
                View Live
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Event Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Event Types</SelectItem>
                <SelectItem value="networking">Networking</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="conference">Conference</SelectItem>
                <SelectItem value="webinar">Webinar</SelectItem>
                <SelectItem value="masterclass">Masterclass</SelectItem>
                <SelectItem value="pitch">Pitch Event</SelectItem>
                <SelectItem value="social">Social Event</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterFormat} onValueChange={setFilterFormat}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="All Formats" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Formats</SelectItem>
                <SelectItem value="online">Online</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="in_person">In Person</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Events Grid */}
      <div className="space-y-6">
        {/* Upcoming Events */}
        {upcomingEvents.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Upcoming Events</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {upcomingEvents.map((event) => (
                <Card key={event.id} className="hover:shadow-lg transition-all duration-200">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Event Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={`text-white text-xs ${getEventTypeColor(event.type)}`}>
                              {event.type}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {event.format === 'online' ? <Globe className="w-3 h-3 mr-1" /> : 
                               event.format === 'hybrid' ? <Video className="w-3 h-3 mr-1" /> :
                               <Building className="w-3 h-3 mr-1" />}
                              {event.format}
                            </Badge>
                            {event.featured && <Badge variant="secondary" className="text-xs">
                              <Star className="w-3 h-3 mr-1" />
                              Featured
                            </Badge>}
                          </div>
                          <h3 className="font-semibold text-lg line-clamp-2">{event.title}</h3>
                        </div>
                        {isEventLive(event) && (
                          <Badge className="bg-red-500 text-white">
                            LIVE
                          </Badge>
                        )}
                      </div>

                      {/* Event Description */}
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {event.description}
                      </p>

                      {/* Event Details */}
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          <span>{event.schedule.startDate.toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>{event.schedule.startDate.toLocaleTimeString()} - {event.schedule.endDate.toLocaleTimeString()}</span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span>
                            {event.location?.venue || event.location?.city || 'Online Event'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Users className="w-4 h-4" />
                          <span>
                            {event.capacity.registered}/{event.capacity.total} registered
                          </span>
                        </div>
                      </div>

                      {/* Event Tags */}
                      {event.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {event.tags.slice(0, 3).map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {event.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs">
                              +{event.tags.length - 3}
                            </Badge>
                          )}
                        </div>
                      )}

                      {/* Price and Action */}
                      <div className="flex items-center justify-between pt-4 border-t">
                        <div>
                          {event.pricing.free ? (
                            <Badge variant="secondary">Free</Badge>
                          ) : (
                            <div className="space-y-1">
                              <div className="text-sm font-semibold">
                                {formatPrice(event.pricing.memberPrice || 0, event.pricing.currency as any)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Members • Guests: {formatPrice(event.pricing.guestPrice || 0, event.pricing.currency as any)}
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <Button 
                          size="sm"
                          onClick={() => handleRegisterForEvent(event.id)}
                          disabled={event.capacity.registered >= event.capacity.total}
                        >
                          {isEventLive(event) ? (
                            <>
                              <ExternalLink className="w-4 h-4 mr-1" />
                              Join Now
                            </>
                          ) : event.capacity.registered >= event.capacity.total ? (
                            'Full'
                          ) : (
                            'Register'
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Past Events</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {pastEvents.slice(0, 6).map((event) => (
                <Card key={event.id} className="opacity-75 hover:opacity-100 transition-opacity">
                  <CardContent className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Badge className={`text-white text-xs ${getEventTypeColor(event.type)}`}>
                          {event.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">Completed</Badge>
                      </div>
                      
                      <h3 className="font-semibold line-clamp-2">{event.title}</h3>
                      
                      <div className="text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          <span>{event.schedule.startDate.toLocaleDateString()}</span>
                        </div>
                      </div>

                      <Button variant="outline" size="sm" className="w-full">
                        View Recording
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EventsSystem;