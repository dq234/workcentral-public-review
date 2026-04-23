
import { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ResourceBookingSlot {
  id: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  end_time: string | null;
  status: string;
  guest_name: string | null;
  duration_type: string;
}

export interface RpcBusySlot {
  start_time: string;
  end_time: string;
  status: string;
  guest_name: string | null;
}

export interface RpcFreeSlot {
  start_time: string;
  end_time: string;
}

export interface AvailabilityPolicy {
  open_time: string;
  close_time: string;
  slot_increment_minutes: number;
  lead_time_minutes: number;
  buffer_before: number;
  buffer_after: number;
  timezone: string;
}

export interface RpcAvailabilityResult {
  date: string;
  is_closed: boolean;
  opening_hours: { open: string; close: string };
  duration_minutes: number;
  slot_increment_minutes: number;
  lead_time_minutes: number;
  buffer_before: number;
  buffer_after: number;
  busy_slots: RpcBusySlot[];
  free_slots: RpcFreeSlot[];
  timezone: string;
}

export interface DayAvailability {
  date: string;
  status: 'available' | 'partially-booked' | 'fully-booked' | 'closed' | 'error';
  bookings: ResourceBookingSlot[];
}

export const useResourceAvailability = (resourceId: string | null, month?: Date, durationMinutes: number = 60) => {
  const [rpcResult, setRpcResult] = useState<RpcAvailabilityResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Legacy bookings state kept for getDayAvailability month-level overview
  const [bookings, setBookings] = useState<ResourceBookingSlot[]>([]);

  const targetMonth = month || new Date();
  const startOfMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), 1);
  const endOfMonth = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0);

  // Month-level bookings fetch (for calendar day coloring) — still uses table query
  const fetchBookings = useCallback(async () => {
    if (!resourceId) return;
    try {
      const { data, error: fetchError } = await supabase
        .from('resource_bookings')
        .select('id, start_date, end_date, start_time, end_time, status, guest_name, duration_type')
        .eq('resource_id', resourceId)
        .not('status', 'in', '("cancelled","rejected")')
        .gte('start_date', startOfMonth.toISOString().split('T')[0])
        .lte('start_date', endOfMonth.toISOString().split('T')[0]);

      if (fetchError) throw fetchError;
      setBookings((data || []) as ResourceBookingSlot[]);
    } catch (err: any) {
      console.error('Error fetching month bookings:', err);
    }
  }, [resourceId, startOfMonth.toISOString(), endOfMonth.toISOString()]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // RPC-driven availability for a specific date
  const fetchAvailability = useCallback(async (date: string) => {
    if (!resourceId) return;
    setLoading(true);
    setError(null);
    setSelectedDate(date);

    try {
      const { data, error: rpcError } = await supabase.rpc('get_resource_availability', {
        p_resource_id: resourceId,
        p_date: date,
        p_duration_minutes: durationMinutes,
      });

      if (rpcError) throw rpcError;

      const result = data as unknown as RpcAvailabilityResult & { error?: string };
      if (result?.error) {
        setError(result.error);
        setRpcResult(null);
      } else {
        setRpcResult(result);
      }
    } catch (err: any) {
      console.error('Error fetching RPC availability:', err);
      setError(err.message || 'Unable to load availability. Please try again.');
      setRpcResult(null);
    } finally {
      setLoading(false);
    }
  }, [resourceId, durationMinutes]);

  const getBookingsForDate = useCallback((date: string): ResourceBookingSlot[] => {
    return bookings.filter(b => b.start_date === date);
  }, [bookings]);

  const getDayAvailability = useCallback((date: string): DayAvailability => {
    const dayBookings = getBookingsForDate(date);
    
    if (dayBookings.length === 0) {
      return { date, status: 'available', bookings: dayBookings };
    }

    const hourlyBookings = dayBookings.filter(b => b.start_time && b.end_time);
    if (hourlyBookings.length > 0) {
      // Use a simple heuristic for calendar coloring
      return { date, status: 'partially-booked', bookings: dayBookings };
    }

    return { date, status: 'fully-booked', bookings: dayBookings };
  }, [getBookingsForDate]);

  // RPC-driven time slots — the SSOT for the TimeSlotPicker
  const freeSlots = useMemo(() => rpcResult?.free_slots || [], [rpcResult]);
  const busySlots = useMemo(() => rpcResult?.busy_slots || [], [rpcResult]);
  const isClosed = useMemo(() => rpcResult?.is_closed ?? false, [rpcResult]);

  const policy: AvailabilityPolicy | null = useMemo(() => {
    if (!rpcResult) return null;
    return {
      open_time: rpcResult.opening_hours.open,
      close_time: rpcResult.opening_hours.close,
      slot_increment_minutes: rpcResult.slot_increment_minutes,
      lead_time_minutes: rpcResult.lead_time_minutes,
      buffer_before: rpcResult.buffer_before,
      buffer_after: rpcResult.buffer_after,
      timezone: rpcResult.timezone,
    };
  }, [rpcResult]);

  // DEPRECATED — kept only for backward compat; callers should use freeSlots from RPC
  const getAvailableTimeSlots = useCallback((date: string): { time: string; available: boolean; booking?: ResourceBookingSlot }[] => {
    // If RPC result is for this date, derive from it
    if (rpcResult && rpcResult.date === date) {
      const openHour = parseInt(rpcResult.opening_hours.open.split(':')[0]);
      const closeHour = parseInt(rpcResult.opening_hours.close.split(':')[0]);
      const slots: { time: string; available: boolean }[] = [];

      for (let hour = openHour; hour < closeHour; hour++) {
        const timeStr = `${hour.toString().padStart(2, '0')}:00`;
        const isFree = rpcResult.free_slots.some(s => s.start_time === timeStr || s.start_time <= timeStr && s.end_time > timeStr);
        slots.push({ time: timeStr, available: isFree });
      }
      return slots;
    }
    return [];
  }, [rpcResult]);

  // Business hours derived from policy (not hardcoded)
  const BUSINESS_HOURS = useMemo(() => {
    if (policy) {
      return {
        start: parseInt(policy.open_time.split(':')[0]),
        end: parseInt(policy.close_time.split(':')[0]),
      };
    }
    return { start: 8, end: 18 }; // default only before RPC loads
  }, [policy]);

  return {
    bookings,
    loading,
    error,
    getBookingsForDate,
    getDayAvailability,
    getAvailableTimeSlots,
    refetch: fetchBookings,
    fetchAvailability,
    freeSlots,
    busySlots,
    isClosed,
    policy,
    rpcResult,
    BUSINESS_HOURS,
  };
};
