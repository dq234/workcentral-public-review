/**
 * Hook: Coworking Inventory Dashboard
 * Fetches availability for all active locations on a given date
 */
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { CoworkingAvailability } from './useCoworkingAvailability';

export const useCoworkingInventoryDashboard = (date: Date, workspaceId?: string | null) => {
  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  return useQuery({
    queryKey: ['coworking', 'inventory-dashboard', dateStr, workspaceId],
    queryFn: async () => {
      // 1. Get all active locations with capacity scoped to workspace
      let query = (supabase as any)
        .from('workspace_locations')
        .select('id, name, capacity')
        .eq('status', 'active')
        .not('capacity', 'is', null)
        .order('name');

      if (workspaceId) {
        query = query.eq('workspace_id', workspaceId);
      }

      const { data: locations, error: locErr } = await query;

      if (locErr) throw locErr;
      if (!locations?.length) return [];

      // 2. Fetch availability for each location in parallel
      const results = await Promise.all(
        locations.map(async (loc: any) => {
          const { data, error } = await supabase.rpc('get_coworking_availability', {
            p_location_id: loc.id,
            p_date: dateStr,
          });

          if (error) {
            return {
              location_id: loc.id,
              location_name: loc.name,
              date: dateStr,
              total_capacity: loc.capacity ?? 0,
              reserved_count: 0,
              available_count: loc.capacity ?? 0,
              is_available: true,
              error: error.message,
            } as CoworkingAvailability;
          }

          return data as unknown as CoworkingAvailability;
        })
      );

      return results;
    },
    enabled: !!workspaceId,
    staleTime: 1000 * 60 * 2,
    refetchInterval: 1000 * 60 * 2,
  });
};
