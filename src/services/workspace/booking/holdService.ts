import { supabase } from '@/integrations/supabase/client';

interface CreateHoldParams {
  resource_id: string;
  location_id: string;
  service_category: string;
  start_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm
  end_time: string;   // HH:mm
}

interface HoldResult {
  ok: boolean;
  hold_id?: string;
  hold_expires_at?: string;
  reason?: string;
  detail?: string;
}

interface ConfirmFromHoldParams {
  hold_id: string;
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
  total_amount: number;
  notes?: string;
  duration_type: string;
  duration_value: number;
  status: string;
  covered_by_plan?: boolean;
  coverage_type?: string;
  coverage_minutes?: number;
}

interface ConfirmResult {
  success: boolean;
  booking_id?: string;
  error?: string;
  message?: string;
}

/**
 * Create a temporary hold on a booking slot (10-minute TTL).
 * Must be called before payment for meeting/training rooms.
 */
export const createBookingHold = async (params: CreateHoldParams): Promise<HoldResult> => {
  const { data, error } = await supabase.rpc('create_booking_hold', {
    p_resource_id: params.resource_id,
    p_location_id: params.location_id,
    p_service_category: params.service_category,
    p_start_date: params.start_date,
    p_start_time: params.start_time,
    p_end_time: params.end_time,
  } as any);

  if (error) {
    console.error('Hold creation RPC error:', error);
    return { ok: false, reason: 'rpc_error', detail: error.message };
  }

  return data as unknown as HoldResult;
};

/**
 * Confirm a booking from an active hold. Uses the atomic booking path internally.
 */
export const confirmBookingFromHold = async (params: ConfirmFromHoldParams): Promise<ConfirmResult> => {
  const { data, error } = await supabase.rpc('confirm_booking_from_hold', {
    p_hold_id: params.hold_id,
    p_guest_name: params.guest_name || null,
    p_guest_email: params.guest_email || null,
    p_guest_phone: params.guest_phone || null,
    p_total_amount: params.total_amount,
    p_notes: params.notes || null,
    p_duration_type: params.duration_type,
    p_duration_value: params.duration_value,
    p_status: params.status,
    p_covered_by_plan: params.covered_by_plan ?? false,
    p_coverage_type: params.coverage_type || null,
    p_coverage_minutes: params.coverage_minutes || null,
  } as any);

  if (error) {
    console.error('Confirm from hold RPC error:', error);
    return { success: false, error: 'rpc_error', message: error.message };
  }

  return data as unknown as ConfirmResult;
};

/**
 * Cancel an active hold (best effort).
 */
export const cancelBookingHold = async (holdId: string): Promise<{ ok: boolean }> => {
  const { data, error } = await supabase.rpc('cancel_hold', {
    p_hold_id: holdId,
  } as any);

  if (error) {
    console.error('Cancel hold RPC error:', error);
    return { ok: false };
  }

  return data as unknown as { ok: boolean };
};
