import { supabase } from '@/integrations/supabase/client';

interface NextAvailableSlot {
  date: string;
  start_time: string;
  end_time: string;
  label: string;
}

interface NextAvailableResult {
  found: boolean;
  next_slot?: NextAvailableSlot;
  scanned_days: number;
  reason?: string;
}

/**
 * Find the next available slot for a resource within the next N days.
 * Server-side scan via RPC — no client-side date iteration.
 */
export const getNextAvailableSlot = async (
  resourceId: string,
  startDate: string, // YYYY-MM-DD
  durationMinutes: number = 60,
  daysAhead: number = 14
): Promise<NextAvailableResult> => {
  const { data, error } = await supabase.rpc('get_next_available_slot', {
    p_resource_id: resourceId,
    p_start_date: startDate,
    p_duration_minutes: durationMinutes,
    p_days_ahead: daysAhead,
  } as any);

  if (error) {
    console.error('Next available slot RPC error:', error);
    return { found: false, scanned_days: 0, reason: error.message };
  }

  return data as unknown as NextAvailableResult;
};
