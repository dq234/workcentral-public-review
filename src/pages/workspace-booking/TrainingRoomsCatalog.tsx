import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from "react-helmet-async";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  MapPin, 
  Users, 
  Clock, 
  ArrowRight,
  Calendar,
  Presentation,
  Monitor,
  Phone
} from "lucide-react";
import { MeetingRoom } from "@/types/workspace";
import { fetchMeetingRooms } from "@/services/workspace/meetingRoomService";
import { formatCurrency } from "@/services/workspaceService";
import { toast } from 'sonner';

const TrainingRoomsCatalog = () => {
  const navigate = useNavigate();
  const [trainingRooms, setTrainingRooms] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadTrainingRooms = async () => {
      try {
        setLoading(true);
        const data = await fetchMeetingRooms('training');
        setTrainingRooms(data);
      } catch (error) {
        console.error('Error loading training rooms:', error);
        toast.error('Failed to load training rooms');
      } finally {
        setLoading(false);
      }
    };

    loadTrainingRooms();
  }, []);

  const handleBookRoom = (room: MeetingRoom) => {
    navigate(`/book/${room.id}`);
  };

  const handleGeneralBooking = () => {
    const params = new URLSearchParams();
    params.set('service', 'meeting-room');
    params.set('type', 'training');
    navigate(`/workspace-booking?${params.toString()}`);
  };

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
        <title>Training Rooms | WorkCentral - Professional Training Facilities</title>
        <meta 
          name="description" 
          content="Book premium training rooms and workshop facilities. Fully equipped spaces for corporate training, workshops, seminars, and educational events." 
        />
      </Helmet>

      <div className="container mx-auto py-8 px-4">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4">Training Facilities</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            State-of-the-art training rooms perfect for workshops, seminars, corporate training, 
            and educational events. Equipped with modern presentation technology and flexible layouts.
          </p>
        </div>

        {/* Training Rooms Grid */}
        {trainingRooms.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {trainingRooms.map((room) => (
              <Card key={room.id} className="hover:shadow-lg transition-shadow">
                <div className="aspect-video bg-muted rounded-t-lg overflow-hidden">
                  <img 
                    src={room.images[0] || "/assets/images/placeholder.svg"} 
                    alt={room.room_name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{room.room_name}</CardTitle>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      Training
                    </Badge>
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
                      <span className="text-sm font-semibold">{formatCurrency(room.hourly_rate)}/hour</span>
                    </div>
                  </div>

                  {room.features.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">Key Features</h4>
                      <div className="grid grid-cols-1 gap-1">
                        {room.features.slice(0, 3).map((feature) => (
                          <div key={feature} className="flex items-center text-xs">
                            <div className="w-1.5 h-1.5 bg-primary rounded-full mr-2"></div>
                            {feature}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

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
                    {room.status === 'available' ? 'Book Training Room' : 'Currently Unavailable'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 mb-12">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Presentation className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-semibold mb-4">Training Rooms Availability</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              We're currently setting up our premium training facilities. Contact us to discuss 
              your training space requirements and get early access.
            </p>
            <Button onClick={handleGeneralBooking}>
              Request Custom Training Space
            </Button>
          </div>
        )}

        {/* Features Section */}
        <div className="bg-muted rounded-lg p-8 mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Training Room Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Monitor className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Presentation Technology</h3>
              <p className="text-sm text-muted-foreground">
                Multiple screens, projectors, and interactive whiteboards for engaging presentations
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Flexible Layouts</h3>
              <p className="text-sm text-muted-foreground">
                Theater, classroom, U-shape, or workshop configurations to suit your needs
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center mx-auto mb-4">
                <Clock className="w-6 h-6 text-primary-foreground" />
              </div>
              <h3 className="font-semibold mb-2">Full-Day Packages</h3>
              <p className="text-sm text-muted-foreground">
                Special rates for half-day and full-day training sessions with catering options
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Need a Custom Training Setup?</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Contact our team to discuss specialized training room configurations for your specific requirements.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={handleGeneralBooking} size="lg">
              <Calendar className="w-4 h-4 mr-2" />
              Book Training Space
            </Button>
            <Button variant="outline" size="lg">
              <Phone className="w-4 h-4 mr-2" />
              Call for Consultation
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingRoomsCatalog;