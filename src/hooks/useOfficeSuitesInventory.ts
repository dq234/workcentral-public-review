import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface AvailableOfficeSuite {
  id: string;
  suite_number: string;
  location_id: string;
  location_name: string;
  size_sqft: number;
  capacity: number;
  price_monthly: number;
  price_quarterly: number | null;
  price_yearly: number | null;
  description: string;
  features: string[];
  amenities: string[];
  images: string[];
  floor_plan_url: string | null;
  status: string;
  availability_date: string | null;
}

export interface OfficeSuiteFilters {
  locationId?: string;
  minCapacity?: number;
  maxCapacity?: number;
  minPrice?: number;
  maxPrice?: number;
}

export const useOfficeSuitesInventory = (filters?: OfficeSuiteFilters) => {
  const [suites, setSuites] = useState<AvailableOfficeSuite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAvailableSuites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Use office_suites with available status
      let query = supabase
        .from('office_suites')
        .select('*')
        .eq('status', 'available')
        .order('price_monthly', { ascending: true });

      // Apply filters
      if (filters?.locationId && filters.locationId !== 'all') {
        query = query.eq('location_id', filters.locationId);
      }

      if (filters?.minCapacity) {
        query = query.gte('capacity', filters.minCapacity);
      }

      if (filters?.maxCapacity) {
        query = query.lte('capacity', filters.maxCapacity);
      }

      if (filters?.minPrice) {
        query = query.gte('price_monthly', filters.minPrice);
      }

      if (filters?.maxPrice) {
        query = query.lte('price_monthly', filters.maxPrice);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      setSuites((data as AvailableOfficeSuite[]) || []);
    } catch (err) {
      console.error('Error fetching available office suites:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch office suites';
      setError(errorMessage);
      toast.error('Failed to load available office suites');
    } finally {
      setLoading(false);
    }
  }, [filters?.locationId, filters?.minCapacity, filters?.maxCapacity, filters?.minPrice, filters?.maxPrice]);

  useEffect(() => {
    fetchAvailableSuites();
  }, [fetchAvailableSuites]);

  const getSuiteById = useCallback((suiteId: string) => {
    return suites.find(suite => suite.id === suiteId);
  }, [suites]);

  const getSuitesByLocation = useCallback((locationId: string) => {
    return suites.filter(suite => suite.location_id === locationId);
  }, [suites]);

  return {
    suites,
    loading,
    error,
    refetch: fetchAvailableSuites,
    getSuiteById,
    getSuitesByLocation
  };
};
