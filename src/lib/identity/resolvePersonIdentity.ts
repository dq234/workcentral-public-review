/**
 * Canonical Identity Resolution — Single Entry Point
 * 
 * ALL identity resolution MUST go through this module.
 * No direct queries to employees/visitors/auth for identity matching.
 */
import { supabase } from '@/integrations/supabase/client';

export interface ResolvePersonParams {
  workspaceId: string;
  personType: 'staff' | 'member' | 'visitor';
  userId?: string | null;
  email?: string | null;
  phone?: string | null;
  fingerprint?: string | null;
  qrToken?: string | null;
  displayName?: string | null;
  allowCreate?: boolean;
  workspaceLocationId?: string | null;
  actorUserId?: string | null;
}

export interface ResolvePersonResult {
  personIdentityId: string | null;
  action: 'matched' | 'created' | 'merged' | 'blocked' | 'failed';
  reason: string;
}

/**
 * Resolve a person identity through the canonical SECURITY DEFINER RPC.
 * Returns the person_identity_id + action taken.
 */
export async function resolvePersonIdentity(
  params: ResolvePersonParams
): Promise<ResolvePersonResult> {
  const { data, error } = await supabase.rpc('resolve_person_identity', {
    p_workspace_id: params.workspaceId,
    p_person_type: params.personType,
    p_user_id: params.userId ?? null,
    p_email: params.email ?? null,
    p_phone: params.phone ?? null,
    p_fingerprint: params.fingerprint ?? null,
    p_qr_token: params.qrToken ?? null,
    p_display_name: params.displayName ?? null,
    p_allow_create: params.allowCreate ?? true,
    p_workspace_location_id: params.workspaceLocationId ?? null,
    p_actor_user_id: params.actorUserId ?? null,
  });

  if (error) {
    console.error('[IdentitySpine] resolve_person_identity error:', error.message);
    return { personIdentityId: null, action: 'failed', reason: error.message };
  }

  const result = data as any;
  return {
    personIdentityId: result?.person_identity_id ?? null,
    action: result?.action ?? 'failed',
    reason: result?.reason ?? 'Unknown',
  };
}
