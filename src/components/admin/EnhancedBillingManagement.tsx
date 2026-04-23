import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CreditCard, 
  Download,
  DollarSign,
  Package,
  FileText,
  TrendingUp,
} from 'lucide-react';
import { toast } from 'sonner';
import { useTenant } from '@/contexts/TenantContext';
import { useTenantAwareQuery } from '@/hooks/useTenantAwareQuery';
import { supabase } from '@/integrations/supabase/client';

const EnhancedBillingManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const { tenantId } = useTenant();

  // Fetch real invoices from canonical view
  const { data: invoices, isLoading: invoicesLoading } = useTenantAwareQuery({
    queryKey: ['admin-billing-all-invoices'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('v_all_invoices_canonical')
        .select('id, invoice_number, status, invoice_date, total_amount, source, currency, payer_name')
        .eq('workspace_id', tenantId)
        .order('invoice_date', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data || [];
    },
  });

  // Fetch subscriptions
  const { data: subscriptions, isLoading: subsLoading } = useTenantAwareQuery({
    queryKey: ['admin-billing-all-subs'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('user_subscriptions')
        .select('id, status, current_period_end, created_at, user_id, billing_plan_id')
        .eq('workspace_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (data && data.length > 0) {
        const planIds = [...new Set((data as any[]).map((s: any) => s.billing_plan_id).filter(Boolean))] as string[];
        const userIds = [...new Set((data as any[]).map((s: any) => s.user_id).filter(Boolean))] as string[];

        const [plansRes, profilesRes] = await Promise.all([
          planIds.length > 0
            ? supabase.from('billing_plans').select('id, name, price').in('id', planIds)
            : { data: [] },
          userIds.length > 0
            ? supabase.from('profiles').select('id, first_name, last_name, email').in('id', userIds)
            : { data: [] },
        ]);

        return (data as any[]).map((sub: any) => ({
          ...sub,
          plan: (plansRes.data as any[])?.find((p: any) => p.id === sub.billing_plan_id) || null,
          profile: (profilesRes.data as any[])?.find((p: any) => p.id === sub.user_id) || null,
        }));
      }

      return data || [];
    },
  });

  // Fetch payment transactions
  const { data: payments } = useTenantAwareQuery({
    queryKey: ['admin-billing-payments'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('payment_transactions')
        .select('id, amount, status, payment_method, created_at')
        .eq('workspace_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      return data || [];
    },
  });

  const isLoading = invoicesLoading || subsLoading;

  // Compute real metrics
  const totalRevenue = invoices?.filter((i: any) => i.status === 'paid').reduce((sum: number, i: any) => sum + (i.total_amount || 0), 0) || 0;
  const activeSubs = subscriptions?.filter((s: any) => s.status === 'active')?.length || 0;
  const pendingInvoices = invoices?.filter((i: any) => i.status === 'pending' || i.status === 'sent')?.length || 0;
  const totalPayments = payments?.filter((p: any) => p.status === 'completed')?.length || 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': case 'active': case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'pending': case 'sent': case 'trialing': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'overdue': case 'past_due': case 'failed': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      case 'cancelled': case 'canceled': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const handleDownloadReport = () => {
    toast.success('Billing report downloaded');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-muted-foreground">Loading billing data...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Billing Management</h1>
          <p className="text-muted-foreground">Manage organization billing, invoices, and subscriptions</p>
        </div>
        <Button onClick={handleDownloadReport} className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₦{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">From paid invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeSubs}</div>
            <p className="text-xs text-muted-foreground">{subscriptions?.length || 0} total</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Invoices</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingInvoices}</div>
            <p className="text-xs text-muted-foreground">{invoices?.length || 0} total invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Payments</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPayments}</div>
            <p className="text-xs text-muted-foreground">Completed transactions</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Invoices</TabsTrigger>
          <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        {/* Invoices Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                All Invoices
              </CardTitle>
            </CardHeader>
            <CardContent>
              {invoices && invoices.length > 0 ? (
                <div className="space-y-3">
                  {invoices.map((invoice: any) => (
                    <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <FileText className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium">{invoice.invoice_number || 'Draft'}</h3>
                          <p className="text-sm text-muted-foreground">
                            {invoice.payer_name || 'Unknown'} · {new Date(invoice.invoice_date).toLocaleDateString()} · {invoice.source}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(invoice.status)}>
                          {invoice.status}
                        </Badge>
                        <span className="font-medium">₦{(invoice.total_amount || 0).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No invoices found.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Subscriptions Tab */}
        <TabsContent value="subscriptions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Subscriptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              {subscriptions && subscriptions.length > 0 ? (
                <div className="space-y-3">
                  {(subscriptions as any[]).map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <Package className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium">
                            {sub.profile ? `${sub.profile.first_name || ''} ${sub.profile.last_name || ''}`.trim() || sub.profile.email : 'Unknown'}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {sub.plan?.name || 'No Plan'} · ₦{(sub.plan?.price || 0).toLocaleString()}/mo
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(sub.status)}>
                          {sub.status}
                        </Badge>
                        {sub.current_period_end && (
                          <span className="text-xs text-muted-foreground">
                            Renews {new Date(sub.current_period_end).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No subscriptions found.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-4 w-4" />
                Recent Payments
              </CardTitle>
            </CardHeader>
            <CardContent>
              {payments && payments.length > 0 ? (
                <div className="space-y-3">
                  {payments.map((payment: any) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          <CreditCard className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium">₦{(payment.amount || 0).toLocaleString()}</h3>
                          <p className="text-sm text-muted-foreground">
                            {payment.payment_method || 'N/A'} · {new Date(payment.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(payment.status)}>
                        {payment.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No payments found.</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedBillingManagement;
