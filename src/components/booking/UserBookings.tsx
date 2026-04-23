import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, DollarSign, Users, MoreHorizontal } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { ReservationsService, BookingReservation } from '@/services/booking/BookingServices';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const getStatusColor = (status: string) => {
  switch (status) {
    case 'confirmed': return 'bg-green-500';
    case 'pending': return 'bg-yellow-500';
    case 'paid': return 'bg-blue-500';
    case 'cancelled': return 'bg-red-500';
    case 'completed': return 'bg-gray-500';
    default: return 'bg-gray-400';
  }
};

export const UserBookings = () => {
  const { t } = useTranslation();
  const [bookings, setBookings] = useState<BookingReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    checkUser();
  }, []);

  useEffect(() => {
    if (user) {
      loadUserBookings();
    }
  }, [user]);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    if (!user) {
      setLoading(false);
    }
  };

  const loadUserBookings = async () => {
    try {
      setLoading(true);
      const userBookings = await ReservationsService.getUserReservations(user.id);
      setBookings(userBookings);
    } catch (error) {
      console.error('Error loading bookings:', error);
      toast.error('Failed to load your bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (reservationId: string) => {
    try {
      await ReservationsService.updateStatus(reservationId, 'cancelled');
      toast.success('Booking cancelled successfully');
      loadUserBookings(); // Refresh the list
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-muted-foreground">{t('booking.please_login')}</p>
        </CardContent>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p>{t('booking.loading_bookings')}</p>
        </CardContent>
      </Card>
    );
  }

  if (bookings.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('booking.no_bookings_yet')}</h3>
          <p className="text-muted-foreground mb-4">
            {t('booking.no_bookings_desc')}
          </p>
          <Button>{t('booking.browse_spaces')}</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{t('booking.my_bookings')}</h2>
        <Button onClick={loadUserBookings} variant="outline" size="sm">
          {t('booking.refresh')}
        </Button>
      </div>
      
      <div className="grid gap-4">
        {bookings.map((booking) => (
          <Card key={booking.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">
                    {booking.metadata?.roomName || 'Room'}
                  </CardTitle>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                    <MapPin className="h-4 w-4" />
                    {booking.metadata?.locationName || t('booking.location')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant="secondary" 
                    className={`${getStatusColor(booking.status)} text-white`}
                  >
                    {booking.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>{t('booking.view_details')}</DropdownMenuItem>
                      {['pending', 'confirmed'].includes(booking.status) && (
                        <DropdownMenuItem 
                          onClick={() => handleCancelBooking(booking.id)}
                          className="text-red-600"
                        >
                          {t('booking.cancel_booking')}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.date')}</p>
                    <p className="text-muted-foreground">
                      {format(new Date(booking.startDatetime), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.time')}</p>
                    <p className="text-muted-foreground">
                      {format(new Date(booking.startDatetime), 'HH:mm')} - 
                      {format(new Date(booking.endDatetime), 'HH:mm')}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.duration')}</p>
                    <p className="text-muted-foreground">
                      {booking.quantity} {booking.unit}(s)
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="font-medium">{t('booking.total')}</p>
                    <p className="text-muted-foreground font-semibold">
                      ₦{booking.totalAmount.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
              
              {booking.notes && (
                <div className="pt-2 border-t">
                  <p className="text-sm">
                    <span className="font-medium">{t('booking.notes')}:</span> {booking.notes}
                  </p>
                </div>
              )}
              
              <div className="pt-2 border-t text-xs text-muted-foreground">
                <p>{t('booking.booking_id')}: {booking.id}</p>
                <p>{t('booking.created')}: {format(new Date(booking.createdAt), 'MMM dd, yyyy HH:mm')}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
