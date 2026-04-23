import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CreditCard, Receipt, ArrowRight, CheckCircle, AlertCircle, Clock } from 'lucide-react';
import { useVOSubscription } from '@/hooks/billing/useVOSubscription';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { format, parseISO } from 'date-fns';
import { Link } from 'react-router-dom';

/** Fetch recent payment transactions across all services */
function useRecentPayments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['member-recent-payments', user?.email],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('id, amount, currency, status, created_at, payment_context, reference, customer_email')
        .eq('customer_email', user!.email!)
        .order('created_at', { ascending: false })
        .limit(5);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.email,
    staleTime: 2 * 60 * 1000,
  });
}

export const MemberBillingCard: React.FC = () => {
  const { invoices, isLoading: voLoading } = useVOSubscription();
  const { data: payments, isLoading: paymentsLoading } = useRecentPayments();

  const isLoading = voLoading || paymentsLoading;

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Invoices & Payments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-12 bg-muted rounded"></div>
            <div className="h-12 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Merge VO invoices and payment transactions into a unified recent list
  type UnifiedItem = {
    id: string;
    label: string;
    date: string;
    amount: number;
    currency: string;
    status: string;
    source: 'invoice' | 'payment';
  };

  const items: UnifiedItem[] = [];

  // Add VO invoices
  (invoices ?? []).forEach((inv) => {
    items.push({
      id: inv.id,
      label: inv.invoiceNumber,
      date: inv.createdAt,
      amount: inv.total,
      currency: inv.currency || 'NGN',
      status: inv.status,
      source: 'invoice',
    });
  });

  // Add payment transactions
  (payments ?? []).forEach((p) => {
    items.push({
      id: p.id,
      label: p.payment_context || p.reference || 'Payment',
      date: p.created_at,
      amount: Number(p.amount) || 0,
      currency: p.currency || 'NGN',
      status: p.status || 'completed',
      source: 'payment',
    });
  });

  // Sort by date desc and take top 3
  items.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const recentItems = items.slice(0, 3);

  // No items at all
  if (recentItems.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Invoices & Payments
          </CardTitle>
          <CardDescription>
            Your billing history and payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Receipt className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">No Invoices Yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Invoices will appear here once you subscribe to a service.
              </p>
            </div>
            <Button variant="outline" asChild>
              <Link to="/app/billing">
                View Billing Details
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
      case 'open':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'overdue':
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Receipt className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'paid':
      case 'completed':
      case 'success':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'pending':
      case 'open':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      case 'overdue':
      case 'failed':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const formatCurrency = (amount: number, currency: string = 'NGN') => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Invoices & Payments
          </CardTitle>
          <Badge variant="secondary">{items.length} total</Badge>
        </div>
        <CardDescription>
          Your recent billing activity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {recentItems.map((item) => (
          <div 
            key={`${item.source}-${item.id}`} 
            className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            {getStatusIcon(item.status)}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm truncate">{item.label}</p>
              <p className="text-xs text-muted-foreground">
                {format(parseISO(item.date), 'MMM d, yyyy')}
              </p>
            </div>
            <div className="text-right">
              <p className="font-medium text-sm">{formatCurrency(item.amount, item.currency)}</p>
              <Badge className={getStatusColor(item.status)} variant="secondary">
                {item.status}
              </Badge>
            </div>
          </div>
        ))}

        <Button variant="outline" asChild className="w-full">
          <Link to="/app/billing" className="gap-2">
            View Billing History
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default MemberBillingCard;
