
import React from 'react';
import { useQuery } from "@tanstack/react-query";
import { useAuth } from '@/hooks/useAuth';
import { fetchUserCoworkingBookings } from "@/services/workspace/booking/coworkingBookingService";
import BookingCard from './BookingCard';
import { Loader2 } from "lucide-react";

const CoworkingBookingsList: React.FC = () => {
  const { user } = useAuth();
  
  const { 
    data: coworkingBookings, 
    isLoading, 
    error,
    refetch
  } = useQuery({
    queryKey: ['user-coworking-bookings', user?.id],
    queryFn: () => fetchUserCoworkingBookings(user?.id || ''),
    enabled: !!user?.id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2">Loading coworking bookings...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Failed to load coworking bookings</p>
      </div>
    );
  }

  if (!coworkingBookings || coworkingBookings.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No coworking bookings found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {coworkingBookings.map((booking) => (
        <BookingCard
          key={booking.id}
          booking={booking}
          type="coworking"
          onBookingCancelled={refetch}
        />
      ))}
    </div>
  );
};

export default CoworkingBookingsList;
