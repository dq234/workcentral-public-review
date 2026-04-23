import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight, Clock, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';

interface BookingSystemProps {
  workspaceData: any;
}

interface BookingEntry {
  id: string;
  resource_id: string;
  resource_name: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  end_time: string | null;
  status: string;
  guest_name: string | null;
  duration_type: string;
}

const STATUS_COLORS: Record<string, string> = {
  confirmed: 'bg-green-500/80',
  pending: 'bg-yellow-500/80',
  completed: 'bg-blue-500/80',
  cancelled: 'bg-muted',
};

const ROOM_COLORS = [
  'border-l-blue-500',
  'border-l-green-500',
  'border-l-purple-500',
  'border-l-orange-500',
  'border-l-pink-500',
  'border-l-cyan-500',
];

const HOURS = Array.from({ length: 11 }, (_, i) => i + 8); // 8 AM - 6 PM

export const BookingSystem: React.FC<BookingSystemProps> = ({ workspaceData }) => {
  const [bookings, setBookings] = useState<BookingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [roomColorMap, setRoomColorMap] = useState<Record<string, string>>({});

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  useEffect(() => {
    fetchBookings();
  }, [weekStart]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const weekEnd = addDays(weekStart, 6);
      const { data, error } = await supabase
        .from('resource_bookings')
        .select(`
          id, resource_id, start_date, end_date, start_time, end_time, 
          status, guest_name, duration_type
        `)
        .gte('start_date', format(weekStart, 'yyyy-MM-dd'))
        .lte('start_date', format(weekEnd, 'yyyy-MM-dd'))
        .not('status', 'eq', 'cancelled');

      if (error) throw error;

      // Fetch resource names
      const resourceIds = [...new Set((data || []).map(b => b.resource_id))];
      let resourceNames: Record<string, string> = {};
      
      if (resourceIds.length > 0) {
        const { data: resources } = await supabase
          .from('workspace_resources')
          .select('id, name')
          .in('id', resourceIds);
        
        resourceNames = (resources || []).reduce((acc, r) => ({ ...acc, [r.id]: r.name }), {} as Record<string, string>);
      }

      const entries: BookingEntry[] = (data || []).map(b => ({
        ...b,
        resource_name: resourceNames[b.resource_id] || 'Unknown Room'
      }));

      // Assign colors to rooms
      const colorMap: Record<string, string> = {};
      let colorIndex = 0;
      resourceIds.forEach(id => {
        if (!colorMap[id]) {
          colorMap[id] = ROOM_COLORS[colorIndex % ROOM_COLORS.length];
          colorIndex++;
        }
      });
      setRoomColorMap(colorMap);
      setBookings(entries);
    } catch (err) {
      console.error('Error fetching bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  const getBookingsForDayAndHour = (day: Date, hour: number) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return bookings.filter(b => {
      if (b.start_date !== dateStr) return false;
      if (!b.start_time) return hour === 8; // show daily bookings at 8 AM
      const startHour = parseInt(b.start_time.split(':')[0]);
      return startHour === hour;
    });
  };

  const getBookingsForDay = (day: Date) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return bookings.filter(b => b.start_date === dateStr);
  };

  const navigateWeek = (direction: number) => {
    setWeekStart(prev => addDays(prev, direction * 7));
  };

  const goToToday = () => {
    setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Booking Calendar
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={goToToday}>Today</Button>
            <Button variant="outline" size="icon" onClick={() => navigateWeek(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-medium min-w-[180px] text-center">
              {format(weekStart, 'MMM d')} - {format(addDays(weekStart, 6), 'MMM d, yyyy')}
            </span>
            <Button variant="outline" size="icon" onClick={() => navigateWeek(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Header row */}
              <div className="grid grid-cols-8 gap-px bg-border rounded-t-lg overflow-hidden">
                <div className="bg-muted p-2 text-xs font-medium text-muted-foreground">Time</div>
                {weekDays.map(day => (
                  <div
                    key={day.toISOString()}
                    className={`bg-muted p-2 text-center text-xs font-medium ${
                      isSameDay(day, new Date()) ? 'text-primary bg-primary/10' : 'text-muted-foreground'
                    }`}
                  >
                    <div>{format(day, 'EEE')}</div>
                    <div className="text-lg font-bold">{format(day, 'd')}</div>
                  </div>
                ))}
              </div>

              {/* Time grid */}
              {HOURS.map(hour => (
                <div key={hour} className="grid grid-cols-8 gap-px bg-border">
                  <div className="bg-background p-2 text-xs text-muted-foreground font-medium">
                    {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                  </div>
                  {weekDays.map(day => {
                    const cellBookings = getBookingsForDayAndHour(day, hour);
                    return (
                      <div
                        key={`${day.toISOString()}-${hour}`}
                        className={`bg-background p-1 min-h-[48px] ${
                          isSameDay(day, new Date()) ? 'bg-primary/5' : ''
                        }`}
                      >
                        {cellBookings.map(booking => (
                          <div
                            key={booking.id}
                            className={`text-xs p-1.5 rounded border-l-4 mb-1 ${
                              roomColorMap[booking.resource_id] || 'border-l-primary'
                            } bg-card shadow-sm`}
                          >
                            <div className="font-medium truncate">{booking.resource_name}</div>
                            <div className="text-muted-foreground flex items-center gap-1 truncate">
                              <User className="h-3 w-3 flex-shrink-0" />
                              {booking.guest_name || 'Guest'}
                            </div>
                            {booking.start_time && booking.end_time && (
                              <div className="text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3 flex-shrink-0" />
                                {booking.start_time.slice(0, 5)}-{booking.end_time.slice(0, 5)}
                              </div>
                            )}
                            <Badge 
                              variant="outline" 
                              className={`text-[10px] px-1 py-0 mt-0.5 ${
                                STATUS_COLORS[booking.status] || ''
                              } text-white border-none`}
                            >
                              {booking.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Legend */}
        {bookings.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t">
            {Object.entries(roomColorMap).map(([resourceId, colorClass]) => {
              const booking = bookings.find(b => b.resource_id === resourceId);
              return (
                <div key={resourceId} className="flex items-center gap-1.5 text-xs">
                  <div className={`w-3 h-3 rounded border-l-4 ${colorClass}`} />
                  <span className="text-muted-foreground">{booking?.resource_name}</span>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
