import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface BookingsMetrics {
  total_bookings: number;
  confirmed_bookings: number;
  completed_bookings: number;
  cancelled_bookings: number;
  total_revenue: number;
  bookings_last_30d: number;
}

interface InvoiceMetrics {
  total_invoices: number;
  total_amount: number;
  paid_invoices: number;
  overdue_invoices: number;
  pending_invoices: number;
  invoices_last_30d: number;
}

interface KioskMetrics {
  total_events: number;
  sessions_started: number;
  checkins_completed: number;
  abandoned: number;
  errors: number;
  completion_rate: number;
}

interface AnalyticsData {
  sales: {
    total_deals: number;
    total_value: number;
    won_deals: number;
    active_pipeline: number;
    win_rate: number;
  };
  hr: {
    total_employees: number;
    active_employees: number;
    pending_applications: number;
    completion_rate: number;
  };
  finance: {
    total_revenue: number;
    total_expenses: number;
    net_profit: number;
    budget_utilization: number;
  };
  legal: {
    active_contracts: number;
    pending_compliance: number;
    completion_rate: number;
  };
  marketing: {
    total_campaigns: number;
    active_campaigns: number;
    total_leads: number;
    conversion_rate: number;
  };
  bookings: BookingsMetrics;
  invoices: InvoiceMetrics;
  kiosk: KioskMetrics;
}

export const useInternalAnalytics = () => {
  return useQuery({
    queryKey: ['internal_analytics'],
    queryFn: async (): Promise<AnalyticsData> => {
      const { data: profile } = await supabase
        .from('profiles')
        .select('active_workspace')
        .maybeSingle();

      const emptyBookings: BookingsMetrics = { total_bookings: 0, confirmed_bookings: 0, completed_bookings: 0, cancelled_bookings: 0, total_revenue: 0, bookings_last_30d: 0 };
      const emptyInvoices: InvoiceMetrics = { total_invoices: 0, total_amount: 0, paid_invoices: 0, overdue_invoices: 0, pending_invoices: 0, invoices_last_30d: 0 };
      const emptyKiosk: KioskMetrics = { total_events: 0, sessions_started: 0, checkins_completed: 0, abandoned: 0, errors: 0, completion_rate: 0 };

      if (!profile?.active_workspace) {
        return {
          sales: { total_deals: 0, total_value: 0, won_deals: 0, active_pipeline: 0, win_rate: 0 },
          hr: { total_employees: 0, active_employees: 0, pending_applications: 0, completion_rate: 0 },
          finance: { total_revenue: 0, total_expenses: 0, net_profit: 0, budget_utilization: 0 },
          legal: { active_contracts: 0, pending_compliance: 0, completion_rate: 0 },
          marketing: { total_campaigns: 0, active_campaigns: 0, total_leads: 0, conversion_rate: 0 },
          bookings: emptyBookings,
          invoices: emptyInvoices,
          kiosk: emptyKiosk,
        };
      }

      const wsId = profile.active_workspace;

      // Fetch all data sources in parallel
      const [salesResult, hrResult, financeResult, bookingsResult, invoicesResult, kioskResult] = await Promise.allSettled([
        supabase.rpc('get_sales_metrics_safe', { p_workspace_id: wsId }),
        supabase.rpc('calculate_hr_metrics', { p_workspace_id: wsId }),
        supabase.rpc('get_finance_metrics_safe', { p_workspace_id: wsId }),
        // Resource bookings — direct query
        supabase.from('resource_bookings').select('status, total_amount, start_date', { count: 'exact' }),
        // Finance invoices — direct query
        supabase.from('finance_invoices').select('status, total_amount, created_at', { count: 'exact' }),
        // Kiosk events — direct query
        supabase.from('kiosk_events').select('event_type', { count: 'exact' }),
      ]);

      // Safely extract data with proper error handling
      const salesData = salesResult.status === 'fulfilled' && salesResult.value.data 
        ? salesResult.value.data as any 
        : { total_deals: 0, total_value: 0, won_deals: 0, active_pipeline: 0, win_rate: 0 };

      const hrData = hrResult.status === 'fulfilled' && hrResult.value.data
        ? hrResult.value.data as any
        : { total_employees: 0, active_employees: 0, pending_applications: 0, completion_rate: 0 };

      const financeData = financeResult.status === 'fulfilled' && financeResult.value.data
        ? financeResult.value.data as any
        : { total_revenue: 0, total_expenses: 0, net_profit: 0, budget_utilization: 0 };

      // Bookings metrics from raw rows
      let bookings = emptyBookings;
      if (bookingsResult.status === 'fulfilled' && bookingsResult.value.data) {
        const rows = bookingsResult.value.data as any[];
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        bookings = {
          total_bookings: rows.length,
          confirmed_bookings: rows.filter(r => r.status === 'confirmed').length,
          completed_bookings: rows.filter(r => r.status === 'completed').length,
          cancelled_bookings: rows.filter(r => r.status === 'cancelled').length,
          total_revenue: rows.reduce((sum, r) => sum + (Number(r.total_amount) || 0), 0),
          bookings_last_30d: rows.filter(r => new Date(r.start_date) >= thirtyDaysAgo).length,
        };
      }

      // Invoice metrics from raw rows
      let invoices = emptyInvoices;
      if (invoicesResult.status === 'fulfilled' && invoicesResult.value.data) {
        const rows = invoicesResult.value.data as any[];
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        invoices = {
          total_invoices: rows.length,
          total_amount: rows.reduce((sum, r) => sum + (Number(r.total_amount) || 0), 0),
          paid_invoices: rows.filter(r => r.status === 'paid').length,
          overdue_invoices: rows.filter(r => r.status === 'overdue').length,
          pending_invoices: rows.filter(r => r.status === 'pending' || r.status === 'draft').length,
          invoices_last_30d: rows.filter(r => new Date(r.created_at) >= thirtyDaysAgo).length,
        };
      }

      // Kiosk metrics from raw rows
      let kiosk = emptyKiosk;
      if (kioskResult.status === 'fulfilled' && kioskResult.value.data) {
        const rows = kioskResult.value.data as any[];
        const sessionsStarted = rows.filter(r => r.event_type === 'kiosk_session_start' || r.event_type === 'member_session_start').length;
        const completed = rows.filter(r => r.event_type === 'kiosk_checkin_complete').length;
        kiosk = {
          total_events: rows.length,
          sessions_started: sessionsStarted,
          checkins_completed: completed,
          abandoned: rows.filter(r => r.event_type === 'kiosk_abandoned').length,
          errors: rows.filter(r => r.event_type?.includes('error')).length,
          completion_rate: sessionsStarted > 0 ? Math.round((completed / sessionsStarted) * 100) : 0,
        };
      }

      return {
        sales: salesData,
        hr: hrData,
        finance: financeData,
        legal: { active_contracts: 0, pending_compliance: 0, completion_rate: 0 },
        marketing: { total_campaigns: 0, active_campaigns: 0, total_leads: 0, conversion_rate: 0 },
        bookings,
        invoices,
        kiosk,
      };
    },
    refetchInterval: 5 * 60 * 1000,
    retry: 3,
  });
};
