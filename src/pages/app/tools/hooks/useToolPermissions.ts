/**
 * useToolPermissions — Unified tool access hook.
 *
 * Primary source: useEffectiveEntitlements (v_unified_service_entitlements)
 * Fallback: useSubscription (legacy billing_plans adapter — non-overriding)
 *
 * Returns normalized permission state consumed by ToolAccessControl.
 */

import { useMemo } from 'react';
import { useEffectiveEntitlements } from '@/lib/entitlements/useEffectiveEntitlements';
import { useSubscription } from '@/hooks/useSubscription';
import {
  resolveEntitlementKey,
  entitlementMatchesService,
} from '@/lib/services/toolEntitlementMap';

export type ToolPermissionStatus = 'active' | 'pending' | 'locked' | 'inactive';

export interface ToolPermission {
  tool: string;
  entitlementKey: string | null;
  status: ToolPermissionStatus;
  allowed: boolean;
  source: 'entitlement' | 'legacy-subscription-fallback';
  reason?: string;
}

export const useToolPermissions = (toolId: string): ToolPermission => {
  const {
    entitlements,
    activeEntitlements,
    isLoading: entitlementLoading,
    error: entitlementError,
  } = useEffectiveEntitlements();

  const { canAccessDigitalTools, loading: subscriptionLoading } = useSubscription();

  return useMemo<ToolPermission>(() => {
    const entitlementKey = resolveEntitlementKey(toolId);

    // ── Still loading ──
    if (entitlementLoading || subscriptionLoading) {
      return {
        tool: toolId,
        entitlementKey,
        status: 'pending',
        allowed: false,
        source: 'entitlement',
        reason: 'Loading entitlement data',
      };
    }

    // ── Primary: resolve from entitlement spine ──
    if (entitlementKey && entitlements.length > 0) {
      // Find matching entitlement
      const match = activeEntitlements.find((e) =>
        entitlementMatchesService(e.service_type, entitlementKey)
      );

      if (match) {
        return {
          tool: toolId,
          entitlementKey,
          status: 'active',
          allowed: true,
          source: 'entitlement',
        };
      }

      // Check for pending (non-active) entitlement
      const pendingMatch = entitlements.find(
        (e) =>
          entitlementMatchesService(e.service_type, entitlementKey) &&
          (e.status === 'pending' || e.status === 'draft')
      );

      if (pendingMatch) {
        return {
          tool: toolId,
          entitlementKey,
          status: 'pending',
          allowed: false,
          source: 'entitlement',
          reason: 'Entitlement activation in progress',
        };
      }

      // Check for cancelled / expired
      const inactiveMatch = entitlements.find(
        (e) =>
          entitlementMatchesService(e.service_type, entitlementKey) &&
          (e.status === 'cancelled' || e.status === 'expired' || e.status === 'inactive')
      );

      if (inactiveMatch) {
        return {
          tool: toolId,
          entitlementKey,
          status: 'locked',
          allowed: false,
          source: 'entitlement',
          reason: `Entitlement ${inactiveMatch.status}`,
        };
      }
    }

    // ── Legacy fallback: useSubscription (non-overriding) ──
    // Only used when entitlement spine has no records (e.g. legacy users)
    // IMPORTANT: if entitlement spine explicitly returned locked/inactive, fallback does NOT override.
    if (entitlements.length === 0 && !entitlementError) {
      try {
        const hasLegacyAccess = canAccessDigitalTools();
        if (hasLegacyAccess) {
          return {
            tool: toolId,
            entitlementKey,
            status: 'active',
            allowed: true,
            source: 'legacy-subscription-fallback',
            reason: 'Resolved via legacy subscription plan',
          };
        }
      } catch {
        // Fallback failed silently — continue to inactive
      }
    }

    // ── No access ──
    return {
      tool: toolId,
      entitlementKey,
      status: 'inactive',
      allowed: false,
      source: 'entitlement',
      reason: 'No active entitlement found',
    };
  }, [
    toolId,
    entitlements,
    activeEntitlements,
    entitlementLoading,
    entitlementError,
    subscriptionLoading,
    canAccessDigitalTools,
  ]);
};
