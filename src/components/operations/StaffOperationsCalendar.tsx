import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { 
  ChevronLeft, ChevronRight, Calendar, Clock, User, 
  MapPin, CheckCircle, XCircle, AlertCircle, Phone,
  Mail, MoreHorizontal
} from 'lucide-react';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, subWeeks, isToday, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';

interface BookingEvent {
  id: string;
  title: string;
  guestName: string;
  guestEmail?: string;
  guestPhone?: string;
  resourceName: string;
  serviceCategory: string;
  startDate: string;
  startTime?: string;
  endTime?: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed' | 'checked_in';
  totalAmount?: number;
}

interface StaffOperationsCalendarProps {
  bookings: BookingEvent[];
  onBookingClick?: (booking: BookingEvent) => void;
  onStatusChange?: (bookingId: string, newStatus: string) => void;
  isLoading?: boolean;
}

const statusConfig = {
  confirmed: { label: 'Confirmed', color: 'bg-blue-500', textColor: 'text-blue-700', bgLight: 'bg-blue-50' },
  pending: { label: 'Pending', color: 'bg-yellow-500', textColor: 'text-yellow-700', bgLight: 'bg-yellow-50' },
  cancelled: { label: 'Cancelled', color: 'bg-red-500', textColor: 'text-red-700', bgLight: 'bg-red-50' },
  completed: { label: 'Completed', color: 'bg-green-500', textColor: 'text-green-700', bgLight: 'bg-green-50' },
  checked_in: { label: 'Checked In', color: 'bg-purple-500', textColor: 'text-purple-700', bgLight: 'bg-purple-50' },
};

