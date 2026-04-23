import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Calendar, Download, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTenant } from '@/contexts/TenantContext';
import { useTenantAwareQuery } from '@/hooks/useTenantAwareQuery';
import { supabase } from '@/integrations/supabase/client';

interface TenantAwareBillingOverviewProps {
  className?: string;
}

export const TenantAwareBillingOverview: React.FC<TenantAwareBillingOverviewProps> = ({ className }) => {
  const { tenantId } = useTenant();

  // Fetch real invoices from canonical view
  const { data: invoices, isLoading: invoicesLoading } = useTenantAwareQuery({
    queryKey: ['admin-billing-invoices'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('v_all_invoices_canonical')
        .select('id, invoice_number, status, invoice_date, total_amount, source, currency')
        .eq('workspace_id', tenantId)
        .order('invoice_date', { ascending: false })
        .limit(5);

      if (error) throw error;
      return data || [];
    },
  });

  // Fetch active subscriptions
  const { data: subscriptions, isLoading: subsLoading } = useTenantAwareQuery({
    queryKey: ['admin-billing-subscriptions'],
    queryFn: async (tenantId: string) => {
      const { data, error } = await (supabase as any)
        .from('user_subscriptions')
        .select('id, status, current_period_end')
        .eq('workspace_id', tenantId);

      if (error) throw error;
      return data || [];
    },
  });

  const isLoading = invoicesLoading || subsLoading;

  if (isLoading) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center h-48">
          <div className="text-sm text-muted-foreground">Loading billing...</div>
        </CardContent>
      </Card>
    );
  }

  const totalInvoiced = invoices?.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0) || 0;
  const paidInvoices = invoices?.filter((i: any) => i.status === 'paid')?.length || 0;
  const pendingInvoices = invoices?.filter((i: any) => i.status === 'pending' || i.status === 'sent')?.length || 0;
  const activeSubs = subscriptions?.filter((s: any) => s.status === 'active')?.length || 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300';
      case 'pending': case 'sent': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300';
      case 'overdue': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Billing Overview
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">
              ₦{totalInvoiced.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Total Invoiced</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{paidInvoices}</div>
            <p className="text-xs text-muted-foreground">Paid</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{pendingInvoices}</div>
            <p className="text-xs text-muted-foreground">Pending</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{activeSubs}</div>
            <p className="text-xs text-muted-foreground">Active Subs</p>
          </div>
        </div>

        {/* Recent Invoices */}
        <div>
          <h4 className="text-sm font-medium mb-3">Recent Invoices</h4>
          {invoices && invoices.length > 0 ? (
            <div className="space-y-2">
              {invoices.map((invoice: any) => (
                <div key={invoice.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{invoice.invoice_number || 'N/A'}</span>
                      <Badge className={`text-xs ${getStatusColor(invoice.status)}`}>
                        {invoice.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(invoice.invoice_date).toLocaleDateString()} · {invoice.source}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-sm">₦{(invoice.total_amount || 0).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-muted-foreground text-sm">
              No invoices found.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default TenantAwareBillingOverview;
