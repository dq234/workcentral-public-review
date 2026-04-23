import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';
import {
  CreditCard, Receipt, FileText, ArrowRight, Building2,
  CheckCircle, Clock, AlertCircle, ArrowUpRight, Download,
  DoorOpen, Laptop, Calendar, Search, ChevronRight, RotateCcw
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { useVOSubscription } from '@/hooks/billing/useVOSubscription';
import { useUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { getServiceTypeLabel } from '@/types/serviceEntitlements';
import InvoiceDetailDrawer, { CanonicalInvoiceRecord } from '@/components/billing/InvoiceDetailDrawer';
import PaymentDetailDrawer, { PaymentRecord } from '@/components/billing/PaymentDetailDrawer';

/** Unified payment record for display */
interface UnifiedPayment {
  id: string;
  reference: string;
  amount: number;
  currency: string;
  status: string;
  payment_context: string;
  created_at: string;
  customer_email: string | null;
  customer_name: string | null;
  refund_status: string | null;
  refund_reference: string | null;
}

/** Fetch payment transactions + VO payments for the logged-in user */
function useMyPayments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-payments-unified', user?.id, user?.email],
    queryFn: async (): Promise<UnifiedPayment[]> => {
      if (!user?.email && !user?.id) return [];

      // 1. Gateway payment_transactions (booking payments, etc.)
      const ptPromise = user?.email
        ? supabase
            .from('payment_transactions')
            .select('id, reference, amount, currency, status, payment_context, created_at, customer_email, customer_name, metadata, refund_status, refund_reference')
            .eq('customer_email', user.email)
            .order('created_at', { ascending: false })
            .limit(50)
        : Promise.resolve({ data: [] as any[], error: null });

      // 2. VO payments (via vo_customers lookup)
      let voPayments: UnifiedPayment[] = [];
      if (user?.id || user?.email) {
        // Find VO customer IDs for this user
        let voQuery = supabase.from('vo_customers').select('id, email').limit(5);
        if (user?.id && user?.email) {
          voQuery = voQuery.or(`user_id.eq.${user.id},email.eq.${user.email}`);
        } else if (user?.id) {
          voQuery = voQuery.eq('user_id', user.id);
        } else if (user?.email) {
          voQuery = voQuery.eq('email', user.email);
        }
        const { data: voCustomers } = await voQuery;

        if (voCustomers && voCustomers.length > 0) {
          const customerIds = voCustomers.map(c => c.id);
          const { data: voPays } = await supabase
            .from('vo_payments')
            .select('id, amount, currency, status, provider_reference, customer_id, created_at')
            .in('customer_id', customerIds)
            .order('created_at', { ascending: false })
            .limit(50);

          if (voPays) {
            const emailMap = Object.fromEntries(voCustomers.map(c => [c.id, c.email]));
            voPayments = voPays.map((vp: any) => ({
              id: vp.id,
              reference: vp.provider_reference || vp.id.slice(0, 8),
              amount: Number(vp.amount),
              currency: vp.currency || 'NGN',
              status: vp.status === 'successful' ? 'completed' : vp.status,
              payment_context: 'virtual_office',
              created_at: vp.created_at,
              customer_email: emailMap[vp.customer_id] || user?.email || null,
              customer_name: null,
              refund_status: null,
              refund_reference: null,
            }));
          }
        }
      }

      const { data: ptData, error: ptError } = await ptPromise;
      if (ptError) throw ptError;

      // Merge and sort by date descending
      const gatewayPayments: UnifiedPayment[] = (ptData || []).map((p: any) => ({
        id: p.id,
        reference: p.reference,
        amount: Number(p.amount),
        currency: p.currency,
        status: p.status,
        payment_context: p.payment_context || 'booking',
        created_at: p.created_at,
        customer_email: p.customer_email,
        customer_name: p.customer_name,
        refund_status: p.refund_status || null,
        refund_reference: p.refund_reference || null,
      }));

      const merged = [...gatewayPayments, ...voPayments];
      merged.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      return merged.slice(0, 100);
    },
    enabled: !!user?.email || !!user?.id,
    staleTime: 30_000,
  });
}

