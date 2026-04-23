import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { useTenant } from "@/contexts/TenantContext";
import { supabase } from "@/integrations/supabase/client";

interface TenantAwareQueryOptions<T> extends Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'> {
  queryKey: string[];
  queryFn: (tenantId: string) => Promise<T>;
  requireTenant?: boolean;
}

export function useTenantAwareQuery<T>(options: TenantAwareQueryOptions<T>) {
  const { tenantId, isLoading: tenantLoading } = useTenant();
  const { queryKey, queryFn, requireTenant = true, ...queryOptions } = options;

  return useQuery({
    queryKey: [...queryKey, tenantId],
    queryFn: () => {
      if (requireTenant && !tenantId) {
        throw new Error('No tenant context available');
      }
      return queryFn(tenantId!);
    },
    enabled: !tenantLoading && (!requireTenant || !!tenantId) && (queryOptions.enabled !== false),
    ...queryOptions,
  });
}

// Helper functions for common tenant-aware queries
export const createTenantQuery = (tableName: string) => {
  return (tenantId: string) => 
    supabase
      .from(tableName as any)
      .select('*')
      .eq('workspace_id', tenantId);
};

export const createTenantQueryWithSelect = (tableName: string, select: string) => {
  return (tenantId: string) => 
    supabase
      .from(tableName as any)
      .select(select)
      .eq('workspace_id', tenantId);
};