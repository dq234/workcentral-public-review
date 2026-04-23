/**
 * Hook for coworking check-in operations
 * Enhancement 3: Uses supabase.functions.invoke instead of hardcoded URLs
 * Enhancement 5 (client-side): Disable regenerate button temporarily
 */

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface CheckinToken {
  checkinId: string;
  checkinCode: string;
  expiresAt: string;
  locationName: string;
  method: 'qr' | 'code';
  qrPayload: string;
  sourceType: 'pass' | 'membership';
  reused?: boolean; // True if server returned existing token
}

export interface CheckinHistory {
  id: string;
  location_id: string;
  source_type: string;
  checkin_code: string | null;
  checkin_status: string;
  check_in_method: string;
  checked_in_at: string | null;
  checked_out_at: string | null;
  valid_from: string;
  valid_until: string | null;
  created_at: string;
  location?: {
    id: string;
    name: string;
  };
}

// Enhancement 5: Client-side cooldown (15 seconds)
const REGENERATE_COOLDOWN_MS = 15000;

export function useCoworkingCheckins() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeToken, setActiveToken] = useState<CheckinToken | null>(null);
  const [regenerateDisabledUntil, setRegenerateDisabledUntil] = useState<number>(0);

  // Fetch check-in history
  const historyQuery = useQuery({
    queryKey: ['coworking-checkins', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('coworking_checkins')
        .select(`
          *,
          location:workspace_locations(id, name)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return (data || []) as CheckinHistory[];
    },
    enabled: !!user?.id
  });

  // Enhancement 3: Create check-in token mutation using supabase.functions.invoke
  const createTokenMutation = useMutation({
    mutationFn: async ({ locationId, method = 'qr' }: { locationId: string; method?: 'qr' | 'code' }) => {
      // Enhancement 3: Use supabase.functions.invoke - no hardcoded URLs or API keys
      const { data, error } = await supabase.functions.invoke('cw-create-checkin-token', {
        body: { locationId, method }
      });

      if (error) {
        throw new Error(error.message || 'Failed to create check-in token');
      }

      if (!data?.success) {
        throw new Error(data?.error || 'Failed to create check-in token');
      }

      return data as CheckinToken & { success: boolean; reused?: boolean };
    },
    onSuccess: (data) => {
      setActiveToken({
        checkinId: data.checkinId,
        checkinCode: data.checkinCode,
        expiresAt: data.expiresAt,
        locationName: data.locationName,
        method: data.method,
        qrPayload: data.qrPayload,
        sourceType: data.sourceType,
        reused: data.reused
      });
      queryClient.invalidateQueries({ queryKey: ['coworking-checkins'] });
      
      // Enhancement 5: Set client-side cooldown
      setRegenerateDisabledUntil(Date.now() + REGENERATE_COOLDOWN_MS);
      
      if (data.reused) {
        toast.info('Using your existing check-in code');
      } else {
        toast.success('Check-in code generated!');
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  // Check if token is expired
  const isTokenExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date();
  };

  // Clear active token
  const clearToken = () => {
    setActiveToken(null);
  };

  // Enhancement 5: Check if regenerate is disabled (client-side cooldown)
  const isRegenerateDisabled = useCallback(() => {
    return Date.now() < regenerateDisabledUntil;
  }, [regenerateDisabledUntil]);

  // Get time remaining for cooldown (for UI display)
  const getRegenerateCooldownSeconds = useCallback(() => {
    const remaining = regenerateDisabledUntil - Date.now();
    return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
  }, [regenerateDisabledUntil]);

  // Get recent check-ins (last 5)
  const recentCheckins = historyQuery.data?.slice(0, 5) || [];

  // Get today's check-ins
  const todayCheckins = historyQuery.data?.filter(c => {
    const checkinDate = new Date(c.created_at);
    const today = new Date();
    return checkinDate.toDateString() === today.toDateString();
  }) || [];

  return {
    // Token operations
    activeToken,
    createToken: createTokenMutation.mutateAsync,
    isCreatingToken: createTokenMutation.isPending,
    clearToken,
    isTokenExpired,

    // Enhancement 5: Cooldown helpers
    isRegenerateDisabled,
    getRegenerateCooldownSeconds,
    regenerateDisabledUntil,

    // History
    checkinHistory: historyQuery.data || [],
    recentCheckins,
    todayCheckins,
    isLoadingHistory: historyQuery.isLoading,

    // Refetch
    refetch: () => {
      historyQuery.refetch();
    }
  };
}
