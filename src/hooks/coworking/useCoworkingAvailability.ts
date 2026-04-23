/**
 * Hook: Coworking Seat Availability per Location + Date
 * Calls get_coworking_availability RPC (SSOT for capacity enforcement)
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CoworkingAvailability {
  location_id: string;
  location_name: string;
  date: string;
  total_capacity: number;
  reserved_count: number;
  available_count: number;
  is_available: boolean;
  error?: string;
}

export const useCoworkingAvailability = (locationId?: string, date?: Date) => {
  // Build date string in YYYY-MM-DD (timezone-safe local construction)
  const dateStr = date
    ? `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    : null;

  return useQuery({
    queryKey: ['coworking', 'availability', locationId, dateStr],
    queryFn: async (): Promise<CoworkingAvailability | null> => {
      if (!locationId || !dateStr) return null;

      const { data, error } = await supabase.rpc('get_coworking_availability', {
        p_location_id: locationId,
        p_date: dateStr
      });

      if (error) throw error;
      return data as unknown as CoworkingAvailability;
    },
    enabled: !!locationId && !!dateStr,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};
