import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface NewBooking {
  id: string;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  resource_id: string;
  start_date: string;
  start_time: string | null;
  status: string;
  total_amount: number | null;
}

export const useBookingNotifications = (locationId?: string) => {
  const [newBookingsCount, setNewBookingsCount] = useState(0);
  const [recentBookings, setRecentBookings] = useState<NewBooking[]>([]);
  const navigate = useNavigate();

  const resetCount = useCallback(() => {
    setNewBookingsCount(0);
    setRecentBookings([]);
  }, []);

  useEffect(() => {
    // Subscribe to new resource bookings
    const channel = supabase
      .channel('new-resource-bookings')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'resource_bookings'
        },
        (payload) => {
          const newBooking = payload.new as NewBooking;

          setNewBookingsCount(prev => prev + 1);
          setRecentBookings(prev => [newBooking, ...prev].slice(0, 10));

          const customerName = newBooking.guest_name || 'Guest';
          const amount = newBooking.total_amount 
            ? `₦${newBooking.total_amount.toLocaleString()}` 
            : '';

          toast.success('New booking received!', {
            description: `${customerName}${amount ? ` - ${amount}` : ''}`,
            action: {
              label: 'View',
              onClick: () => navigate('/internal/hub-operations/bookings')
            },
            duration: 8000
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [navigate]);

  return { 
    newBookingsCount, 
    recentBookings,
    resetCount 
  };
};

export default useBookingNotifications;
