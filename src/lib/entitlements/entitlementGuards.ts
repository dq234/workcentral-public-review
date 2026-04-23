/**
 * Entitlement Guards
 * 
 * Utility functions for checking service entitlements in UI components.
 * Reads from the unified entitlement view — never from local flags.
 */

import { supabase } from '@/integrations/supabase/client';

export type EntitlementStatus = 'active' | 'expired' | 'suspended' | 'pending' | 'none';

export interface EntitlementCheck {
  hasAccess: boolean;
  status: EntitlementStatus;
  expiresAt: string | null;
  quotaRemaining: number | null;
}

/**
 * Check if a user has an active entitlement for a specific service.
 * Reads from v_unified_service_entitlements.
 */
export async function checkServiceEntitlement(
  userId: string,
  serviceType: string
): Promise<EntitlementCheck> {
  const { data, error } = await supabase
    .from('v_unified_service_entitlements' as any)
    .select('status, period_end, credits_remaining')
    .eq('user_id', userId)
    .eq('service_type', serviceType)
    .maybeSingle();

  if (error || !data) {
    return { hasAccess: false, status: 'none', expiresAt: null, quotaRemaining: null };
  }

  const rec = data as any;
  const status = (rec.status as EntitlementStatus) || 'none';
  return {
    hasAccess: status === 'active',
    status,
    expiresAt: rec.period_end || null,
    quotaRemaining: rec.credits_remaining ?? null,
  };
}

/**
 * Check if a user has ANY active service entitlement.
 */
export async function hasAnyActiveEntitlement(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from('v_unified_service_entitlements' as any)
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'active')
    .limit(1);

  return (data?.length || 0) > 0;
}

/**
 * Get all active entitlements for a user (for dashboard display).
 */
export async function getUserActiveEntitlements(userId: string) {
  const { data, error } = await supabase
    .from('v_unified_service_entitlements' as any)
    .select('*')
    .eq('user_id', userId)
    .eq('status', 'active');

  if (error) {
    console.error('[EntitlementGuards] Failed to fetch entitlements:', error);
    return [];
  }
  return data || [];
}
