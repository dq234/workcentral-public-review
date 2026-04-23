import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface OfficeSuite {
  id: string;
  name?: string;
  suite_number: string;
  location?: string;
  location_id: string;
  location_name: string;
  size?: string;
  size_sqft: number;
  capacity: number;
  price_monthly: number;
  price_quarterly?: number;
  price_yearly?: number;
  description: string;
  features: string[];
  amenities: string[];
  images: string[];
  floor_plan_url?: string;
  status: string;
  availability_date?: string;
}

export const useOfficeSuites = () => {
  const [officeSuites, setOfficeSuites] = useState<OfficeSuite[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOfficeSuites = async (locationId?: string) => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('office_suites')
        .select('*')
        .eq('status', 'available')
        .order('suite_number');

      if (locationId && locationId !== 'all') {
        query = query.eq('location_id', locationId);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(error.message);
      }

      setOfficeSuites(data || []);
    } catch (err) {
      console.error('Error fetching office suites:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch office suites');
      toast.error('Failed to load office suites');
    } finally {
      setLoading(false);
    }
  };

  const getOfficeSuitesByHub = (hubId: string) => {
    // Map hub IDs to location UUIDs
    const hubToLocationMap: Record<string, string> = {
      'alaka-estate-surulere': '550e8400-e29b-41d4-a716-446655440001',
      'lagos-ogunlana': '550e8400-e29b-41d4-a716-446655440002',
      'lagos-ilupeju': '550e8400-e29b-41d4-a716-446655440003'
    };

    const locationUuid = hubToLocationMap[hubId];
    return officeSuites.filter(suite => suite.location_id === locationUuid);
  };

  const getOfficeSuitesForLocation = (locationKey: string) => {
    const locationFilters: Record<string, string[]> = {
      lagos: ['alaka-estate-surulere', 'lagos-ogunlana', 'lagos-ilupeju'],
      abuja: ['abuja-central'],
      port_harcourt: ['port-harcourt-gra']
    };

    const hubIds = locationFilters[locationKey] || [];
    return officeSuites.filter(suite => hubIds.includes(suite.location_id));
  };

  useEffect(() => {
    fetchOfficeSuites();
  }, []);

  return {
    officeSuites,
    loading,
    error,
    fetchOfficeSuites,
    getOfficeSuitesByHub,
    getOfficeSuitesForLocation,
    refetch: fetchOfficeSuites
  };
};