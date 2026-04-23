import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Users, 
  Clock, 
  ArrowRight,
  Filter,
  Calendar
} from "lucide-react";
import { MeetingRoom } from "@/types/workspace";
import { fetchMeetingRooms } from "@/services/workspace/meetingRoomService";
import { formatCurrency } from "@/services/workspaceService";
import { toast } from 'sonner';

const MeetingRoomsCatalog = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);
  const [trainingRooms, setTrainingRooms] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('meeting');

  const filter = searchParams.get('filter');

  useEffect(() => {
    const loadRooms = async () => {
      try {
        setLoading(true);
        
        // Fetch meeting rooms and training rooms
        const [meetingData, trainingData] = await Promise.all([
          fetchMeetingRooms('meeting'),
          fetchMeetingRooms('training')
        ]);
        
        setMeetingRooms(meetingData);
        setTrainingRooms(trainingData);
        
        // Set active tab based on filter
        if (filter === 'training') {
          setActiveTab('training');
        } else if (filter === 'boardroom' || filter === 'conference') {
          setActiveTab('meeting');
        }
        
      } catch (error) {
        console.error('Error loading rooms:', error);
        toast.error('Failed to load rooms');
      } finally {
        setLoading(false);
      }
    };

    loadRooms();
  }, [filter]);

  const handleBookRoom = (room: MeetingRoom) => {
    navigate(`/book/${room.id}`);
  };

  const handleBookingWizard = (roomType: 'meeting' | 'training') => {
    const params = new URLSearchParams();
    params.set('service', 'meeting-room');
    params.set('type', roomType);
    navigate(`/workspace-booking?${params.toString()}`);
  };

  const RoomCard = ({ room }: { room: MeetingRoom }) => (
    <Card key={room.id} className="hover:shadow-lg transition-shadow">
      <div className="aspect-video bg-muted rounded-t-lg overflow-hidden">
        <img 
          src={room.images[0] || "/lovable-uploads/placeholder.svg"} 
          alt={room.room_name}
          className="w-full h-full object-cover"
        />
      </div>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl">{room.room_name}</CardTitle>
          {room.status === 'available' && (
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              Available
            </Badge>
          )}
        </div>
        <div className="flex items-center text-muted-foreground">
          <MapPin className="w-4 h-4 mr-2" />
          <span>{room.location_name}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-muted-foreground">{room.description}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-2 text-gray-500" />
            <span className="text-sm">Up to {room.capacity} people</span>
          </div>
          <div className="flex items-center">
            <Clock className="w-4 h-4 mr-2 text-gray-500" />
            <span className="text-sm">{formatCurrency(room.hourly_rate)}/hour</span>
          </div>
        </div>

        {room.amenities.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Amenities</h4>
            <div className="flex flex-wrap gap-1">
              {room.amenities.slice(0, 3).map((amenity) => (
                <Badge key={amenity} variant="outline" className="text-xs">
                  {amenity}
                </Badge>
              ))}
              {room.amenities.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{room.amenities.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}
        
        <Button 
          className="w-full"
          onClick={() => handleBookRoom(room)}
          disabled={room.status !== 'available'}
        >
          <Calendar className="w-4 h-4 mr-2" />
          {room.status === 'available' ? 'Book This Room' : 'Currently Unavailable'}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Meeting & Training Rooms | WorkCentral - Book Professional Spaces</title>
        <meta 
          name="description" 
          content="Browse and book premium meeting rooms and training facilities. Fully equipped spaces for business meetings, workshops, and corporate events." 
        />
      </Helmet>

      <div className="container mx-auto py-8 px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Meeting & Training Rooms</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Professional meeting spaces and training facilities equipped with modern technology 
            for successful business meetings, workshops, and corporate events.
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
            <TabsTrigger value="meeting">Meeting Rooms</TabsTrigger>
            <TabsTrigger value="training">Training Rooms</TabsTrigger>
          </TabsList>

          <TabsContent value="meeting" className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Available Meeting Rooms</h2>
              <Button 
                variant="outline" 
                onClick={() => handleBookingWizard('meeting')}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Advanced Booking
              </Button>
            </div>

            {meetingRooms.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {meetingRooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold mb-4">No Meeting Rooms Available</h3>
                <p className="text-muted-foreground mb-6">
                  We're currently updating our meeting room inventory. Please check back soon.
                </p>
                <Button onClick={() => handleBookingWizard('meeting')}>
                  Request Custom Meeting Space
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="training" className="space-y-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Available Training Rooms</h2>
              <Button 
                variant="outline" 
                onClick={() => handleBookingWizard('training')}
                className="flex items-center gap-2"
              >
                <Filter className="w-4 h-4" />
                Advanced Booking
              </Button>
            </div>

            {trainingRooms.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {trainingRooms.map((room) => (
                  <RoomCard key={room.id} room={room} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <h3 className="text-xl font-semibold mb-4">No Training Rooms Available</h3>
                <p className="text-muted-foreground mb-6">
                  We're currently updating our training room inventory. Please check back soon.
                </p>
                <Button onClick={() => handleBookingWizard('training')}>
                  Request Custom Training Space
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
          <Card className="text-center p-6">
            <MapPin className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">5+</div>
            <div className="text-sm text-muted-foreground">Locations</div>
          </Card>
          <Card className="text-center p-6">
            <Users className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">{meetingRooms.length + trainingRooms.length}</div>
            <div className="text-sm text-muted-foreground">Available Rooms</div>
          </Card>
          <Card className="text-center p-6">
            <Clock className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">24/7</div>
            <div className="text-sm text-muted-foreground">Booking System</div>
          </Card>
          <Card className="text-center p-6">
            <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
            <div className="text-2xl font-bold">Instant</div>
            <div className="text-sm text-muted-foreground">Confirmation</div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default MeetingRoomsCatalog;