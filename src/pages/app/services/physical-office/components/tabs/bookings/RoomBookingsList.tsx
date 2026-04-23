
import React from 'react';
import { useQuery } from "@tanstack/react-query";
import { useAuth } from '@/hooks/useAuth';
import { fetchUserRoomBookings } from "@/services/workspace/booking/roomBookingService";
import BookingCard from './BookingCard';
import { Loader2 } from "lucide-react";

const RoomBookingsList: React.FC = () => {
  const { user } = useAuth();
  
  const { 
    data: roomBookings, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['user-room-bookings', user?.id],
    queryFn: () => fetchUserRoomBookings(user?.id || ''),
    enabled: !!user?.id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading room bookings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Failed to load room bookings</p>
      </div>
    );
  }

  if (!roomBookings || roomBookings.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No room bookings found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {roomBookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          type="room"
          onBookingCancelled={refetch}
        />
      ))}
    </div>
  );
};

export default RoomBookingsList;
