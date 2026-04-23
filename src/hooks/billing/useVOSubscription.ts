import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

export interface VOSubscription {
  id: string;
  status: string;
  plan: {
    id: string;
    name: string;
    tier: string;
    features: string[];
  };
  location: {
    id: string;
    name: string;
    address_line1: string;
    city: string;
    country: string;
  };
  billingCycle: {
    name: string;
    months: number;
  };
  autoRenew: boolean;
  paymentMethod: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  activatedAt: string | null;
  createdAt: string;
  cancel_at_period_end?: boolean;
}

export interface VOEntitlement {
  id: string;
  key: string;
  type: 'boolean' | 'number' | 'string';
  value: boolean | number | string;
  limit?: number;
  used?: number;
  resetPeriod?: string;
  source: 'plan' | 'addon';
}

export interface VOInvoice {
  id: string;
  invoiceNumber: string;
  status: string;
  total: number;
  currency: string;
  dueDate: string;
  paidAt: string | null;
  createdAt: string;
}

export interface VODocument {
  id: string;
  type: string;
  name: string;
  storagePath: string;
  createdAt: string;
}

export interface UseVOSubscriptionResult {
  subscription: VOSubscription | null;
  entitlements: VOEntitlement[];
  invoices: VOInvoice[];
  documents: VODocument[];
  loading: boolean;
  isLoading: boolean; // Alias for loading
  error: Error | null;
  refresh: () => Promise<void>;
}

export const useVOSubscription = (): UseVOSubscriptionResult => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<VOSubscription | null>(null);
  const [entitlements, setEntitlements] = useState<VOEntitlement[]>([]);
  const [invoices, setInvoices] = useState<VOInvoice[]>([]);
  const [documents, setDocuments] = useState<VODocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Find customer by user_id first, then fallback to email
      let customer: { id: string } | null = null;
      
      const { data: customerById, error: customerError } = await supabase
        .from('vo_customers')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (customerError) throw customerError;
      customer = customerById;

      // Email fallback for unlinked records
      if (!customer && user.email) {
        const { data: customerByEmail } = await supabase
          .from('vo_customers')
          .select('id')
          .eq('email', user.email)
          .maybeSingle();
        customer = customerByEmail;
      }

      if (!customer) {
        setSubscription(null);
        setEntitlements([]);
        setInvoices([]);
        setDocuments([]);
        setLoading(false);
        return;
      }

      // Fetch active subscription with related data
      const { data: subData, error: subError } = await supabase
        .from('vo_subscriptions')
        .select(`
          *,
          plan:vo_plans(*),
          location:vo_locations(*),
          billing_cycle:vo_billing_cycles(*)
        `)
        .eq('customer_id', customer.id)
        .in('status', ['active', 'past_due', 'pending_payment'])
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (subError) throw subError;

      if (subData) {
        setSubscription({
          id: subData.id,
          status: subData.status,
          plan: {
            id: subData.plan?.id,
            name: subData.plan?.name,
            tier: (subData.plan as any)?.tier || 'standard',
            features: Array.isArray(subData.plan?.features) ? subData.plan.features as string[] : []
          },
          location: {
            id: subData.location?.id,
            name: subData.location?.name,
            address_line1: subData.location?.address_line_1,
            city: subData.location?.city,
            country: subData.location?.country
          },
          billingCycle: {
            name: subData.billing_cycle?.name,
            months: subData.billing_cycle?.months
          },
          autoRenew: subData.auto_renew,
          paymentMethod: subData.payment_method,
          currentPeriodStart: subData.current_period_start,
          currentPeriodEnd: subData.current_period_end,
          cancel_at_period_end: (subData as any).cancel_at_period_end ?? false,
          activatedAt: subData.activated_at,
          createdAt: subData.created_at
        });

        // Fetch entitlements for this subscription
        const { data: entData } = await supabase
          .from('vo_entitlements')
          .select('*')
          .eq('subscription_id', subData.id)
          .eq('is_active', true);

        if (entData) {
          setEntitlements(entData.map(e => ({
            id: e.id,
            key: e.entitlement_key,
            type: e.value_type as 'boolean' | 'number' | 'string',
            value: e.value_boolean ?? e.value_number ?? e.value_string ?? false,
            limit: e.limit_value,
            used: e.used_value,
            resetPeriod: e.reset_period,
            source: e.source_type as 'plan' | 'addon'
          })));
        }

        // Fetch invoices
        const { data: invData } = await supabase
          .from('vo_invoices')
          .select('*')
          .eq('customer_id', customer.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (invData) {
          setInvoices(invData.map(i => ({
            id: i.id,
            invoiceNumber: i.invoice_number,
            status: i.status,
            total: i.total,
            currency: i.currency,
            dueDate: i.due_date,
            paidAt: i.paid_at,
            createdAt: i.created_at
          })));
        }

        // Fetch documents
        const { data: docData } = await supabase
          .from('vo_documents')
          .select('*')
          .eq('subscription_id', subData.id)
          .order('created_at', { ascending: false });

        if (docData) {
          setDocuments(docData.map(d => ({
            id: d.id,
            type: d.document_type,
            name: d.file_name,
            storagePath: d.storage_path,
            createdAt: d.created_at
          })));
        }
      } else {
        setSubscription(null);
        setEntitlements([]);
        
        // Still fetch invoices even without active subscription
        const { data: invData } = await supabase
          .from('vo_invoices')
          .select('*')
          .eq('customer_id', customer.id)
          .order('created_at', { ascending: false })
          .limit(10);

        if (invData) {
          setInvoices(invData.map(i => ({
            id: i.id,
            invoiceNumber: i.invoice_number,
            status: i.status,
            total: i.total,
            currency: i.currency,
            dueDate: i.due_date,
            paidAt: i.paid_at,
            createdAt: i.created_at
          })));
        }
      }

    } catch (err) {
      console.error('Error fetching VO subscription:', err);
      setError(err instanceof Error ? err : new Error('Failed to load subscription'));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time updates
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('vo-subscription-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'vo_subscriptions'
        },
        () => {
          fetchData();
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'vo_invoices'
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, fetchData]);

  return {
    subscription,
    entitlements,
    invoices,
    documents,
    loading,
    isLoading: loading, // Alias
    error,
    refresh: fetchData
  };
};
