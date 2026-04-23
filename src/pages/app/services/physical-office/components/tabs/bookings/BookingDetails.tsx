
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, Users, MapPin, Phone, Mail, FileText } from "lucide-react";
import { format } from "date-fns";
import { RoomBooking } from "@/services/workspace/booking/roomBookingService";
import { CoworkingBooking } from "@/services/workspace/booking/coworkingBookingService";
import { 
  getBookingStatusText, 
  getBookingStatusColor,
  formatBookingDate
} from "@/services/workspace/booking/bookingUtilsService";
import { BookingStatus } from "@/types/workspace";

interface BookingDetailsProps {
  booking: RoomBooking | CoworkingBooking;
  type: 'room' | 'coworking';
  onClose: () => void;
}

const BookingDetails: React.FC<BookingDetailsProps> = ({ booking, type, onClose }) => {
  const isRoomBooking = (booking: any): booking is RoomBooking => {
    return 'room_id' in booking;
  };

  const getFormattedDate = (booking: RoomBooking | CoworkingBooking) => {
    if (isRoomBooking(booking)) {
      return formatBookingDate(booking.booking_date);
    } else {
      return `${formatBookingDate(booking.start_date)} - ${formatBookingDate(booking.end_date)}`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {isRoomBooking(booking) ? 'Room Booking Details' : 'Coworking Booking Details'}
        </h2>
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-xl">
              Booking #{booking.booking_reference}
            </CardTitle>
            <Badge className={getBookingStatusColor(booking.status as BookingStatus)}>
              {getBookingStatusText(booking.status as BookingStatus)}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Booking Information</h3>
              
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {getFormattedDate(booking)}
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
                  
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm capitalize">{booking.room_type || 'Meeting Room'}</span>
                  </div>
                </>
              )}
              
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Total Amount:</span>
                <span className="text-lg font-bold">₦{booking.total_amount.toLocaleString()}</span>
              </div>
            </div>
            
            <div className="space-y-3">
              <h3 className="font-semibold text-lg">Contact Information</h3>
              
              {isRoomBooking(booking) && booking.customer_name && (
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{booking.customer_name}</span>
                </div>
              )}
              
              {isRoomBooking(booking) && booking.customer_email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{booking.customer_email}</span>
                </div>
              )}
              
              {isRoomBooking(booking) && booking.customer_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{booking.customer_phone}</span>
                </div>
              )}
            </div>
          </div>
          
          {isRoomBooking(booking) && booking.special_requests && (
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="flex items-start gap-2">
                <FileText className="h-4 w-4 text-muted-foreground mt-0.5" />
                <div>
                  <p className="text-sm font-medium">Special Requests</p>
                  <p className="text-sm text-muted-foreground">{booking.special_requests}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BookingDetails;
