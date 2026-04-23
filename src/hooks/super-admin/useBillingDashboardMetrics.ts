/**
 * useBillingDashboardMetrics — Zoho-grade billing intelligence
 * 
 * Aggregates: Net Revenue, Receivable Summary, ARPU, Churn, LTV,
 * Subscription Summary, Revenue Trend, Invoice Source Breakdown
 * 
 * All data from existing DB views — no new tables needed.
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface RevenueMetrics {
  totalRevenue: number;
  totalReceivables: number;
  currentReceivables: number;
  overdueReceivables: number;
  totalInvoices: number;
}

export interface SubscriptionLifecycle {
  activeSubscriptions: number;
  pendingPayment: number;
  cancelled: number;
  totalEver: number;
  churnRate: number; // cancelled / totalEver
}

export interface MonthlyRevenue {
  month: string;
  label: string;
  revenue: number;
  invoiceCount: number;
}

export interface InvoiceBySource {
  source: string;
  count: number;
  total: number;
}

export interface EntitlementBreakdown {
  service_type: string;
  active: number;
  expired: number;
  pending: number;
  total: number;
}

export function useBillingDashboardMetrics() {
  // 1. Revenue & Receivable summary from canonical invoices
  const revenueQuery = useQuery({
    queryKey: ['billing-dashboard-revenue'],
    queryFn: async (): Promise<RevenueMetrics> => {
      const { data, error } = await supabase
        .from('v_all_invoices_canonical' as any)
        .select('total, status, due_at');

      if (error) throw error;

      const rows = (data ?? []) as unknown as Array<{ total: number; status: string; due_at: string | null }>;
      const now = new Date();

      let totalRevenue = 0;
      let totalReceivables = 0;
      let currentReceivables = 0;
      let overdueReceivables = 0;

      for (const row of rows) {
        const amt = Number(row.total) || 0;
        if (['paid', 'completed'].includes(row.status?.toLowerCase())) {
          totalRevenue += amt;
        } else if (['pending', 'sent', 'draft', 'issued', 'unpaid'].includes(row.status?.toLowerCase())) {
          totalReceivables += amt;
          if (row.due_at && new Date(row.due_at) < now) {
            overdueReceivables += amt;
          } else {
            currentReceivables += amt;
          }
        }
      }

      return {
        totalRevenue,
        totalReceivables,
        currentReceivables,
        overdueReceivables,
        totalInvoices: rows.length,
      };
    },
    staleTime: 2 * 60 * 1000,
  });

  // 2. Monthly revenue trend (last 12 months)
  const trendQuery = useQuery({
    queryKey: ['billing-dashboard-trend'],
    queryFn: async (): Promise<MonthlyRevenue[]> => {
      const { data, error } = await supabase
        .from('v_all_invoices_canonical' as any)
        .select('total, status, created_at');

      if (error) throw error;

      const rows = (data ?? []) as unknown as Array<{ total: number; status: string; created_at: string }>;
      const monthMap = new Map<string, { revenue: number; count: number }>();

      // Generate last 12 months
      const now = new Date();
      for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        monthMap.set(key, { revenue: 0, count: 0 });
      }

      for (const row of rows) {
        if (!['paid', 'completed'].includes(row.status?.toLowerCase())) continue;
        const d = new Date(row.created_at);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const entry = monthMap.get(key);
        if (entry) {
          entry.revenue += Number(row.total) || 0;
          entry.count += 1;
        }
      }

      return Array.from(monthMap.entries()).map(([month, { revenue, count }]) => {
        const [y, m] = month.split('-');
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return {
          month,
          label: `${monthNames[parseInt(m) - 1]} ${y.slice(2)}`,
          revenue,
          invoiceCount: count,
        };
      });
    },
    staleTime: 2 * 60 * 1000,
  });

  // 3. Invoice breakdown by source
  const sourceQuery = useQuery({
    queryKey: ['billing-dashboard-sources'],
    queryFn: async (): Promise<InvoiceBySource[]> => {
      const { data, error } = await supabase
        .from('v_all_invoices_canonical' as any)
        .select('invoice_source, total');

      if (error) throw error;

      const rows = (data ?? []) as unknown as Array<{ invoice_source: string; total: number }>;
      const map = new Map<string, { count: number; total: number }>();

      for (const row of rows) {
        const src = row.invoice_source || 'unknown';
        const entry = map.get(src) || { count: 0, total: 0 };
        entry.count += 1;
        entry.total += Number(row.total) || 0;
        map.set(src, entry);
      }

      return Array.from(map.entries()).map(([source, { count, total }]) => ({
        source,
        count,
        total,
      }));
    },
    staleTime: 2 * 60 * 1000,
  });

  // 4. VO Subscription lifecycle (churn, activations)
  const lifecycleQuery = useQuery({
    queryKey: ['billing-dashboard-lifecycle'],
    queryFn: async (): Promise<SubscriptionLifecycle> => {
      const { data, error } = await supabase
        .from('vo_subscriptions')
        .select('status');

      if (error) throw error;

      const rows = (data ?? []) as Array<{ status: string }>;
      const active = rows.filter(r => r.status === 'active').length;
      const pending = rows.filter(r => r.status === 'pending_payment').length;
      const cancelled = rows.filter(r => ['cancelled', 'expired'].includes(r.status)).length;
      const total = rows.length;

      return {
        activeSubscriptions: active,
        pendingPayment: pending,
        cancelled,
        totalEver: total,
        churnRate: total > 0 ? (cancelled / total) * 100 : 0,
      };
    },
    staleTime: 2 * 60 * 1000,
  });

  // 5. Entitlement breakdown by service
  const entitlementQuery = useQuery({
    queryKey: ['billing-dashboard-entitlements'],
    queryFn: async (): Promise<EntitlementBreakdown[]> => {
      const { data, error } = await supabase
        .from('v_unified_service_entitlements' as any)
        .select('service_type, status');

      if (error) throw error;

      const rows = (data ?? []) as unknown as Array<{ service_type: string; status: string }>;
      const map = new Map<string, { active: number; expired: number; pending: number; total: number }>();

      for (const row of rows) {
        const st = row.service_type;
        if (st.startsWith('business_tool_')) continue; // Skip tool entitlements
        const entry = map.get(st) || { active: 0, expired: 0, pending: 0, total: 0 };
        entry.total += 1;
        if (row.status === 'active' || row.status === 'confirmed') entry.active += 1;
        else if (row.status === 'expired' || row.status === 'completed') entry.expired += 1;
        else entry.pending += 1;
        map.set(st, entry);
      }

      return Array.from(map.entries()).map(([service_type, stats]) => ({
        service_type,
        ...stats,
      }));
    },
    staleTime: 2 * 60 * 1000,
  });

  // Computed metrics
  const revenue = revenueQuery.data;
  const lifecycle = lifecycleQuery.data;
  const arpu = (revenue?.totalRevenue && lifecycle?.activeSubscriptions)
    ? revenue.totalRevenue / lifecycle.activeSubscriptions
    : 0;
  const ltv = arpu * 12; // Simple annualized LTV

  return {
    revenue: revenueQuery.data ?? null,
    trend: trendQuery.data ?? [],
    sources: sourceQuery.data ?? [],
    lifecycle: lifecycleQuery.data ?? null,
    entitlements: entitlementQuery.data ?? [],
    arpu,
    ltv,
    isLoading: revenueQuery.isLoading || trendQuery.isLoading || sourceQuery.isLoading || lifecycleQuery.isLoading || entitlementQuery.isLoading,
  };
}
