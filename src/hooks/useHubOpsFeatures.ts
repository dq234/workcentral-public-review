/**
 * React hook for Hub Ops feature gating — Phase 3C
 * 
 * Uses RPC to fetch effective features for the active workspace.
 * Fail-closed: returns all-false while loading or on error.
 */

import { useQuery } from '@tanstack/react-query';
import { useWorkspace } from './useWorkspace';
import {
  getEffectiveFeatures,
  hasFeature,
  HubOpsFeatureKey,
  HubOpsEffectiveFeatures,
  HUB_OPS_FEATURE_KEYS,
} from '@/utils/hubOpsFeatureGates';

const ALL_DISABLED: HubOpsEffectiveFeatures = Object.fromEntries(
  HUB_OPS_FEATURE_KEYS.map(k => [k, false])
) as HubOpsEffectiveFeatures;

export function useHubOpsFeatures() {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;

  const { data: features = ALL_DISABLED, isLoading, error } = useQuery({
    queryKey: ['hub-ops-features', workspaceId],
    queryFn: () => getEffectiveFeatures(workspaceId!),
    enabled: !!workspaceId,
    staleTime: 2 * 60 * 1000, // 2 min
    gcTime: 5 * 60 * 1000,
  });

  const isEnabled = (key: HubOpsFeatureKey): boolean => {
    if (isLoading) return false; // fail-closed while loading
    return hasFeature(features, key);
  };

  return {
    features,
    isLoading,
    error,
    isEnabled,
    // Convenience
    coreEnabled: features.hub_ops_core_enabled,
    insightsEnabled: isEnabled('hub_ops_insights_enabled'),
    execBriefEnabled: isEnabled('hub_ops_exec_brief_enabled'),
    deliveryEnabled: isEnabled('hub_ops_delivery_enabled'),
    escalationsEnabled: isEnabled('hub_ops_escalations_enabled'),
    pdfExportsEnabled: isEnabled('hub_ops_pdf_exports_enabled'),
    whiteLabelEnabled: isEnabled('hub_ops_white_label_enabled'),
  };
}
