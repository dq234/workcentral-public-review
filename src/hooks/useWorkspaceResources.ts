import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface WorkspaceResource {
  id: string;
  location_id: string;
  service_category: 'training-room' | 'meeting-room' | 'private-office' | 'coworking';
  name: string;
  description: string | null;
  capacity_min: number;
  capacity_max: number;
  hourly_rate: number | null;
  daily_rate: number | null;
  monthly_rate: number | null;
  quarterly_discount_percent: number;
  half_yearly_discount_percent: number;
  yearly_discount_percent: number;
  amenities: string[];
  image_url: string | null;
  gallery: any | null;
  status: 'available' | 'booked' | 'maintenance' | 'unavailable';
  available_from: string | null;
  current_booking_end: string | null;
  max_advance_booking_months: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceAddon {
  id: string;
  service_category: string;
  name: string;
  description: string | null;
  price: number;
  price_type: 'flat' | 'per_person' | 'per_hour' | 'per_month';
  is_active: boolean;
}

export interface ResourceBooking {
  id: string;
  resource_id: string;
  start_date: string;
  end_date: string;
  start_time: string | null;
  end_time: string | null;
  duration_type: 'hourly' | 'daily' | 'monthly' | 'quarterly' | 'half-yearly' | 'yearly';
  duration_value: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  total_amount: number | null;
  notes: string | null;
}

export type ServiceCategory = 'training-room' | 'meeting-room' | 'private-office' | 'coworking';

export const SERVICE_CATEGORY_LABELS: Record<ServiceCategory, string> = {
  'training-room': 'Training Rooms',
  'meeting-room': 'Meeting Rooms',
  'private-office': 'Private Offices',
  'coworking': 'Coworking'
};

export const SERVICE_CATEGORY_ICONS: Record<ServiceCategory, string> = {
  'training-room': '🎓',
  'meeting-room': '🤝',
  'private-office': '🏢',
  'coworking': '💻'
};

export const useWorkspaceResources = () => {
  const [resources, setResources] = useState<WorkspaceResource[]>([]);
  const [addons, setAddons] = useState<ServiceAddon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchResources = async () => {
    try {
      const { data, error } = await supabase
        .from('workspace_resources')
        .select('*')
        .order('name');

      if (error) throw error;
      
      setResources((data || []).map(r => ({
        ...r,
        amenities: Array.isArray(r.amenities) ? r.amenities : []
      })) as WorkspaceResource[]);
    } catch (err) {
      console.error('Error fetching resources:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch resources');
      toast.error('Failed to load workspace resources');
    }
  };

  const fetchAddons = async () => {
    try {
      const { data, error } = await supabase
        .from('service_addons')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setAddons((data || []) as ServiceAddon[]);
    } catch (err) {
      console.error('Error fetching addons:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch addons');
    }
  };

  // Get unique service categories available at a location
  const getServiceCategoriesForLocation = (locationId: string): ServiceCategory[] => {
    const categories = new Set<ServiceCategory>();
    resources
      .filter(r => r.location_id === locationId)
      .forEach(r => categories.add(r.service_category));
    return Array.from(categories);
  };

  // Get resources by location and category
  const getResourcesByLocationAndCategory = (locationId: string, category: ServiceCategory): WorkspaceResource[] => {
    return resources.filter(r => 
      r.location_id === locationId && 
      r.service_category === category
    );
  };

  // Get addons for a specific service category
  const getAddonsForCategory = (category: ServiceCategory): ServiceAddon[] => {
    return addons.filter(a => a.service_category === category);
  };

  // Check if a resource is bookable (available or has future availability)
  const isResourceBookable = (resource: WorkspaceResource): boolean => {
    if (resource.status === 'available') return true;
    if (resource.status === 'booked' && resource.current_booking_end) {
      const endDate = new Date(resource.current_booking_end);
      const maxAdvanceDate = new Date();
      maxAdvanceDate.setMonth(maxAdvanceDate.getMonth() + resource.max_advance_booking_months);
      return endDate <= maxAdvanceDate;
    }
    return false;
  };

  // Get availability status text — prefers available_from over current_booking_end
  const getAvailabilityStatus = (resource: WorkspaceResource): { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' } => {
    switch (resource.status) {
      case 'available':
        return { text: 'Available Now', variant: 'default' };
      case 'booked': {
        // Prefer available_from; fall back to current_booking_end for backward compat
        const dateStr = resource.available_from ?? resource.current_booking_end;
        if (dateStr) {
          const availDate = new Date(dateStr);
          return { 
            text: `Available from ${availDate.toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })}`, 
            variant: 'secondary' 
          };
        }
        return { text: 'Currently Booked', variant: 'secondary' };
      }
      case 'maintenance':
        return { text: 'Under Maintenance', variant: 'outline' };
      case 'unavailable':
        return { text: 'Unavailable', variant: 'destructive' };
      default:
        return { text: 'Unknown', variant: 'outline' };
    }
  };

  // Create a new booking
  const createResourceBooking = async (booking: Omit<ResourceBooking, 'id'>): Promise<ResourceBooking | null> => {
    try {
      const { data, error } = await supabase
        .from('resource_bookings')
        .insert([booking])
        .select()
        .single();

      if (error) throw error;
      return data as ResourceBooking;
    } catch (err) {
      console.error('Error creating booking:', err);
      toast.error('Failed to create booking');
      return null;
    }
  };

  // Check availability for a specific date range
  const checkAvailability = async (
    resourceId: string, 
    startDate: string, 
    endDate: string,
    startTime?: string,
    endTime?: string
  ): Promise<boolean> => {
    try {
      let query = supabase
        .from('resource_bookings')
        .select('id')
        .eq('resource_id', resourceId)
        .in('status', ['pending', 'confirmed'])
        .lte('start_date', endDate)
        .gte('end_date', startDate);

      const { data, error } = await query;
      if (error) throw error;
      
      // If there are overlapping bookings, check time slots for hourly bookings
      if (data && data.length > 0 && startTime && endTime) {
        // For now, consider any date overlap as unavailable
        // More sophisticated time-slot checking can be added later
        return false;
      }
      
      return !data || data.length === 0;
    } catch (err) {
      console.error('Error checking availability:', err);
      return false;
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchResources(), fetchAddons()]);
      setLoading(false);
    };

    loadData();
  }, []);

  return {
    resources,
    addons,
    loading,
    error,
    fetchResources,
    fetchAddons,
    getServiceCategoriesForLocation,
    getResourcesByLocationAndCategory,
    getAddonsForCategory,
    isResourceBookable,
    getAvailabilityStatus,
    createResourceBooking,
    checkAvailability,
    refetch: () => {
      fetchResources();
      fetchAddons();
    }
  };
};
