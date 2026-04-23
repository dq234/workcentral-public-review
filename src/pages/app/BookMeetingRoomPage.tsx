
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { UnifiedBookingForm } from '@/components/booking/UnifiedBookingForm';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const BookMeetingRoomPage: React.FC = () => {
  const { roomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const [completedBooking, setCompletedBooking] = useState<string | null>(null);

  const handleBookingComplete = (bookingId: string) => {
    setCompletedBooking(bookingId);
  };

  if (completedBooking) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
        <h1 className="text-2xl font-bold text-green-600 mb-4">Booking Confirmed!</h1>
        <p className="text-gray-600 mb-6">
          Your meeting room has been booked successfully. 
          Booking ID: {completedBooking}
        </p>
        <div className="space-x-4">
          <Button onClick={() => navigate('/app/dashboard')}>
            Go to Dashboard
          </Button>
          <Button variant="outline" onClick={() => setCompletedBooking(null)}>
            Book Another Room
          </Button>
        </div>
      </div>
    );
  }

  if (!roomId) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Room Not Found</h1>
        <p className="text-gray-600 mb-6">The meeting room you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/app/dashboard')}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  // Mock room data - in production this would come from an API
  const room = {
    id: roomId,
    name: `Conference Room ${roomId}`,
    type: 'meeting-room' as const,
    description: 'Modern conference room with video conferencing capabilities',
    location: 'Lagos Office',
    location_id: 'lagos-main',
    capacity: 12,
    hourly_rate: 5000,
    half_day_rate: 20000,
    full_day_rate: 40000,
    equipment: ['Projector', 'Video conferencing', 'Whiteboard'],
    amenities: ['WiFi', 'Air conditioning', 'Coffee machine'],
    features: ['Natural lighting', 'Sound proof'],
    images: [],
    status: 'available' as const
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Button
          variant="outline"
          onClick={() => navigate('/app/dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div>
          <h1 className="text-3xl font-bold text-gray-900">Book Meeting Room</h1>
          <p className="text-gray-600 mt-2">
            Reserve {room.name} for your next meeting
          </p>
        </div>
      </div>

      <UnifiedBookingForm 
        onBookingCreate={handleBookingComplete}
      />
    </div>
  );
};

export default BookMeetingRoomPage;
