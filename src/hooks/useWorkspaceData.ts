
import { useState } from 'react';
import { WorkspaceLocation, WorkspaceService } from '@/types/location';

export const useWorkspaceData = () => {
  const [locations, setLocations] = useState<WorkspaceLocation[]>([]);
  const [services, setServices] = useState<WorkspaceService[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLocations = async () => {
    setLoading(true);
    setError(null);
    try {
      // workspace_locations table not yet created — return empty
      setLocations([]);
    } catch (err) {
      setError('Failed to fetch locations');
    } finally {
      setLoading(false);
    }
  };

  const fetchServices = async (locationId: string) => {
    setLoading(true);
    setError(null);
    try {
      // workspace_services table not yet created — return empty
      setServices([]);
    } catch (err) {
      setError('Failed to fetch services');
    } finally {
      setLoading(false);
    }
  };

  return {
    locations,
    services,
    loading,
    error,
    fetchLocations,
    fetchServices
  };
};
