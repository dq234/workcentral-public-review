import React from 'react';
import { format } from 'date-fns';
import { Calendar, Clock, MapPin } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RoomBooking, CoworkingBooking } from "@/types/workspace";
import { getStatusBadge } from './StatusBadge';
import { formatCurrency } from "@/services/workspaceService";

interface BookingsSectionProps {
  roomBookings: RoomBooking[] | undefined;
  coworkingBookings: CoworkingBooking[] | undefined;
}

const BookingsSection: React.FC<BookingsSectionProps> = ({ roomBookings, coworkingBookings }) => {
  if ((!roomBookings || roomBookings.length === 0) && (!coworkingBookings || coworkingBookings.length === 0)) {
    return null;
  }

  return (
    <section>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Your Recent Bookings</h2>
        <Button variant="outline" size="sm" onClick={() => window.location.href = "/app/services/physical-office"}>
          View All Bookings
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Show room bookings first */}
        {roomBookings?.slice(0, 1).map((booking) => (
          <Card key={booking.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">
                  {booking.room_type === 'meeting' ? 'Meeting Room' : 'Training Room'}
                </CardTitle>
                {getStatusBadge(booking.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>
                  {format(new Date(booking.booking_date), 'EEEE, MMMM d, yyyy')}
                </span>
              </div>
              
              <div className="flex items-center text-sm">
                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>
                  {booking.start_time} - {booking.end_time}
                </span>
              </div>
              
              <div className="pt-3">
                <Button variant="outline" className="w-full" onClick={() => window.location.href = "/app/services/physical-office"}>
                  Manage Booking
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        
        {/* Then show coworking bookings */}
        {coworkingBookings?.slice(0, 1).map((booking) => (
          <Card key={booking.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">
                  Coworking Space ({booking.booking_type})
                </CardTitle>
                {getStatusBadge(booking.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>
                  {format(new Date(booking.start_date), 'MMM d, yyyy')} - {format(new Date(booking.end_date), 'MMM d, yyyy')}
                </span>
              </div>
              
              <div className="flex items-center text-sm">
                <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>Total: {formatCurrency(booking.total_amount)}</span>
              </div>
              
              <div className="pt-3">
                <Button variant="outline" className="w-full" onClick={() => window.location.href = "/app/services/physical-office"}>
                  Manage Booking
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default BookingsSection;
