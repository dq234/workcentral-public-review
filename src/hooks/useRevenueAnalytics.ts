import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface KpiSummary {
  hub_id: string;
  service_category: string;
  total_gross_revenue: number;
  total_paid_revenue: number;
  total_unpaid_revenue: number;
  total_bookings: number;
  no_show_count: number;
  cancel_count: number;
  completed_count: number;
  confirmed_count: number;
  checked_in_count: number;
  no_show_rate: number;
  cancellation_rate: number;
  total_booked_minutes: number;
  paid_bookings: number;
  earliest_booking: string;
  latest_booking: string;
}

export interface RevenueDaily {
  hub_id: string;
  service_category: string;
  day: string;
  total_bookings: number;
  confirmed_bookings: number;
  cancelled_bookings: number;
  no_show_bookings: number;
  completed_bookings: number;
  checked_in_bookings: number;
  gross_amount: number;
  paid_amount: number;
  unpaid_amount: number;
  total_booked_minutes: number;
}

export interface UtilizationResource {
  resource_id: string;
  resource_name: string;
  service_category: string;
  hub_id: string;
  capacity_max: number | null;
  hourly_rate: number | null;
  daily_rate: number | null;
  monthly_rate: number | null;
  total_bookings: number;
  total_booked_minutes: number;
  total_revenue: number;
  paid_revenue: number;
  no_shows: number;
  cancellations: number;
}

export interface ForecastData {
  hub_id: string;
  service_category: string;
  forecast_window: string;
  upcoming_bookings: number;
  forecast_revenue: number;
  confirmed_revenue: number;
  pending_revenue: number;
  forecast_minutes: number;
}

export interface DataHealth {
  paid_without_invoice: number;
  invoice_without_paid: number;
  completed_without_paid: number;
  orphan_payments: number;
  active_resources: number;
  latest_booking_date: string | null;
  latest_payment_at: string | null;
  checked_at: string;
}

interface Filters {
  hub?: string;
  service?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const useKpiSummary = (filters?: Filters) => {
  return useQuery({
    queryKey: ['analytics-kpi-summary', filters],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_kpi_summary_v' as any)
        .select('*');
      if (error) throw error;
      let rows = (data || []) as unknown as KpiSummary[];
      if (filters?.hub) rows = rows.filter(r => r.hub_id === filters.hub);
      if (filters?.service) rows = rows.filter(r => r.service_category === filters.service);
      return rows;
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useRevenueDaily = (filters?: Filters) => {
  return useQuery({
    queryKey: ['analytics-revenue-daily', filters],
    queryFn: async () => {
      let query = supabase.from('analytics_revenue_daily_v' as any).select('*');
      if (filters?.hub) query = query.eq('hub_id', filters.hub);
      if (filters?.service) query = query.eq('service_category', filters.service);
      if (filters?.dateFrom) query = query.gte('day', filters.dateFrom);
      if (filters?.dateTo) query = query.lte('day', filters.dateTo);
      query = query.order('day', { ascending: true });
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as RevenueDaily[];
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useUtilizationResources = (filters?: Filters) => {
  return useQuery({
    queryKey: ['analytics-utilization', filters],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_utilization_resource_v' as any)
        .select('*');
      if (error) throw error;
      let rows = (data || []) as unknown as UtilizationResource[];
      if (filters?.hub) rows = rows.filter(r => r.hub_id === filters.hub);
      if (filters?.service) rows = rows.filter(r => r.service_category === filters.service);
      return rows;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useForecast = (filters?: Filters) => {
  return useQuery({
    queryKey: ['analytics-forecast', filters],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_forecast_v' as any)
        .select('*');
      if (error) throw error;
      let rows = (data || []) as unknown as ForecastData[];
      if (filters?.hub) rows = rows.filter(r => r.hub_id === filters.hub);
      if (filters?.service) rows = rows.filter(r => r.service_category === filters.service);
      return rows;
    },
    staleTime: 2 * 60 * 1000,
  });
};

export const useDataHealth = () => {
  return useQuery({
    queryKey: ['analytics-data-health'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('analytics_rollup_health_v' as any)
        .select('*')
        .single();
      if (error) throw error;
      return data as unknown as DataHealth;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useBookingsDrilldown = (filters?: Filters) => {
  return useQuery({
    queryKey: ['analytics-bookings-drilldown', filters],
    queryFn: async () => {
      let query = supabase.from('analytics_bookings_fact_v' as any).select('*');
      if (filters?.hub) query = query.eq('hub_id', filters.hub);
      if (filters?.service) query = query.eq('service_category', filters.service);
      if (filters?.dateFrom) query = query.gte('start_date', filters.dateFrom);
      if (filters?.dateTo) query = query.lte('start_date', filters.dateTo);
      query = query.order('start_date', { ascending: false }).limit(200);
      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as any[];
    },
    staleTime: 2 * 60 * 1000,
    enabled: false, // only fetch on demand
  });
};
