
import { useState, useEffect } from 'react';
import { ServiceCatalogService, ServiceCatalogItem } from '@/services/serviceCatalog';
import { toast } from 'sonner';

export const useServiceCatalog = (category?: string) => {
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data: ServiceCatalogItem[];
      if (category) {
        data = await ServiceCatalogService.getServicesByCategory(category);
      } else {
        data = await ServiceCatalogService.getAllActiveServices();
      }
      
      setServices(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch services';
      setError(errorMessage);
      toast.error('Failed to load services');
      console.error('Error in useServiceCatalog:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [category]);

  return { services, loading, error, refetch: fetchServices };
};

export const useServiceBySlug = (slug: string) => {
  const [service, setService] = useState<ServiceCatalogItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchService = async () => {
      if (!slug) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const data = await ServiceCatalogService.getServiceBySlug(slug);
        setService(data);
        
        if (!data) {
          setError('Service not found');
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch service';
        setError(errorMessage);
        console.error('Error in useServiceBySlug:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [slug]);

  return { service, loading, error };
};

export const useFeaturedServices = () => {
  const [services, setServices] = useState<ServiceCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedServices = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await ServiceCatalogService.getFeaturedServices();
        setServices(data);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch featured services';
        setError(errorMessage);
        console.error('Error in useFeaturedServices:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedServices();
  }, []);

  return { services, loading, error };
};
