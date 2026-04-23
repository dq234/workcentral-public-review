import { supabase } from '@/integrations/supabase/client';

interface AtomicBookingParams {
  resource_id: string;
  start_date: string;
  end_date: string;
  start_time?: string | null;
  end_time?: string | null;
  duration_type: string;
  duration_value: number;
  status: string;
  guest_name?: string | null;
  guest_email?: string | null;
  guest_phone?: string | null;
  total_amount: number;
  notes?: string | null;
  covered_by_plan?: boolean;
  coverage_type?: string | null;
  coverage_minutes?: number | null;
}

interface AtomicBookingResult {
  success: boolean;
  booking_id?: string;
  error?: string;
  message?: string;
}

/**
 * Atomically checks for conflicts and inserts a booking in a single DB transaction.
 * Eliminates the race condition window between separate check + insert calls.
 */
export const createBookingAtomic = async (params: AtomicBookingParams): Promise<AtomicBookingResult> => {
  const { data, error } = await supabase.rpc('create_booking_atomic', {
    p_resource_id: params.resource_id,
    p_start_date: params.start_date,
    p_end_date: params.end_date,
    p_start_time: params.start_time || null,
    p_end_time: params.end_time || null,
    p_duration_type: params.duration_type,
    p_duration_value: params.duration_value,
    p_status: params.status,
    p_guest_name: params.guest_name || null,
    p_guest_email: params.guest_email || null,
    p_guest_phone: params.guest_phone || null,
    p_total_amount: params.total_amount,
    p_notes: params.notes || null,
    p_covered_by_plan: params.covered_by_plan ?? false,
    p_coverage_type: params.coverage_type || null,
    p_coverage_minutes: params.coverage_minutes || null,
  } as any);

  if (error) {
    console.error('Atomic booking RPC error:', error);
    return { success: false, error: 'rpc_error', message: 'Unable to create booking. Please try again.' };
  }

  const result = data as unknown as AtomicBookingResult;
  return result;
};
