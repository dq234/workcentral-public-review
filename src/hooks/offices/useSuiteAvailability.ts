import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SuiteAvailability } from '@/hooks/useOfficeSuiteLeases';

interface UseSuiteAvailabilityOptions {
  suiteResourceId?: string;
  enabled?: boolean;
  refreshInterval?: number;
  workspaceId?: string;
}

// Overload 1: Legacy signature (suiteResourceId as first arg)
export function useSuiteAvailability(
  suiteResourceId: string,
  opts?: { enabled?: boolean; workspaceId?: string }
): {
  availability: SuiteAvailability | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

// Overload 2: Options object signature
export function useSuiteAvailability(
  opts: UseSuiteAvailabilityOptions
): {
  availability: SuiteAvailability | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

// Implementation
export function useSuiteAvailability(
  suiteResourceIdOrOpts: string | UseSuiteAvailabilityOptions,
  legacyOpts?: { enabled?: boolean; workspaceId?: string }
) {
  // Normalize arguments to support both legacy and new API
  const isLegacy = typeof suiteResourceIdOrOpts === 'string';
  const suiteResourceId = isLegacy 
    ? suiteResourceIdOrOpts 
    : suiteResourceIdOrOpts.suiteResourceId || '';
  const enabled = isLegacy 
    ? (legacyOpts?.enabled ?? true) 
    : (suiteResourceIdOrOpts.enabled ?? true);
  const refreshInterval = isLegacy 
    ? undefined 
    : suiteResourceIdOrOpts.refreshInterval;
  const workspaceId = isLegacy 
    ? legacyOpts?.workspaceId 
    : suiteResourceIdOrOpts.workspaceId;

  const [availability, setAvailability] = useState<SuiteAvailability | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailability = useCallback(async () => {
    if (!suiteResourceId || !enabled) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const { data, error: rpcError } = await supabase.rpc('get_suite_availability' as any, {
        p_suite_resource_id: suiteResourceId
      });

      if (rpcError) throw rpcError;

      setAvailability(data as unknown as SuiteAvailability);
    } catch (err) {
      console.error('Error fetching suite availability:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch availability');
      setAvailability(null);
    } finally {
      setLoading(false);
    }
  }, [suiteResourceId, enabled]);

  useEffect(() => {
    if (enabled && suiteResourceId) {
      fetchAvailability();
    } else {
      setLoading(false);
    }
  }, [enabled, suiteResourceId, fetchAvailability]);

  // Optional refresh interval
  useEffect(() => {
    if (refreshInterval && enabled && suiteResourceId) {
      const interval = setInterval(fetchAvailability, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, enabled, suiteResourceId, fetchAvailability]);

  return {
    availability,
    loading,
    error,
    refetch: fetchAvailability
  };
}

export default useSuiteAvailability;
