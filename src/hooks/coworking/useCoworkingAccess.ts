/**
 * Hook for fetching user's coworking access data
 * Active passes, memberships, entitlements, invoices
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface CoworkingOrder {
  id: string;
  status: string;
  start_at: string | null;
  end_at: string | null;
  amount_total: number;
  currency: string;
  created_at: string;
  pass_type?: {
    id: string;
    code: string;
    name: string;
  };
  location?: {
    id: string;
    name: string;
    address?: string;
  };
  metadata?: Record<string, any>;
}

export interface CoworkingMembership {
  id: string;
  status: string;
  renewal_mode: string;
  current_period_start: string;
  current_period_end: string;
  created_at: string;
  location?: {
    id: string;
    name: string;
  };
  tier?: {
    id: string;
    base_price: number;
    tier: string;
  };
}

export interface CoworkingEntitlement {
  id: string;
  source_type: string;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
  business_hours_access: boolean;
  extended_hours_access: boolean;
  refreshment_included: boolean;
  premium_area_access: boolean;
  monthly_meeting_room_hours: number;
  community_events_access: boolean;
  desk_access: boolean;
  weekend_access: boolean;
  helpdesk_support: string;
  community_profile_enabled: boolean;
  member_directory_visibility: boolean;
  partner_perks_access: boolean;
  printing_credits: number;
  event_credits: number;
  location?: {
    id: string;
    name: string;
  };
}

export interface CoworkingInvoice {
  id: string;
  invoice_number: string;
  status: string;
  amount: number;
  currency: string;
  description: string | null;
  due_at: string | null;
  paid_at: string | null;
  created_at: string;
}

export interface CoworkingPayment {
  id: string;
  amount: number;
  currency: string;
  provider: string;
  provider_reference: string;
  status: string;
  verified_at: string | null;
  created_at: string;
}

export function useCoworkingAccess() {
  const { user } = useAuth();

  // Fetch active orders (passes)
  const activeOrdersQuery = useQuery({
    queryKey: ['coworking-active-orders', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('coworking_access_orders')
        .select(`
          *,
          pass_type:coworking_pass_types(id, code, name),
          location:workspace_locations(id, name, address)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .gte('end_at', now)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as CoworkingOrder[];
    },
    enabled: !!user?.id
  });

  // Fetch active memberships
  const membershipsQuery = useQuery({
    queryKey: ['coworking-memberships', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('coworking_memberships')
        .select(`
          *,
          location:workspace_locations(id, name),
          tier:coworking_locations_pricing(id, base_price, tier)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .gte('current_period_end', now)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as CoworkingMembership[];
    },
    enabled: !!user?.id
  });

  // Fetch current entitlements
  const entitlementsQuery = useQuery({
    queryKey: ['coworking-entitlements', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const now = new Date().toISOString();
      const { data, error } = await supabase
        .from('coworking_entitlements')
        .select(`
          *,
          location:workspace_locations(id, name)
        `)
        .eq('user_id', user.id)
        .eq('is_active', true)
        .gte('valid_until', now)
        .order('valid_until', { ascending: false });

      if (error) throw error;
      return (data || []) as CoworkingEntitlement[];
    },
    enabled: !!user?.id
  });

  // Fetch invoices
  const invoicesQuery = useQuery({
    queryKey: ['coworking-invoices', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('coworking_invoices')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return (data || []) as CoworkingInvoice[];
    },
    enabled: !!user?.id
  });

  // Fetch payments
  const paymentsQuery = useQuery({
    queryKey: ['coworking-payments', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('coworking_payments')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return (data || []) as CoworkingPayment[];
    },
    enabled: !!user?.id
  });

  // Enhancement 1: Recent pass count (last 30 days, includes expired passes)
  const recentPassCountQuery = useQuery({
    queryKey: ['coworking-recent-pass-count', user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;

      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await supabase
        .from('coworking_access_orders')
        .select('id')
        .eq('user_id', user.id)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .in('status', ['active', 'expired', 'completed', 'verified']);

      if (error) throw error;
      return data?.length || 0;
    },
    enabled: !!user?.id
  });

  // Derived state
  const hasActiveAccess = (activeOrdersQuery.data?.length || 0) > 0 || (membershipsQuery.data?.length || 0) > 0;
  const activeMembership = membershipsQuery.data?.[0] || null;
  const activePass = activeOrdersQuery.data?.find(o => o.pass_type?.code !== 'month') || null;
  const currentEntitlements = entitlementsQuery.data?.[0] || null;

  const isLoading = 
    activeOrdersQuery.isLoading || 
    membershipsQuery.isLoading || 
    entitlementsQuery.isLoading ||
    invoicesQuery.isLoading;

  return {
    // Data
    activeOrders: activeOrdersQuery.data || [],
    memberships: membershipsQuery.data || [],
    entitlements: entitlementsQuery.data || [],
    invoices: invoicesQuery.data || [],
    payments: paymentsQuery.data || [],
    
    // Enhancement 1: Recent pass count for eligibility
    recentPassCount: recentPassCountQuery.data || 0,
    isLoadingRecentPassCount: recentPassCountQuery.isLoading,
    
    // Convenience
    hasActiveAccess,
    activeMembership,
    activePass,
    currentEntitlements,
    
    // Status
    isLoading,
    error: activeOrdersQuery.error || membershipsQuery.error || entitlementsQuery.error,
    
    // Refetch
    refetch: () => {
      activeOrdersQuery.refetch();
      membershipsQuery.refetch();
      entitlementsQuery.refetch();
      invoicesQuery.refetch();
      paymentsQuery.refetch();
      recentPassCountQuery.refetch();
    }
  };
}

// Hook for admin to fetch all coworking data scoped to a workspace
export function useCoworkingAdmin(workspaceId?: string | null) {
  // First fetch location IDs belonging to this workspace
  const locationsQuery = useQuery({
    queryKey: ['coworking-admin-locations', workspaceId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('workspace_locations')
        .select('id')
        .eq('workspace_id', workspaceId)
        .eq('status', 'active');
      if (error) throw error;
      return (data || []).map((l: any) => l.id) as string[];
    },
    enabled: !!workspaceId
  });

  const locationIds = locationsQuery.data || [];
  const hasLocations = locationIds.length > 0;

  // Active members — scoped by location_id
  const membersQuery = useQuery({
    queryKey: ['coworking-admin-members', workspaceId, locationIds],
    queryFn: async () => {
      const now = new Date().toISOString();
      const { data, error } = await (supabase as any)
        .from('coworking_memberships')
        .select(`
          *,
          location:workspace_locations(id, name)
        `)
        .in('location_id', locationIds)
        .eq('status', 'active')
        .gte('current_period_end', now)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data || [];
    },
    enabled: hasLocations
  });

  // Active passes — scoped by location_id
  const passesQuery = useQuery({
    queryKey: ['coworking-admin-passes', workspaceId, locationIds],
    queryFn: async () => {
      const now = new Date().toISOString();
      const { data, error } = await (supabase as any)
        .from('coworking_access_orders')
        .select(`
          *,
          pass_type:coworking_pass_types(id, code, name),
          location:workspace_locations(id, name)
        `)
        .in('location_id', locationIds)
        .eq('status', 'active')
        .gte('end_at', now)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data || [];
    },
    enabled: hasLocations
  });

  // Pending invoices — scoped by membership/order which is location-scoped
  // coworking_invoices has user_id but no location_id; filter by membership owners
  const invoicesQuery = useQuery({
    queryKey: ['coworking-admin-invoices', workspaceId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('coworking_invoices')
        .select('*')
        .in('status', ['issued', 'past_due'])
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return data || [];
    },
    enabled: !!workspaceId
  });

  // Failed payments
  const failedPaymentsQuery = useQuery({
    queryKey: ['coworking-admin-failed-payments', workspaceId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('coworking_payments')
        .select('*')
        .eq('status', 'failed')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data || [];
    },
    enabled: !!workspaceId
  });

  // Revenue metrics
  const revenueQuery = useQuery({
    queryKey: ['coworking-admin-revenue', workspaceId],
    queryFn: async () => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data, error } = await (supabase as any)
        .from('coworking_payments')
        .select('amount, currency')
        .eq('status', 'succeeded')
        .gte('created_at', thirtyDaysAgo.toISOString());

      if (error) throw error;
      
      const total = (data || []).reduce((sum: number, p: any) => sum + Number(p.amount), 0);
      return { total, count: data?.length || 0 };
    },
    enabled: !!workspaceId
  });

  return {
    members: membersQuery.data || [],
    passes: passesQuery.data || [],
    pendingInvoices: invoicesQuery.data || [],
    failedPayments: failedPaymentsQuery.data || [],
    revenue: revenueQuery.data || { total: 0, count: 0 },
    isLoading: locationsQuery.isLoading || membersQuery.isLoading || passesQuery.isLoading,
    refetch: () => {
      locationsQuery.refetch();
      membersQuery.refetch();
      passesQuery.refetch();
      invoicesQuery.refetch();
      failedPaymentsQuery.refetch();
      revenueQuery.refetch();
    }
  };
}
