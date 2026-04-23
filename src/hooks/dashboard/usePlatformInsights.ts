import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

// Type definitions matching the real database schema
interface PlatformInsight {
  id: string;
  title: string;
  description: string;
  insight_type: string;
  priority: string;
  confidence_score: number | null;
  metadata: any;
  is_active: boolean;
  created_at: string;
  expires_at?: string;
  generated_by?: string;
}

interface ServiceConfiguration {
  id: string;
  service_key: string;
  name: string;
  category: string;
  description: string | null;
  is_enabled: boolean;
  health_status: string;
  config: any;
  created_at: string;
  updated_at: string;
  updated_by: string | null;
}

/**
 * Fetches real platform insights from the database
 * Returns empty array if no insights exist - UI handles empty state
 */
export const usePlatformInsights = () => {
  return useQuery({
    queryKey: ['business-insights'],
    queryFn: async (): Promise<PlatformInsight[]> => {
      const { data, error } = await supabase
        .from('platform_insights')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) {
        console.error('Error fetching platform insights:', error);
        // Return empty array on error - don't fabricate data
        return [];
      }

      // Return real data only - no fallback mock data
      return data ?? [];
    },
    refetchInterval: 60000,
  });
};

/**
 * Fetches real service configurations from the database
 * No mock data - returns actual DB rows
 */
export const useServiceConfigurations = () => {
  return useQuery({
    queryKey: ['service-configurations'],
    queryFn: async (): Promise<ServiceConfiguration[]> => {
      const { data, error } = await supabase
        .from('service_configurations')
        .select('*')
        .order('category', { ascending: true })
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching service configurations:', error);
        return [];
      }

      return data ?? [];
    },
    refetchInterval: 30000,
  });
};

/**
 * Mutation to toggle service enabled state
 * Persists to database and invalidates cache
 */
export const useToggleService = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ serviceId, currentEnabled }: { serviceId: string; currentEnabled: boolean }) => {
      const { data: userData } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('service_configurations')
        .update({
          is_enabled: !currentEnabled,
          updated_by: userData.user?.id ?? null,
        })
        .eq('id', serviceId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['service-configurations'] });
      toast.success(`Service ${data.is_enabled ? 'enabled' : 'disabled'} successfully`);
    },
    onError: (error: any) => {
      console.error('Error toggling service:', error);
      toast.error('Failed to update service status');
    },
  });
};

/**
 * Returns empty analytics - no mock data
 * Real analytics should come from analytics_events table when implemented
 */
export const useServiceAnalytics = () => {
  return useQuery({
    queryKey: ['service-analytics'],
    queryFn: async () => {
      // Analytics are "coming soon" - return empty array instead of fake data
      // Real implementation would aggregate from analytics_events by service_key
      return [];
    },
    refetchInterval: 60000,
  });
};