/** Fetch ALL invoices from canonical view for this user */
function useAllInvoices() {
  const { user } = useAuth();

  // Find all VO customer IDs for this account (user_id + email fallback)
  const { data: voCustomers = [] } = useQuery({
    queryKey: ['vo-customer-ids', user?.id, user?.email],
    queryFn: async () => {
      if (!user?.id && !user?.email) return [];

      let query = supabase
        .from('vo_customers')
        .select('id')
        .order('created_at', { ascending: false })
        .limit(5);

      if (user?.id && user?.email) {
        query = query.or(`user_id.eq.${user.id},email.eq.${user.email}`);
      } else if (user?.id) {
        query = query.eq('user_id', user.id);
      } else if (user?.email) {
        query = query.eq('email', user.email);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.id || !!user?.email,
    staleTime: 5 * 60 * 1000,
  });

  return useQuery({
    queryKey: ['all-invoices-canonical', user?.id, user?.email, voCustomers.map(c => c.id).join(',')],
    queryFn: async () => {
      const payerIds = Array.from(new Set([
        user?.id,
        ...voCustomers.map(c => c.id),
      ].filter(Boolean) as string[]));

      if (payerIds.length === 0) return [];

      const { data, error } = await supabase
        .from('v_all_invoices_canonical' as any)
        .select('*')
        .in('payer_id', payerIds)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      const canonical = (data ?? []) as unknown as Array<{
        id: string;
        invoice_number: string;
        invoice_source: string;
        source_reference_id: string | null;
        payer_id: string;
        payer_type: string;
        total: number;
        tax: number;
        subtotal: number;
        currency: string;
        status: string;
        issued_at: string | null;
        due_at: string | null;
        paid_at: string | null;
        pdf_url: string | null;
        notes: string | null;
        created_at: string;
        updated_at: string;
      }>;

      if (canonical.length > 0 || voCustomers.length === 0) {
        return canonical;
      }

      // Fallback: load VO invoices directly if canonical view returns empty
      const { data: voInvoices, error: voError } = await supabase
        .from('vo_invoices')
        .select('id, invoice_number, customer_id, total, vat_amount, subtotal, currency, status, issued_at, due_date, paid_at, notes, created_at, updated_at, subscription_id')
        .in('customer_id', voCustomers.map(c => c.id))
        .order('created_at', { ascending: false })
        .limit(100);

      if (voError) throw voError;

      return (voInvoices ?? []).map((invoice: any) => ({
        id: invoice.id,
        invoice_number: invoice.invoice_number,
        invoice_source: 'virtual_office',
        source_reference_id: invoice.subscription_id ?? null,
        payer_id: invoice.customer_id,
        payer_type: 'vo_customer',
        total: Number(invoice.total) || 0,
        tax: Number(invoice.vat_amount) || 0,
        subtotal: Number(invoice.subtotal) || Number(invoice.total) || 0,
        currency: invoice.currency || 'NGN',
        status: invoice.status || 'pending',
        issued_at: invoice.issued_at || null,
        due_at: invoice.due_date || null,
        paid_at: invoice.paid_at || null,
        pdf_url: null,
        notes: invoice.notes || null,
        created_at: invoice.created_at,
        updated_at: invoice.updated_at,
      }));
    },
    enabled: !!user?.id || !!user?.email,
    staleTime: 30_000,
  });
}

/** Fetch credit notes for the logged-in user */
function useMyCreditNotes() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['my-credit-notes', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const { data, error } = await supabase
        .from('credit_notes')
        .select('id, credit_note_number, amount, currency, reason, status, issued_at, applied_at')
        .eq('customer_email', user.email)
        .order('issued_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.email,
    staleTime: 60_000,
  });
}

const formatCurrency = (amount: number, currency: string = 'NGN') => {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(amount);
};

const getStatusIcon = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'paid':
    case 'completed':
      return <CheckCircle className="h-4 w-4 text-green-600" />;
    case 'pending':
    case 'open':
      return <Clock className="h-4 w-4 text-yellow-600" />;
    case 'overdue':
    case 'failed':
      return <AlertCircle className="h-4 w-4 text-destructive" />;
    default:
      return <Receipt className="h-4 w-4 text-muted-foreground" />;
  }
};

const getStatusBadgeClass = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'paid':
    case 'completed':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'pending':
    case 'open':
      return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    case 'overdue':
    case 'failed':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    default:
      return 'bg-muted text-muted-foreground';
  }
};

const SOURCE_LABELS: Record<string, string> = {
  virtual_office: 'Virtual Office',
  booking: 'Room Booking',
  subscription: 'Subscription',
};

