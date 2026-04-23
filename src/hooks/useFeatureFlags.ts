import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { logger } from '@/lib/logger';

interface FeatureFlag {
  id: string;
  key: string;
  enabled: boolean;
  roles: string[];
  notes?: string;
}

export const useFeatureFlags = () => {
  const { user } = useAuth();

  const { data: flags = [], isLoading, error } = useQuery<FeatureFlag[]>({
    queryKey: ['feature-flags', user?.id],
    queryFn: async () => {
      logger.debug('Fetching feature flags', { userId: user?.id });
      
      const { data, error } = await supabase
        .from('feature_flags')
        .select('*')
        .eq('enabled', true);

      if (error) {
        logger.error('Failed to fetch feature flags', { error: error.message });
        throw error;
      }

      logger.info('Feature flags loaded', { 
        flagCount: data.length,
        flags: data.map(f => f.key)
      });

      return data as FeatureFlag[];
    },
    enabled: !!user,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (renamed from cacheTime)
  });

  const isFeatureEnabled = (key: string): boolean => {
    const flag = flags.find(f => f.key === key);
    
    if (!flag) {
      logger.debug('Feature flag not found', { key });
      return false;
    }

    if (!flag.enabled) {
      logger.debug('Feature flag disabled', { key });
      return false;
    }

    // If no roles specified, feature is available to all authenticated users
    if (!flag.roles || flag.roles.length === 0) {
      const enabled = !!user;
      logger.debug('Feature flag check - no role restriction', { key, enabled });
      return enabled;
    }

    // For now, we'll implement basic role checking
    // This can be enhanced when user roles are implemented
    const enabled = !!user; // Basic authentication check
    
    logger.debug('Feature flag check', { 
      key, 
      enabled, 
      hasUser: !!user,
      requiredRoles: flag.roles 
    });

    return enabled;
  };

  const getEnabledFeatures = (): string[] => {
    return flags
      .filter(flag => isFeatureEnabled(flag.key))
      .map(flag => flag.key);
  };

  // Utility hooks for specific features
  const useHrmV2 = () => isFeatureEnabled('hrm_v2');
  const useLegalWorkflows = () => isFeatureEnabled('legal_workflows');
  const useMarketingAutomations = () => isFeatureEnabled('marketing_automations');
  const useMobileOfflineQueue = () => isFeatureEnabled('mobile_offline_queue');
  const useUnifiedShell = () => isFeatureEnabled('unified_shell');
  const useAdvancedObservability = () => isFeatureEnabled('advanced_observability');

  if (error) {
    logger.error('Feature flags query error', { error: error.message });
  }

  return {
    flags,
    isLoading,
    error,
    isFeatureEnabled,
    getEnabledFeatures,
    // Specific feature hooks
    useHrmV2,
    useLegalWorkflows,
    useMarketingAutomations,
    useMobileOfflineQueue,
    useUnifiedShell,
    useAdvancedObservability,
  };
};