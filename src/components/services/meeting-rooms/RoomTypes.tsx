
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Presentation, Calendar, ArrowRight, Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { MeetingRoom } from '@/types/workspace';
import { fetchMeetingRooms } from '@/services/workspace/meetingRoomService';
import { formatCurrency } from '@/services/workspaceService';

const RoomTypes = () => {
  const navigate = useNavigate();
  const [meetingRooms, setMeetingRooms] = useState<MeetingRoom[]>([]);
  const [trainingRooms, setTrainingRooms] = useState<MeetingRoom[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadRooms = async () => {
      try {
        const [meetingData, trainingData] = await Promise.all([
          fetchMeetingRooms('meeting'),
          fetchMeetingRooms('training')
        ]);
        setMeetingRooms(meetingData);
        setTrainingRooms(trainingData);
      } catch (error) {
        console.error('Error loading rooms:', error);
      } finally {
        setLoading(false);
      }
    };

    loadRooms();
  }, []);

  // Create room type cards based on real data and fallback options
  const createRoomTypeCards = () => {
    const cards = [];
    
    // Meeting Rooms Card
    const meetingRoomData = meetingRooms[0]; // Use first meeting room as example
    cards.push({
      id: 'meeting',
      icon: Users,
      title: 'Meeting Rooms',
      capacity: meetingRoomData ? `Up to ${meetingRoomData.capacity} people` : 'Up to 80 people',
      price: meetingRoomData ? `From ${formatCurrency(meetingRoomData.hourly_rate)}/hour` : 'From ₦15,000/hour',
      description: 'Professional meeting spaces perfect for executive meetings, board sessions, and client consultations.',
      features: meetingRoomData?.amenities.slice(0, 4) || [
        'Modern AV equipment',
        'Video conferencing',
        'High-speed WiFi',
        'Climate control'
      ],
      badge: 'Most Popular',
      duration: 'Hourly booking',
      count: meetingRooms.length
    });

    // Training Rooms Card
    const trainingRoomData = trainingRooms[0]; // Use first training room as example
    cards.push({
      id: 'training',
      icon: Presentation,
      title: 'Training Rooms',
      capacity: trainingRoomData ? `Up to ${trainingRoomData.capacity} people` : 'Up to 80 people',
      price: trainingRoomData ? `From ${formatCurrency(trainingRoomData.hourly_rate)}/hour` : 'From ₦30,000/hour',
      description: 'Large training rooms perfect for workshops, seminars, and corporate training sessions.',
      features: trainingRoomData?.amenities.slice(0, 4) || [
        'Theater-style seating',
        'Multiple display screens',
        'Sound system',
        'Presentation equipment'
      ],
      badge: 'Best for Events',
      duration: 'Half/Full day rates available',
      count: trainingRooms.length
    });

    return cards;
  };

  const roomTypes = createRoomTypeCards();

  const handleBookRoom = (roomType: string) => {
    if (roomType === 'meeting') {
      navigate('/spaces/meeting-rooms');
    } else if (roomType === 'training') {
      navigate('/spaces/training-rooms');
    } else {
      navigate(`/spaces/${roomType}`);
    }
  };

  return (
    <section id="room-types" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Choose the Perfect Meeting Space
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            From intimate boardrooms to large training facilities, find the ideal space 
            for your meeting or event with flexible booking options.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {roomTypes.map((room) => {
            const IconComponent = room.icon;
            return (
              <div key={room.id} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow relative">
                <div className="absolute top-4 right-4 flex gap-2">
                  {room.badge && (
                    <Badge className="bg-green-600 text-white">
                      {room.badge}
                    </Badge>
                  )}
                  {room.count && room.count > 0 && (
                    <Badge variant="secondary">
                      {room.count} Available
                    </Badge>
                  )}
                </div>
                
                <div className="w-16 h-16 bg-green-100 rounded-xl flex items-center justify-center mb-6">
                  <IconComponent className="h-8 w-8 text-green-600" />
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-2">{room.title}</h3>
                <p className="text-gray-600 mb-2">{room.capacity}</p>
                <div className="text-3xl font-bold text-green-600 mb-2">{room.price}</div>
                <p className="text-sm text-gray-500 mb-6">{room.duration}</p>
                <p className="text-gray-600 mb-8">{room.description}</p>

                <div className="space-y-3 mb-8">
                  {room.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button 
                  className="w-full bg-green-600 hover:bg-green-700" 
                  onClick={() => handleBookRoom(room.id)}
                  size="lg"
                >
                  Book This Room <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RoomTypes;