/** Map service type to its management route */
const SERVICE_ROUTES: Record<string, string> = {
  virtual_office: '/app/virtual-office',
  private_office: '/app/my-office',
  private_office_canonical: '/app/my-office',
  coworking: '/app/coworking',
  resource_booking: '/app/bookings',
};

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  virtual_office: <Building2 className="h-4 w-4" />,
  private_office: <DoorOpen className="h-4 w-4" />,
  private_office_canonical: <DoorOpen className="h-4 w-4" />,
  coworking: <Laptop className="h-4 w-4" />,
  resource_booking: <Calendar className="h-4 w-4" />,
};

const UnifiedBillingPage: React.FC = () => {
  const [selectedInvoice, setSelectedInvoice] = useState<CanonicalInvoiceRecord | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(null);
  const [paymentDrawerOpen, setPaymentDrawerOpen] = useState(false);
  const [invoiceFilter, setInvoiceFilter] = useState<'all' | 'paid' | 'pending' | 'overdue'>('all');
  const [invoiceSearch, setInvoiceSearch] = useState('');

  const { subscription: voSub, isLoading: voLoading } = useVOSubscription();
  const { entitlements, isLoading: entLoading } = useUserServiceEntitlements();
  const { data: payments, isLoading: paymentsLoading } = useMyPayments();
  const { data: allInvoices, isLoading: invoicesLoading } = useAllInvoices();
  const { data: creditNotes, isLoading: creditNotesLoading } = useMyCreditNotes();

  const isLoading = voLoading || entLoading || paymentsLoading || invoicesLoading || creditNotesLoading;

  // Active subscriptions from entitlements
  const activeServices = entitlements.filter(e =>
    ['active', 'past_due', 'confirmed'].includes((e.status || '').toLowerCase())
  );

  // Compute billing summary from canonical invoices
  const paidInvoices = (allInvoices ?? []).filter(i => i.status === 'paid' || i.status === 'completed');
  const unpaidInvoices = (allInvoices ?? []).filter(i => i.status === 'pending' || i.status === 'open');
  const totalPaidFromInvoices = paidInvoices.reduce((sum, i) => sum + Number(i.total), 0);
  
  // Also count payment_transactions for non-invoice payments
  const totalPaidFromPayments = payments?.filter(p => p.status === 'completed').reduce((sum, p) => sum + Number(p.amount), 0) || 0;
  const totalPaid = Math.max(totalPaidFromInvoices, totalPaidFromPayments);

  // Filtered invoices for display
  const filteredInvoices = useMemo(() => {
    let filtered = allInvoices ?? [];

    // Status filter
    if (invoiceFilter === 'paid') {
      filtered = filtered.filter(i => ['paid', 'completed'].includes(i.status?.toLowerCase()));
    } else if (invoiceFilter === 'pending') {
      filtered = filtered.filter(i => ['pending', 'open', 'sent'].includes(i.status?.toLowerCase()));
    } else if (invoiceFilter === 'overdue') {
      filtered = filtered.filter(i => i.status?.toLowerCase() === 'overdue' || 
        (['pending', 'open'].includes(i.status?.toLowerCase()) && i.due_at && new Date(i.due_at) < new Date()));
    }

    // Search filter
    if (invoiceSearch.trim()) {
      const q = invoiceSearch.toLowerCase();
      filtered = filtered.filter(i =>
        i.invoice_number?.toLowerCase().includes(q) ||
        (SOURCE_LABELS[i.invoice_source] || i.invoice_source)?.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [allInvoices, invoiceFilter, invoiceSearch]);

  const openInvoiceDetail = (invoice: any) => {
    setSelectedInvoice(invoice as CanonicalInvoiceRecord);
    setDrawerOpen(true);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-28" />)}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Billing | WorkCentral</title>
        <meta name="description" content="Manage your billing, invoices, and payment history" />
      </Helmet>

      <div className="container mx-auto p-6 space-y-6">
        {/* Gradient Hero Header */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Billing & Payments
                </h1>
                <p className="text-sm text-muted-foreground">
                  Manage subscriptions, view invoices, and track payments across all services
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Receipt className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Paid</p>
                <p className="text-2xl font-bold">{formatCurrency(totalPaid)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-secondary/10">
                <Building2 className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Services</p>
                <p className="text-2xl font-bold">{activeServices.length}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${unpaidInvoices.length > 0 ? 'bg-destructive/10' : 'bg-muted'}`}>
                <FileText className={`h-5 w-5 ${unpaidInvoices.length > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Unpaid Invoices</p>
                <p className="text-2xl font-bold">{unpaidInvoices.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-muted/50 backdrop-blur-sm">
            <TabsTrigger value="overview" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Building2 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="invoices" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <Receipt className="h-4 w-4" />
              Invoices
              {(allInvoices?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">
                  {allInvoices?.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="payments" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <CreditCard className="h-4 w-4" />
              Payment History
              {(payments?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">
                  {payments?.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="credits" className="gap-2 data-[state=active]:bg-background data-[state=active]:shadow-sm">
              <RotateCcw className="h-4 w-4" />
              Credit Notes
              {(creditNotes?.length ?? 0) > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">
                  {creditNotes?.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            {/* Active Subscriptions — clickable */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Active Subscriptions</CardTitle>
                <CardDescription>Click any service to manage it</CardDescription>
              </CardHeader>
              <CardContent>
                {activeServices.length === 0 ? (
                  <div className="text-center py-6 space-y-3">
                    <p className="text-muted-foreground">No active subscriptions</p>
                    <Button asChild variant="outline">
                      <Link to="/app/my-services">
                        Browse Services <ArrowRight className="h-4 w-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activeServices.map((ent) => {
                      const route = SERVICE_ROUTES[ent.service_type] || '/app/my-services';
                      const icon = SERVICE_ICONS[ent.service_type] || <CreditCard className="h-4 w-4" />;
                      
                      return (
                        <Link key={ent.entitlement_id} to={route} className="block">
                          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3">
                              <div className="p-1.5 bg-primary/10 rounded text-primary">
                                {icon}
                              </div>
                              <div>
                                <p className="font-medium group-hover:text-primary transition-colors">
                                  {getServiceTypeLabel(ent.service_type)}
                                </p>
                                {ent.period_end && (
                                  <p className="text-xs text-muted-foreground">
                                    Renews: {format(new Date(ent.period_end), 'MMM d, yyyy')}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant="default">Active</Badge>
                              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* VO Subscription Detail (if active) */}
            {voSub && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Building2 className="h-5 w-5 text-primary" />
                      Virtual Office Plan
                    </CardTitle>
                    <Badge variant="default">
                      {voSub.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Plan</p>
                      <p className="font-medium">{voSub.plan?.name || 'Standard'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Billing Cycle</p>
                      <p className="font-medium">{voSub.billingCycle?.name || 'Monthly'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Auto-Renew</p>
                      <p className="font-medium">{voSub.autoRenew ? 'Yes' : 'No'}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Next Renewal</p>
                      <p className="font-medium">
                        {voSub.currentPeriodEnd
                          ? format(new Date(voSub.currentPeriodEnd), 'MMM d, yyyy')
                          : '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/app/virtual-office">
                        Manage Subscription <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Invoices Tab — Zoho-grade with filters, search, click-to-detail */}
          <TabsContent value="invoices">
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <CardTitle className="text-lg">All Invoices</CardTitle>
                    <CardDescription>Click any invoice to view full details</CardDescription>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search by invoice #..."
                      value={invoiceSearch}
                      onChange={(e) => setInvoiceSearch(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
                {/* Status filter tabs */}
                <div className="flex gap-2 pt-2 flex-wrap">
                  {([
                    { key: 'all', label: 'All', count: allInvoices?.length ?? 0 },
                    { key: 'paid', label: 'Paid', count: paidInvoices.length },
                    { key: 'pending', label: 'Pending', count: unpaidInvoices.length },
                    { key: 'overdue', label: 'Overdue', count: (allInvoices ?? []).filter(i => i.status === 'overdue' || (['pending', 'open'].includes(i.status) && i.due_at && new Date(i.due_at) < new Date())).length },
                  ] as const).map(tab => (
                    <Button
                      key={tab.key}
                      variant={invoiceFilter === tab.key ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setInvoiceFilter(tab.key as any)}
                      className="text-xs"
                    >
                      {tab.label}
                      {tab.count > 0 && (
                        <Badge variant="secondary" className="ml-1.5 text-xs px-1.5 py-0">
                          {tab.count}
                        </Badge>
                      )}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                {filteredInvoices.length === 0 ? (
                  <div className="text-center py-8">
                    <Receipt className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium">
                      {invoiceSearch || invoiceFilter !== 'all' ? 'No matching invoices' : 'No invoices yet'}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      {invoiceSearch || invoiceFilter !== 'all'
                        ? 'Try adjusting your search or filter.'
                        : 'Invoices will appear here once you subscribe to a service or make a booking.'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredInvoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        onClick={() => openInvoiceDetail(invoice)}
                        className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                      >
                        {getStatusIcon(invoice.status)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm group-hover:text-primary transition-colors">{invoice.invoice_number}</p>
                            <Badge variant="outline" className="text-xs">
                              {SOURCE_LABELS[invoice.invoice_source] || invoice.invoice_source}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(invoice.created_at), 'MMM d, yyyy')}
                            {invoice.paid_at && ` · Paid ${format(parseISO(invoice.paid_at), 'MMM d')}`}
                          </p>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <div>
                            <p className="font-medium text-sm">{formatCurrency(Number(invoice.total), invoice.currency)}</p>
                            <Badge variant="secondary" className={`text-xs ${getStatusBadgeClass(invoice.status)}`}>
                              {invoice.status}
                            </Badge>
                          </div>
                          {invoice.pdf_url && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 w-8 p-0"
                              onClick={(e) => { e.stopPropagation(); window.open(invoice.pdf_url!, '_blank'); }}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment History Tab */}
          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Payment History</CardTitle>
                <CardDescription>All payment transactions across services</CardDescription>
              </CardHeader>
              <CardContent>
                {(!payments || payments.length === 0) ? (
                  <div className="text-center py-8">
                    <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium">No payments recorded</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Your payment history will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {payments.map((payment) => (
                      <div
                        key={payment.id}
                        onClick={() => { setSelectedPayment(payment as PaymentRecord); setPaymentDrawerOpen(true); }}
                        className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer group"
                      >
                        {getStatusIcon(payment.status)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">
                              {payment.reference}
                            </p>
                            {payment.payment_context && payment.payment_context !== 'unknown' && (
                              <Badge variant="outline" className="text-xs">
                                {SOURCE_LABELS[payment.payment_context] || payment.payment_context.replace(/_/g, ' ')}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(payment.created_at), 'MMM d, yyyy · h:mm a')}
                          </p>
                        </div>
                        <div className="text-right flex items-center gap-2">
                          <div>
                            <p className="font-medium text-sm">
                              {formatCurrency(Number(payment.amount), payment.currency)}
                            </p>
                            <Badge variant="secondary" className={`text-xs ${getStatusBadgeClass(payment.status)}`}>
                              {payment.status}
                            </Badge>
                          </div>
                          {payment.refund_status && (
                            <Badge variant="outline" className="text-xs bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200">
                              <RotateCcw className="h-3 w-3 mr-1" />
                              {payment.refund_status}
                            </Badge>
                          )}
                          <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Credit Notes Tab */}
          <TabsContent value="credits">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Credit Notes</CardTitle>
                <CardDescription>Credits applied to your account from refunds or adjustments</CardDescription>
              </CardHeader>
              <CardContent>
                {(!creditNotes || creditNotes.length === 0) ? (
                  <div className="text-center py-8">
                    <RotateCcw className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                    <p className="font-medium">No credit notes</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Credit notes will appear here when refunds or adjustments are processed.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {creditNotes.map((cn: any) => (
                      <div
                        key={cn.id}
                        className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <RotateCcw className="h-4 w-4 text-primary" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{cn.credit_note_number}</p>
                            <Badge variant="outline" className="text-xs">{cn.status}</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {cn.reason || 'Account credit'}
                            {cn.issued_at && ` · ${format(parseISO(cn.issued_at), 'MMM d, yyyy')}`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-sm text-primary">
                            +{formatCurrency(Number(cn.amount), cn.currency)}
                          </p>
                          {cn.applied_at && (
                            <p className="text-xs text-muted-foreground">
                              Applied {format(parseISO(cn.applied_at), 'MMM d')}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <InvoiceDetailDrawer
        invoice={selectedInvoice}
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
      />
      <PaymentDetailDrawer
        payment={selectedPayment}
        open={paymentDrawerOpen}
        onOpenChange={setPaymentDrawerOpen}
      />
    </>
  );
};

export default UnifiedBillingPage;
