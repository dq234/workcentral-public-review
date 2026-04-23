/**
 * useUserServiceEntitlements
 * 
 * Canonical React Query hook for the unified service entitlements view.
 * Replaces fragmented per-service queries with a single read model.
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type {
  UnifiedServiceEntitlement,
  ServiceEntitlementSummary,
  ServiceType,
} from '@/types/serviceEntitlements';
import { addDays, isAfter, isBefore } from 'date-fns';

async function fetchEntitlements(userId: string): Promise<UnifiedServiceEntitlement[]> {
  // Query the unified view, filtering to current user
  const { data, error } = await supabase
    .from('v_unified_service_entitlements' as any)
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('[useUserServiceEntitlements] query error:', error);
    throw error;
  }

  return (data ?? []) as unknown as UnifiedServiceEntitlement[];
}

function buildSummary(entitlements: UnifiedServiceEntitlement[]): ServiceEntitlementSummary {
  const now = new Date();
  const soon = addDays(now, 30);

  const activeServices = entitlements.filter(e => e.status === 'active');

  const byType = entitlements.reduce<Record<string, UnifiedServiceEntitlement[]>>((acc, e) => {
    const key = e.service_type;
    if (!acc[key]) acc[key] = [];
    acc[key].push(e);
    return acc;
  }, {}) as Record<ServiceType, UnifiedServiceEntitlement[]>;

  const expiringSoon = activeServices.filter(e => {
    if (!e.period_end) return false;
    const end = new Date(e.period_end);
    return isAfter(end, now) && isBefore(end, soon);
  });

  return {
    totalActive: activeServices.length,
    byType,
    activeServices,
    expiringSoon,
  };
}

export function useUserServiceEntitlements() {
  const { session } = useAuth();
  const userId = session?.user?.id;

  const query = useQuery({
    queryKey: ['user-service-entitlements', userId],
    queryFn: () => fetchEntitlements(userId!),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 min
    refetchOnWindowFocus: true,
  });

  const summary: ServiceEntitlementSummary | null =
    query.data ? buildSummary(query.data) : null;

  return {
    ...query,
    entitlements: query.data ?? [],
    summary,
  };
}

/**
 * Fetch entitlements for any user (admin use).
 * Requires admin/super_admin role for RLS to allow the read.
 */
export function useAdminUserServiceEntitlements(targetUserId: string | undefined) {
  return useQuery({
    queryKey: ['admin-service-entitlements', targetUserId],
    queryFn: () => fetchEntitlements(targetUserId!),
    enabled: !!targetUserId,
    staleTime: 60 * 1000,
  });
}
