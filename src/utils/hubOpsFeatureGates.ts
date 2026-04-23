/**
 * Hub Ops Feature Gates — Phase 3C
 * 
 * Shared feature gate utility for UI + hooks.
 * Server-side gating uses the Deno equivalent in edge functions.
 * 
 * Priority: org override > plan map > default deny
 * Fail-closed: if hub_ops_core_enabled is false, everything is off.
 */

import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

export const HUB_OPS_FEATURE_KEYS = [
  'hub_ops_core_enabled',
  'hub_ops_live_control_enabled',
  'hub_ops_insights_enabled',
  'hub_ops_exec_brief_enabled',
  'hub_ops_sla_prediction_enabled',
  'hub_ops_confidence_enabled',
  'hub_ops_hygiene_flags_enabled',
  'hub_ops_cost_intelligence_enabled',
  'hub_ops_delivery_enabled',
  'hub_ops_delivery_email_enabled',
  'hub_ops_delivery_slack_enabled',
  'hub_ops_pdf_exports_enabled',
  'hub_ops_escalations_enabled',
  'hub_ops_white_label_enabled',
] as const;

export type HubOpsFeatureKey = typeof HUB_OPS_FEATURE_KEYS[number];

export type HubOpsEffectiveFeatures = Record<HubOpsFeatureKey, boolean>;

const DEFAULT_FEATURES: HubOpsEffectiveFeatures = Object.fromEntries(
  HUB_OPS_FEATURE_KEYS.map(k => [k, false])
) as HubOpsEffectiveFeatures;

/**
 * Fetch effective features for a workspace via the DB RPC.
 * Fail-closed: returns all-false on any error.
 */
export async function getEffectiveFeatures(workspaceId: string): Promise<HubOpsEffectiveFeatures> {
  try {
    const { data, error } = await supabase.rpc('rpc_get_hub_ops_effective_features', {
      p_workspace_id: workspaceId,
    });

    if (error) {
      logger.error('Failed to fetch hub ops effective features', { error: error.message, workspaceId });
      return { ...DEFAULT_FEATURES };
    }

    // Merge with defaults to ensure all keys present
    const result = { ...DEFAULT_FEATURES };
    if (data && typeof data === 'object') {
      for (const key of HUB_OPS_FEATURE_KEYS) {
        if (key in (data as Record<string, unknown>)) {
          result[key] = !!(data as Record<string, boolean>)[key];
        }
      }
    }

    return result;
  } catch (err) {
    logger.error('Exception fetching hub ops features', { error: String(err) });
    return { ...DEFAULT_FEATURES };
  }
}

/**
 * Check if a specific feature is enabled.
 */
export function hasFeature(features: HubOpsEffectiveFeatures, key: HubOpsFeatureKey): boolean {
  // Fail-closed: core must be enabled for anything to work
  if (!features.hub_ops_core_enabled) return false;
  return !!features[key];
}

/**
 * Map route paths to required feature keys.
 */
export const ROUTE_FEATURE_MAP: Record<string, HubOpsFeatureKey> = {
  'insights': 'hub_ops_insights_enabled',
  'executive-brief': 'hub_ops_exec_brief_enabled',
  'delivery': 'hub_ops_delivery_enabled',
  'escalations': 'hub_ops_escalations_enabled',
};

/**
 * Map nav items to feature keys for conditional visibility.
 */
export const NAV_FEATURE_MAP: Record<string, HubOpsFeatureKey> = {
  '/internal/hub-operations/insights': 'hub_ops_insights_enabled',
  '/internal/hub-operations/executive-brief': 'hub_ops_exec_brief_enabled',
  '/internal/hub-operations/delivery': 'hub_ops_delivery_enabled',
  '/internal/hub-operations/escalations': 'hub_ops_escalations_enabled',
};