const CalendarBookingCard: React.FC<{
  booking: BookingEvent;
  onClick?: () => void;
  compact?: boolean;
}> = ({ booking, onClick, compact = false }) => {
  const config = statusConfig[booking.status] || statusConfig.pending;
  
  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.02 }}
              onClick={onClick}
              className={cn(
                "px-2 py-1 rounded text-xs cursor-pointer truncate border-l-2",
                config.bgLight,
                `border-l-${config.color.replace('bg-', '')}`
              )}
              style={{ borderLeftColor: config.color.includes('blue') ? '#3b82f6' : 
                       config.color.includes('yellow') ? '#eab308' :
                       config.color.includes('red') ? '#ef4444' :
                       config.color.includes('green') ? '#22c55e' : '#a855f7' }}
            >
              <span className="font-medium">{booking.startTime}</span>
              <span className="ml-1 text-muted-foreground">{booking.guestName}</span>
            </motion.div>
          </TooltipTrigger>
          <TooltipContent side="right" className="max-w-xs">
            <div className="space-y-1">
              <p className="font-medium">{booking.guestName}</p>
              <p className="text-sm text-muted-foreground">{booking.resourceName}</p>
              <p className="text-sm">{booking.startTime} - {booking.endTime}</p>
              <Badge variant="outline" className={cn("text-xs", config.textColor)}>
                {config.label}
              </Badge>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      onClick={onClick}
      className={cn(
        "p-3 rounded-lg cursor-pointer border transition-all hover:shadow-md",
        config.bgLight
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2">
            <Clock className="h-3 w-3 text-muted-foreground" />
            <span className="text-sm font-medium">
              {booking.startTime} - {booking.endTime}
            </span>
          </div>
          <h4 className="font-medium mt-1 truncate">{booking.guestName}</h4>
          <p className="text-sm text-muted-foreground flex items-center mt-1">
            <MapPin className="h-3 w-3 mr-1" />
            {booking.resourceName}
          </p>
        </div>
        <Badge variant="outline" className={cn("text-xs shrink-0", config.textColor)}>
          {config.label}
        </Badge>
      </div>
      
      <div className="flex items-center justify-between mt-3 pt-2 border-t">
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          {booking.guestPhone && (
            <a href={`tel:${booking.guestPhone}`} className="hover:text-primary">
              <Phone className="h-3 w-3" />
            </a>
          )}
          {booking.guestEmail && (
            <a href={`mailto:${booking.guestEmail}`} className="hover:text-primary">
              <Mail className="h-3 w-3" />
            </a>
          )}
        </div>
        {booking.totalAmount !== undefined && (
          <span className="text-sm font-medium text-green-600">
            ₦{booking.totalAmount.toLocaleString()}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export const StaffOperationsCalendar: React.FC<StaffOperationsCalendarProps> = ({
  bookings,
  onBookingClick,
  onStatusChange,
  isLoading = false
}) => {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [view, setView] = useState<'week' | 'day'>('week');
  const [selectedDate, setSelectedDate] = useState(new Date());

  const weekDays = useMemo(() => {
    const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });
    return eachDayOfInterval({ start: currentWeekStart, end: weekEnd });
  }, [currentWeekStart]);

  const getBookingsForDate = (date: Date) => {
    return bookings.filter(booking => 
      isSameDay(parseISO(booking.startDate), date)
    ).sort((a, b) => {
      const timeA = a.startTime || '00:00';
      const timeB = b.startTime || '00:00';
      return timeA.localeCompare(timeB);
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentWeekStart(prev => 
      direction === 'next' ? addWeeks(prev, 1) : subWeeks(prev, 1)
    );
  };

  const goToToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
    setSelectedDate(new Date());
  };

  // Stats for the week
  const weekStats = useMemo(() => {
    const weekBookings = bookings.filter(booking => {
      const bookingDate = parseISO(booking.startDate);
      return weekDays.some(day => isSameDay(day, bookingDate));
    });

    return {
      total: weekBookings.length,
      confirmed: weekBookings.filter(b => b.status === 'confirmed').length,
      pending: weekBookings.filter(b => b.status === 'pending').length,
      checkedIn: weekBookings.filter(b => b.status === 'checked_in').length,
      revenue: weekBookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    };
  }, [bookings, weekDays]);

  const selectedDateBookings = getBookingsForDate(selectedDate);

  return (
    <div className="space-y-4">
      {/* Header with navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="icon" onClick={() => navigateWeek('prev')}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={() => navigateWeek('next')}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              {format(currentWeekStart, 'MMMM d')} - {format(endOfWeek(currentWeekStart, { weekStartsOn: 1 }), 'd, yyyy')}
            </h3>
            <p className="text-sm text-muted-foreground">
              {weekStats.total} bookings · ₦{weekStats.revenue.toLocaleString()} revenue
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm" onClick={goToToday}>
            Today
          </Button>
          <div className="flex border rounded-lg">
            <Button 
              variant={view === 'week' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setView('week')}
              className="rounded-r-none"
            >
              Week
            </Button>
            <Button 
              variant={view === 'day' ? 'secondary' : 'ghost'} 
              size="sm"
              onClick={() => setView('day')}
              className="rounded-l-none"
            >
              Day
            </Button>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-blue-700">{weekStats.confirmed}</p>
            <p className="text-xs text-blue-600">Confirmed</p>
          </CardContent>
        </Card>
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-yellow-700">{weekStats.pending}</p>
            <p className="text-xs text-yellow-600">Pending</p>
          </CardContent>
        </Card>
        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-purple-700">{weekStats.checkedIn}</p>
            <p className="text-xs text-purple-600">Checked In</p>
          </CardContent>
        </Card>
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-3 text-center">
            <p className="text-2xl font-bold text-green-700">₦{(weekStats.revenue / 1000).toFixed(0)}k</p>
            <p className="text-xs text-green-600">Revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Calendar grid */}
      <Card>
        <CardContent className="p-0">
          {view === 'week' ? (
            <div className="grid grid-cols-7 divide-x">
              {weekDays.map((day) => {
                const dayBookings = getBookingsForDate(day);
                const isSelected = isSameDay(day, selectedDate);
                const dayIsToday = isToday(day);
                
                return (
                  <div 
                    key={day.toISOString()} 
                    className={cn(
                      "min-h-[300px] cursor-pointer transition-colors",
                      isSelected && "bg-primary/5",
                      dayIsToday && "bg-blue-50/50"
                    )}
                    onClick={() => setSelectedDate(day)}
                  >
                    {/* Day header */}
                    <div className={cn(
                      "p-2 text-center border-b sticky top-0 bg-background z-10",
                      dayIsToday && "bg-primary text-primary-foreground"
                    )}>
                      <p className="text-xs font-medium uppercase">
                        {format(day, 'EEE')}
                      </p>
                      <p className={cn(
                        "text-lg font-bold",
                        dayIsToday ? "text-primary-foreground" : ""
                      )}>
                        {format(day, 'd')}
                      </p>
                      {dayBookings.length > 0 && (
                        <Badge variant="secondary" className="text-xs">
                          {dayBookings.length}
                        </Badge>
                      )}
                    </div>
                    
                    {/* Bookings list */}
                    <ScrollArea className="h-[250px] p-2">
                      <div className="space-y-1">
                        {dayBookings.length === 0 ? (
                          <p className="text-xs text-center text-muted-foreground py-4">
                            No bookings
                          </p>
                        ) : (
                          dayBookings.map((booking) => (
                            <CalendarBookingCard
                              key={booking.id}
                              booking={booking}
                              compact
                              onClick={() => onBookingClick?.(booking)}
                            />
                          ))
                        )}
                      </div>
                    </ScrollArea>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Day view */
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold">
                  {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </h4>
                <Badge>{selectedDateBookings.length} bookings</Badge>
              </div>
              
              <div className="space-y-3">
                {selectedDateBookings.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No bookings scheduled for this day</p>
                  </div>
                ) : (
                  selectedDateBookings.map((booking) => (
                    <CalendarBookingCard
                      key={booking.id}
                      booking={booking}
                      onClick={() => onBookingClick?.(booking)}
                    />
                  ))
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StaffOperationsCalendar;
