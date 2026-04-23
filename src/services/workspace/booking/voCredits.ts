/**
 * Virtual Office Credit Entitlement Module
 * 
 * Centralised entitlement decision layer — the ONLY place booking-flow code
 * should ask "does this member have plan credits?" before creating invoices.
 *
 * Contract:
 *  1. checkCoverage()  — read-only; calls check_vo_booking_credits RPC
 *  2. deductCoverage() — mutates; calls deduct_vo_booking_credits RPC
 *  3. restoreCoverage()— mutates; calls restore_vo_booking_credits RPC
 */

import { supabase } from '@/integrations/supabase/client';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CoverageCheckParams {
  /** The user's auth.uid() */
  userId: string;
  /** Resource category from workspace_resources */
  resourceCategory: string;
  /** Duration in hours (rounded up from minutes) */
  hoursNeeded: number;
}

export interface CoverageCheckResult {
  /** Whether the booking is fully covered by plan credits */
  covered: boolean;
  /** Human-readable reason */
  reason: string;
  /** Hours remaining BEFORE this booking (if applicable) */
  remainingHours?: number;
  /** The virtual_office_id used for the check */
  virtualOfficeId?: string;
  /** Whether the user is an eligible VO member at all */
  isEligibleMember: boolean;
}

export interface DeductCoverageParams {
  virtualOfficeId: string;
  bookingId: string;
  hoursUsed: number;
}

export interface DeductCoverageResult {
  ok: boolean;
  reason?: string;
}

export interface RestoreCoverageParams {
  bookingId: string;
  actorId: string;
  reason?: string;
}

export interface RestoreCoverageResult {
  ok: boolean;
  restoredTotal: number;
  reason?: string;
}

// ---------------------------------------------------------------------------
// Eligible resource categories for credit coverage
// ---------------------------------------------------------------------------
const CREDIT_ELIGIBLE_CATEGORIES = new Set([
  'meeting-room',
  'training-room',
]);

// ---------------------------------------------------------------------------
// Internal: resolve the user's active virtual_office_id
// ---------------------------------------------------------------------------
async function resolveVirtualOfficeId(userId: string): Promise<string | null> {
  try {
    const { data } = await supabase
      .from('canonical_virtual_office_subscriptions')
      .select('id, resource_id')
      .eq('customer_user_id', userId)
      .eq('status', 'active')
      .limit(1)
      .maybeSingle();

    if (!data) return null;

    // The virtual_office_booking_credits table references virtual_office_id
    // which maps to virtual_office_selections.id.  canonical subs use resource_id
    // which *is* the virtual_office_selections row.  Confirm by checking credits.
    // First try resource_id as VO id:
    const { data: credits } = await supabase
      .from('virtual_office_booking_credits')
      .select('id')
      .eq('virtual_office_id', data.resource_id as string)
      .limit(1);

    if (credits && credits.length > 0) return data.resource_id as string;

    // Fallback: try subscription id itself
    const { data: credits2 } = await supabase
      .from('virtual_office_booking_credits')
      .select('id')
      .eq('virtual_office_id', data.id)
      .limit(1);

    if (credits2 && credits2.length > 0) return data.id;

    // No credits allocated yet — member exists but has 0 credits
    return data.resource_id as string;
  } catch (err) {
    console.error('[voCredits] resolveVirtualOfficeId error:', err);
    return null;
  }
}

// ---------------------------------------------------------------------------
// checkCoverage
// ---------------------------------------------------------------------------
export async function checkCoverage(params: CoverageCheckParams): Promise<CoverageCheckResult> {
  const { userId, resourceCategory, hoursNeeded } = params;

  // Gate: only eligible resource types
  if (!CREDIT_ELIGIBLE_CATEGORIES.has(resourceCategory)) {
    return {
      covered: false,
      reason: 'Resource type not eligible for credit coverage',
      isEligibleMember: false,
    };
  }

  // Resolve VO membership
  const voId = await resolveVirtualOfficeId(userId);
  if (!voId) {
    return {
      covered: false,
      reason: 'User is not an active Virtual/Private Office member',
      isEligibleMember: false,
    };
  }

  // Call DB function
  const { data, error } = await supabase.rpc('check_vo_booking_credits', {
    p_virtual_office_id: voId,
    p_hours_needed: hoursNeeded,
  });

  if (error) {
    console.error('[voCredits] check_vo_booking_credits RPC error:', error);
    return {
      covered: false,
      reason: 'Error checking credits — defaulting to payment',
      isEligibleMember: true,
      virtualOfficeId: voId,
    };
  }

  const result = data as { available_credits: number; requested_hours: number; sufficient_credits: boolean };

  console.log('[voCredits] coverage_check:', {
    covered: result.sufficient_credits,
    remaining: result.available_credits,
    requested: result.requested_hours,
  });

  return {
    covered: result.sufficient_credits,
    reason: result.sufficient_credits
      ? `Covered by your plan (${result.available_credits} hrs remaining)`
      : `Insufficient credits: ${result.available_credits} hrs available, ${result.requested_hours} hrs needed`,
    remainingHours: result.available_credits,
    virtualOfficeId: voId,
    isEligibleMember: true,
  };
}

// ---------------------------------------------------------------------------
// deductCoverage
// ---------------------------------------------------------------------------
export async function deductCoverage(params: DeductCoverageParams): Promise<DeductCoverageResult> {
  const { virtualOfficeId, bookingId, hoursUsed } = params;

  const { data, error } = await supabase.rpc('deduct_vo_booking_credits', {
    p_virtual_office_id: virtualOfficeId,
    p_reservation_id: bookingId,
    p_hours_used: hoursUsed,
  });

  if (error) {
    console.error('[voCredits] deduct_vo_booking_credits RPC error:', error);
    return { ok: false, reason: error.message };
  }

  const ok = data === true;
  console.log('[voCredits] ledger_deducted:', ok);
  return { ok, reason: ok ? undefined : 'Deduction incomplete — insufficient credits mid-transaction' };
}

// ---------------------------------------------------------------------------
// restoreCoverage
// ---------------------------------------------------------------------------
export async function restoreCoverage(params: RestoreCoverageParams): Promise<RestoreCoverageResult> {
  const { bookingId, actorId, reason } = params;

  const { data, error } = await supabase.rpc('restore_vo_booking_credits', {
    p_booking_id: bookingId,
    p_actor: actorId,
    p_reason: reason || 'cancellation',
  });

  if (error) {
    console.error('[voCredits] restore_vo_booking_credits RPC error:', error);
    return { ok: false, restoredTotal: 0, reason: error.message };
  }

  const result = data as { ok: boolean; restored_total: number; reason?: string };
  console.log('[voCredits] restored:', result.ok, 'delta:', result.restored_total);

  return {
    ok: result.ok,
    restoredTotal: result.restored_total,
    reason: result.reason,
  };
}
