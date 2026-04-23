/**
 * useEffectiveEntitlements — Hook for reading user's effective service entitlements.
 * Wraps the v_unified_service_entitlements view with TanStack Query.
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface EffectiveServiceEntitlement {
  id: string;
  user_id: string;
  service_type: string;
  status: string;
  period_start: string | null;
  period_end: string | null;
  credits_remaining: number | null;
  source: string;
}

export function useEffectiveEntitlements() {
  const { user } = useAuth();

  const { data: entitlements = [], isLoading, error } = useQuery({
    queryKey: ['effective-entitlements', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from('v_unified_service_entitlements' as any)
        .select('*')
        .eq('user_id', user.id);
      
      if (error) throw error;
      return (data || []) as unknown as EffectiveServiceEntitlement[];
    },
    enabled: !!user?.id,
    staleTime: 30_000,
  });

  const activeEntitlements = entitlements.filter(e => e.status === 'active');

  const hasService = (serviceType: string): boolean => {
    return activeEntitlements.some(e => e.service_type === serviceType);
  };

  const getEntitlement = (serviceType: string): EffectiveServiceEntitlement | undefined => {
    return activeEntitlements.find(e => e.service_type === serviceType);
  };

  return {
    entitlements,
    activeEntitlements,
    isLoading,
    error,
    hasService,
    getEntitlement,
    hasAnyService: activeEntitlements.length > 0,
  };
}
