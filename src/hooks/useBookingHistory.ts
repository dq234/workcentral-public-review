
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { UnifiedBookingService } from '@/services/workspace/booking/unifiedBookingService';
import { supabase } from '@/integrations/supabase/client';

interface BookingHistoryItem {
  id: string;
  serviceType: string;
  serviceName: string;
  date: string;
  time: string;
  location: string;
  amount: number;
  status: string;
  bookingData: any;
  bookingReference: string;
}

export const useBookingHistory = () => {
  const [history, setHistory] = useState<BookingHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const loadHistory = useCallback(async () => {
    if (!user) {
      setHistory([]);
      setLoading(false);
      return;
    }

    try {
      const bookings = await UnifiedBookingService.getUserBookings(user.id);
      
      const formattedHistory: BookingHistoryItem[] = bookings.map(booking => ({
        id: booking.id,
        serviceType: booking.booking_details.service_type,
        serviceName: booking.service?.name || 'Service',
        date: booking.booking_details.start_date || booking.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
        time: booking.booking_details.start_time || '00:00',
        location: booking.service?.location || 'Unknown Location',
        amount: booking.booking_details.total_amount || 0,
        status: booking.status,
        bookingReference: booking.booking_reference,
        bookingData: {
          service_id: booking.booking_details.service_id,
          service_type: booking.booking_details.service_type,
          locationId: booking.service?.location_id || booking.booking_details.service_id,
          duration: booking.booking_details.duration || 'hourly',
          attendees: booking.booking_details.attendees || 1,
          contact_info: booking.booking_details.contact_info,
          event_title: booking.booking_details.event_title || '',
          special_requests: booking.booking_details.special_requests || ''
        }
      }));

      setHistory(formattedHistory);
    } catch (error) {
      console.error('Error loading booking history:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Realtime subscription for booking status changes
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('booking-history-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'resource_bookings',
      }, () => {
        loadHistory();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, loadHistory]);

  const addToHistory = (_booking: Omit<BookingHistoryItem, 'id'>) => {
    if (user) {
      loadHistory();
    }
  };

  const rebookFromHistory = (historyItem: BookingHistoryItem) => {
    return {
      ...historyItem.bookingData,
      date: undefined,
      start_date: undefined,
      start_time: undefined,
      end_time: undefined
    };
  };

  return {
    history,
    loading,
    addToHistory,
    rebookFromHistory,
    refreshHistory: loadHistory
  };
};
