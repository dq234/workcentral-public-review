import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  CreditCard, Users, Clock, AlertTriangle, Search, RefreshCw,
  TrendingUp, DollarSign, CheckCircle2, XCircle, Mail, Key, Coins
} from 'lucide-react';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';

interface DashboardStats {
  activeSubscriptions: number;
  pendingPayments: number;
  renewalsDue: number;
  failedPayments: number;
  monthlyRevenue: number;
  totalCustomers: number;
}

const VOBillingDashboard: React.FC = () => {
  const { tenantId } = useTenant();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('active');

  // Get workspace location IDs for scoping VO data
  const { data: workspaceLocationIds } = useQuery({
    queryKey: ['vo-workspace-locations', tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('workspace_locations')
        .select('id')
        .eq('workspace_id', tenantId);
      if (error) throw error;
      return (data || []).map((l: any) => l.id) as string[];
    },
    enabled: !!tenantId
  });

  const locationIds = workspaceLocationIds || [];

  // Fetch dashboard stats scoped by workspace locations
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['vo-billing-stats', tenantId, locationIds],
    queryFn: async (): Promise<DashboardStats> => {
      if (locationIds.length === 0) {
        return { activeSubscriptions: 0, pendingPayments: 0, renewalsDue: 0, failedPayments: 0, monthlyRevenue: 0, totalCustomers: 0 };
      }
      const now = new Date();
      const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const [
        { count: activeCount },
        { count: pendingCount },
        { count: renewalCount },
        { count: failedCount },
        { count: customerCount },
        { data: revenueData }
      ] = await Promise.all([
        (supabase as any).from('vo_subscriptions').select('*', { count: 'exact', head: true }).in('location_id', locationIds).eq('status', 'active'),
        (supabase as any).from('vo_invoices').select('*', { count: 'exact', head: true }).eq('status', 'issued'),
        (supabase as any).from('vo_subscriptions').select('*', { count: 'exact', head: true })
          .in('location_id', locationIds)
          .eq('status', 'active')
          .lte('current_period_end', sevenDaysFromNow.toISOString()),
        (supabase as any).from('vo_payments').select('*', { count: 'exact', head: true }).eq('status', 'failed'),
        (supabase as any).from('vo_customers').select('*', { count: 'exact', head: true }),
        (supabase as any).from('vo_payments')
          .select('amount')
          .eq('status', 'successful')
          .gte('created_at', new Date(now.getFullYear(), now.getMonth(), 1).toISOString())
      ]);

      const monthlyRevenue = revenueData?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;

      return {
        activeSubscriptions: activeCount || 0,
        pendingPayments: pendingCount || 0,
        renewalsDue: renewalCount || 0,
        failedPayments: failedCount || 0,
        monthlyRevenue,
        totalCustomers: customerCount || 0
      };
    },
    enabled: !!tenantId
  });

  // Fetch subscriptions scoped by workspace locations
  const { data: subscriptions, isLoading: subsLoading, refetch } = useQuery({
    queryKey: ['vo-subscriptions', activeTab, searchQuery, tenantId, locationIds],
    queryFn: async () => {
      if (locationIds.length === 0) return [];
      let query = (supabase as any)
        .from('vo_subscriptions')
        .select(`
          *,
          customer:vo_customers(*),
          plan:vo_plans(*),
          location:vo_locations(*)
        `)
        .in('location_id', locationIds)
        .order('created_at', { ascending: false })
        .limit(50);

      if (activeTab === 'active') {
        query = query.eq('status', 'active');
      } else if (activeTab === 'pending') {
        query = query.in('status', ['pending', 'past_due']);
      } else if (activeTab === 'cancelled') {
        query = query.eq('status', 'cancelled');
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    enabled: !!tenantId
  });

  // Fetch pending invoices
  const { data: pendingInvoices, isLoading: invoicesLoading } = useQuery({
    queryKey: ['vo-pending-invoices', tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('vo_invoices')
        .select(`
          *,
          customer:vo_customers(*),
          subscription:vo_subscriptions(*)
        `)
        .eq('status', 'issued')
        .order('due_date', { ascending: true })
        .limit(20);

      if (error) throw error;
      return data || [];
    },
    enabled: activeTab === 'invoices' && !!tenantId
  });

  // Fetch email logs
  const { data: emailLogs, isLoading: emailLoading } = useQuery({
    queryKey: ['vo-email-logs', tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('vo_email_log')
        .select('*')
        .order('sent_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: activeTab === 'emails' && !!tenantId
  });

  // Fetch entitlements
  const { data: entitlements, isLoading: entLoading } = useQuery({
    queryKey: ['vo-entitlements-admin', tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('vo_entitlements')
        .select('*, customer:vo_customers(first_name, last_name, email)')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: activeTab === 'entitlements' && !!tenantId
  });

  // Fetch booking credits
  const { data: credits, isLoading: creditsLoading } = useQuery({
    queryKey: ['vo-booking-credits-admin', tenantId],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('virtual_office_booking_credits')
        .select('*, subscription:vo_subscriptions(id, status, customer:vo_customers(first_name, last_name, email))')
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data || [];
    },
    enabled: activeTab === 'credits' && !!tenantId
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      pending: 'secondary',
      past_due: 'destructive',
      cancelled: 'outline',
      expired: 'outline'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
  };

  return (
    <>
      <Helmet>
        <title>Virtual Office Billing | Admin</title>
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Virtual Office Billing</h1>
            <p className="text-muted-foreground">Manage subscriptions, invoices, payments, entitlements, and credits</p>
          </div>
          <Button onClick={() => refetch()} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
              <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{stats?.pendingPayments || 0}</div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Renewals Due (7 days)</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{stats?.renewalsDue || 0}</div>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {statsLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{formatCurrency(stats?.monthlyRevenue || 0)}</div>}
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Management</CardTitle>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search customers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8 w-64"
                  />
                </div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex-wrap">
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="pending">Pending/Past Due</TabsTrigger>
                <TabsTrigger value="invoices">Pending Invoices</TabsTrigger>
                <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
                <TabsTrigger value="emails" className="gap-1"><Mail className="h-3 w-3" />Email Log</TabsTrigger>
                <TabsTrigger value="entitlements" className="gap-1"><Key className="h-3 w-3" />Entitlements</TabsTrigger>
                <TabsTrigger value="credits" className="gap-1"><Coins className="h-3 w-3" />Credits</TabsTrigger>
              </TabsList>

              <TabsContent value="active" className="mt-4">
                <SubscriptionTable subscriptions={subscriptions || []} loading={subsLoading} formatCurrency={formatCurrency} getStatusBadge={getStatusBadge} />
              </TabsContent>
              <TabsContent value="pending" className="mt-4">
                <SubscriptionTable subscriptions={subscriptions || []} loading={subsLoading} formatCurrency={formatCurrency} getStatusBadge={getStatusBadge} />
              </TabsContent>
              <TabsContent value="invoices" className="mt-4">
                <InvoiceTable invoices={pendingInvoices || []} loading={invoicesLoading} formatCurrency={formatCurrency} />
              </TabsContent>
              <TabsContent value="cancelled" className="mt-4">
                <SubscriptionTable subscriptions={subscriptions || []} loading={subsLoading} formatCurrency={formatCurrency} getStatusBadge={getStatusBadge} />
              </TabsContent>

              {/* Email Log Tab */}
              <TabsContent value="emails" className="mt-4">
                {emailLoading ? (
                  <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
                ) : (emailLogs || []).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No email logs found</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Recipient</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Sent At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(emailLogs || []).map((log: any) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-sm">{log.recipient_email}</TableCell>
                          <TableCell className="text-sm truncate max-w-[200px]">{log.subject}</TableCell>
                          <TableCell><Badge variant="outline">{log.email_type}</Badge></TableCell>
                          <TableCell><Badge variant={log.status === 'sent' ? 'default' : 'secondary'}>{log.status}</Badge></TableCell>
                          <TableCell className="text-sm">{log.sent_at ? format(new Date(log.sent_at), 'MMM dd, HH:mm') : '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>

              {/* Entitlements Tab */}
              <TabsContent value="entitlements" className="mt-4">
                {entLoading ? (
                  <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
                ) : (entitlements || []).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No entitlements found</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Entitlement</TableHead>
                        <TableHead>Value</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Valid Until</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(entitlements || []).map((ent: any) => (
                        <TableRow key={ent.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{ent.customer?.first_name} {ent.customer?.last_name}</p>
                              <p className="text-xs text-muted-foreground">{ent.customer?.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{ent.entitlement_type || ent.type}</TableCell>
                          <TableCell className="text-sm font-mono">{ent.value ?? ent.quantity ?? '—'}</TableCell>
                          <TableCell>{getStatusBadge(ent.status || 'active')}</TableCell>
                          <TableCell className="text-sm">{ent.valid_until ? format(new Date(ent.valid_until), 'MMM dd, yyyy') : '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>

              {/* Credits Tab */}
              <TabsContent value="credits" className="mt-4">
                {creditsLoading ? (
                  <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>
                ) : (credits || []).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No booking credits found</div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Customer</TableHead>
                        <TableHead>Credit Type</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Used</TableHead>
                        <TableHead>Remaining</TableHead>
                        <TableHead>Expires</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(credits || []).map((credit: any) => (
                        <TableRow key={credit.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">
                                {credit.subscription?.customer?.first_name} {credit.subscription?.customer?.last_name}
                              </p>
                              <p className="text-xs text-muted-foreground">{credit.subscription?.customer?.email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">{credit.credit_type || credit.room_type || 'General'}</TableCell>
                          <TableCell className="font-mono text-sm">{credit.total_hours ?? credit.total_credits ?? 0}</TableCell>
                          <TableCell className="font-mono text-sm">{credit.used_hours ?? credit.used_credits ?? 0}</TableCell>
                          <TableCell className="font-mono text-sm font-medium">
                            {(credit.total_hours ?? credit.total_credits ?? 0) - (credit.used_hours ?? credit.used_credits ?? 0)}
                          </TableCell>
                          <TableCell className="text-sm">
                            {credit.expires_at ? format(new Date(credit.expires_at), 'MMM dd, yyyy') : '—'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

interface SubscriptionTableProps {
  subscriptions: any[];
  loading: boolean;
  formatCurrency: (amount: number) => string;
  getStatusBadge: (status: string) => React.ReactNode;
}

const SubscriptionTable: React.FC<SubscriptionTableProps> = ({ subscriptions, loading, formatCurrency, getStatusBadge }) => {
  if (loading) return <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>;
  if (subscriptions.length === 0) return <div className="text-center py-8 text-muted-foreground">No subscriptions found</div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Plan</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Renewal</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {subscriptions.map((sub) => (
          <TableRow key={sub.id}>
            <TableCell>
              <div>
                <p className="font-medium">{sub.customer?.first_name} {sub.customer?.last_name}</p>
                <p className="text-sm text-muted-foreground">{sub.customer?.email}</p>
              </div>
            </TableCell>
            <TableCell>{sub.plan?.name || 'N/A'}</TableCell>
            <TableCell>{sub.location?.name || 'N/A'}</TableCell>
            <TableCell>{getStatusBadge(sub.status)}</TableCell>
            <TableCell>{sub.current_period_end ? format(new Date(sub.current_period_end), 'MMM dd, yyyy') : 'N/A'}</TableCell>
            <TableCell>{formatCurrency(sub.total_amount || 0)}</TableCell>
            <TableCell><Button variant="ghost" size="sm">View</Button></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

interface InvoiceTableProps {
  invoices: any[];
  loading: boolean;
  formatCurrency: (amount: number) => string;
}

const InvoiceTable: React.FC<InvoiceTableProps> = ({ invoices, loading, formatCurrency }) => {
  if (loading) return <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-12 w-full" />)}</div>;
  if (invoices.length === 0) return <div className="text-center py-8 text-muted-foreground">No pending invoices</div>;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice #</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map((inv) => (
          <TableRow key={inv.id}>
            <TableCell className="font-mono">{inv.invoice_number}</TableCell>
            <TableCell>
              <div>
                <p className="font-medium">{inv.customer?.first_name} {inv.customer?.last_name}</p>
                <p className="text-sm text-muted-foreground">{inv.customer?.email}</p>
              </div>
            </TableCell>
            <TableCell>{formatCurrency(inv.total || 0)}</TableCell>
            <TableCell>{inv.due_date ? format(new Date(inv.due_date), 'MMM dd, yyyy') : 'N/A'}</TableCell>
            <TableCell><Badge variant={inv.status === 'issued' ? 'secondary' : 'default'}>{inv.status}</Badge></TableCell>
            <TableCell><Button variant="ghost" size="sm">View</Button></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default VOBillingDashboard;
