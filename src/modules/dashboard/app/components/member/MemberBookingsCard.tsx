import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, ArrowRight, CalendarPlus } from 'lucide-react';
import { useBookingHistory } from '@/hooks/useBookingHistory';
import { format, parseISO, isAfter } from 'date-fns';
import { Link } from 'react-router-dom';

export const MemberBookingsCard: React.FC = () => {
  const { history, loading } = useBookingHistory();

  // Filter to upcoming bookings
  const upcomingBookings = React.useMemo(() => {
    if (!history) return [];
    const now = new Date();
    return history
      .filter(booking => {
        try {
          const bookingDate = parseISO(booking.date);
          return isAfter(bookingDate, now) && 
                 ['pending', 'confirmed', 'booked', 'pending_payment'].includes(booking.status.toLowerCase());
        } catch {
          return false;
        }
      })
      .slice(0, 3);
  }, [history]);

  // Recent past bookings as fallback when no upcoming
  const recentPastBookings = React.useMemo(() => {
    if (!history || upcomingBookings.length > 0) return [];
    const now = new Date();
    return history
      .filter(booking => {
        try {
          const bookingDate = parseISO(booking.date);
          return !isAfter(bookingDate, now);
        } catch {
          return false;
        }
      })
      .slice(0, 3);
  }, [history, upcomingBookings]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            My Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-16 bg-muted rounded"></div>
            <div className="h-16 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Determine which bookings to display
  const displayBookings = upcomingBookings.length > 0 ? upcomingBookings : recentPastBookings;
  const showingPast = upcomingBookings.length === 0 && recentPastBookings.length > 0;

  // No bookings at all
  if (displayBookings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            My Bookings
          </CardTitle>
          <CardDescription>
            Your space reservations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <CalendarPlus className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">No Bookings Yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Book a meeting room, coworking desk, or office space.
              </p>
            </div>
            <Button asChild>
              <Link to="/book">
                Book a Space
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getServiceIcon = (serviceType: string) => {
    switch (serviceType?.toLowerCase()) {
      case 'meeting-room':
        return '🏢';
      case 'coworking':
        return '💻';
      case 'office':
        return '🏠';
      default:
        return '📅';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            My Bookings
          </CardTitle>
          <Badge variant={showingPast ? 'outline' : 'secondary'}>
            {showingPast ? 'Recent' : `${upcomingBookings.length} upcoming`}
          </Badge>
        </div>
        <CardDescription>
          {showingPast ? 'Your recent bookings' : 'Your upcoming space reservations'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayBookings.map((booking) => (
          <div 
            key={booking.id} 
            className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="text-2xl">
              {getServiceIcon(booking.serviceType)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{booking.serviceName}</p>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {format(parseISO(booking.date), 'MMM d')} at {booking.time}
                </span>
                <span className="flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3" />
                  {booking.location}
                </span>
              </div>
            </div>
            <Badge className={getStatusColor(booking.status)}>
              {booking.status}
            </Badge>
          </div>
        ))}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button asChild className="flex-1">
            <Link to="/book">
              <CalendarPlus className="h-4 w-4 mr-2" />
              Book a Space
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/app/bookings" className="gap-2">
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MemberBookingsCard;
