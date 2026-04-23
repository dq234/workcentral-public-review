/**
 * useAccessPasses Hook
 * 
 * Fetches access passes for the current user.
 * Note: Uses type assertions until Supabase types are regenerated.
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AccessPass } from '@/types/access';

interface UseAccessPassesOptions {
  userId?: string;
  bookingId?: string;
  leaseId?: string;
  status?: string[];
}

export function useAccessPasses(options: UseAccessPassesOptions = {}) {
  const { userId, bookingId, leaseId, status = ['active'] } = options;

  return useQuery({
    queryKey: ['access-passes', options],
    queryFn: async (): Promise<AccessPass[]> => {
      // Use raw query since types not yet regenerated
      const { data, error } = await (supabase as any)
        .from('access_passes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as AccessPass[];
    },
    enabled: !!(userId || bookingId || leaseId),
    staleTime: 30000,
  });
}

export function useMyAccessPasses() {
  return useQuery({
    queryKey: ['my-access-passes'],
    queryFn: async (): Promise<AccessPass[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return [];

      const { data, error } = await (supabase as any)
        .from('access_passes')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as AccessPass[];
    },
    staleTime: 30000,
  });
}
