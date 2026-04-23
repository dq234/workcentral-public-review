
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users, MapPin, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { RoomBooking } from "@/services/workspace/booking/roomBookingService";
import { CoworkingBooking } from "@/services/workspace/booking/coworkingBookingService";
import { cancelBooking } from "@/services/workspace/booking/bookingCancellationService";

interface BookingCardProps {
  booking: RoomBooking | CoworkingBooking;
  type: 'room' | 'coworking';
  onBookingCancelled: () => void;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, type, onBookingCancelled }) => {
  const [isCancelling, setIsCancelling] = useState(false);

  const handleCancelBooking = async () => {
    setIsCancelling(true);
    try {
      const success = await cancelBooking(type, booking.id);
      if (success) {
        onBookingCancelled();
        toast.success('Booking cancelled successfully');
      }
    } catch (error) {
      toast.error('Failed to cancel booking');
    } finally {
      setIsCancelling(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const isRoomBooking = (booking: any): booking is RoomBooking => {
    return 'room_id' in booking;
  };

  const canCancel = booking.status === 'pending' || booking.status === 'confirmed';

  // Helper function to get the booking type display text
  const getBookingTypeText = () => {
    if (isRoomBooking(booking)) {
      return booking.room_type || 'Meeting Room';
    } else {
      return (booking as CoworkingBooking).booking_type || 'Coworking Space';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">
              {isRoomBooking(booking) ? `Room ${booking.room_id}` : 'Coworking Space'}
            </CardTitle>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={getStatusColor(booking.status)}>
                {booking.status}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {booking.booking_reference}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold">₦{booking.total_amount.toLocaleString()}</p>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              {isRoomBooking(booking) 
                ? format(new Date(booking.booking_date), 'PPP')
                : `${format(new Date(booking.start_date), 'PP')} - ${format(new Date(booking.end_date), 'PP')}`
              }
            </span>
          </div>
          
          {isRoomBooking(booking) && (
            <>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{booking.start_time} - {booking.end_time}</span>
              </div>
              
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{booking.num_attendees} attendees</span>
              </div>
            </>
          )}
          
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm capitalize">{getBookingTypeText()}</span>
          </div>
        </div>

        {isRoomBooking(booking) && booking.special_requests && (
          <div className="mt-3 p-3 bg-muted rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-muted-foreground mt-0.5" />
              <div>
                <p className="text-sm font-medium">Special Requests</p>
                <p className="text-sm text-muted-foreground">{booking.special_requests}</p>
              </div>
            </div>
          </div>
        )}

        {canCancel && (
          <div className="pt-3 border-t">
            <Button
              variant="outline"
              size="sm"
              onClick={handleCancelBooking}
              disabled={isCancelling}
              className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BookingCard;
