
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { WorkspaceLocation, WorkspaceService } from '@/types/location';
import { toast } from 'sonner';

export const useWorkspaceLocations = () => {
  const [locations, setLocations] = useState<WorkspaceLocation[]>([]);
  const [services, setServices] = useState<WorkspaceService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLocations = async () => {
    try {
      const { data, error } = await supabase
        .from('workspace_locations')
        .select('*')
        .eq('status', 'active')
        .order('featured', { ascending: false })
        .order('name');

      if (error) throw error;
      
      const transformedData = data?.map(location => ({
        ...location,
        coordinates: location.coordinates ? 
          (typeof location.coordinates === 'string' ? 
            JSON.parse(location.coordinates) : 
            location.coordinates) : null,
        operating_hours: location.operating_hours ? 
          (typeof location.operating_hours === 'string' ? 
            JSON.parse(location.operating_hours) : 
            location.operating_hours) : {}
      })) || [];

      setLocations(transformedData);
    } catch (err) {
      console.error('Error fetching locations:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch locations');
      toast.error('Failed to load locations');
    }
  };

  const fetchServices = async (locationId?: string) => {
    try {
      // No workspace_services table yet — return empty array
      setServices([]);
    } catch (err) {
      console.error('Error fetching services:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch services');
      toast.error('Failed to load services');
    }
  };

  const getServicesByType = (serviceType: string, locationId?: string) => {
    return services.filter(service => 
      service.service_type === serviceType && 
      (!locationId || service.location_id === locationId || service.location_id === 'all')
    );
  };

  const getLocationById = (id: string) => {
    return locations.find(location => location.id === id);
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchLocations(), fetchServices()]);
      setLoading(false);
    };

    loadData();
  }, []);

  return {
    locations,
    services,
    loading,
    error,
    fetchLocations,
    fetchServices,
    getServicesByType,
    getLocationById,
    refetch: () => {
      fetchLocations();
      fetchServices();
    }
  };
};
