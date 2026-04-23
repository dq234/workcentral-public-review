
import React from 'react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  DollarSign, 
  CreditCard, 
  Receipt, 
  TrendingUp, 
  Calendar,
  Download,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useTenant } from '@/contexts/TenantContext';
import { useWorkspaceBilling, useBillingMetrics } from '@/hooks/admin/useWorkspaceBilling';
import { Alert, AlertDescription } from '@/components/ui/alert';

const BillingManagement: React.FC = () => {
  const { tenantId, tenantName } = useTenant();

  const { 
    data: billingData, 
    isLoading: billingLoading, 
    error: billingError 
  } = useWorkspaceBilling(tenantId);

  const { 
    data: metrics, 
    isLoading: metricsLoading, 
    error: metricsError 
  } = useBillingMetrics(tenantId);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN'
    }).format(amount);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <AlertCircle className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid':
        return 'default';
      case 'pending':
        return 'secondary';
      default:
        return 'destructive';
    }
  };

  if (billingError || metricsError) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Failed to load billing data. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Billing Management</h1>
        <p className="text-muted-foreground">
          Manage billing and subscriptions for {tenantName}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {billingLoading ? (
              <Skeleton className="h-8 w-32" />
            ) : (
              <div className="text-2xl font-bold">{billingData?.subscription?.plan_name || 'N/A'}</div>
            )}
            <p className="text-xs text-muted-foreground">
              Active subscription
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {billingLoading ? (
              <Skeleton className="h-8 w-24" />
            ) : (
              <div className="text-2xl font-bold">
                {formatCurrency(billingData?.currentSpend || 0)}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Current month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Billing</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {billingLoading ? (
              <Skeleton className="h-8 w-20" />
            ) : (
              <div className="text-2xl font-bold">
                {billingData?.nextBillingDate ? new Date(billingData.nextBillingDate).toLocaleDateString() : 'N/A'}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Due date
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Invoices</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {billingLoading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="text-2xl font-bold">{billingData?.invoices?.length || 0}</div>
            )}
            <p className="text-xs text-muted-foreground">
              This year
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Subscription Overview</CardTitle>
            <CardDescription>Current plan details and usage</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Plan</span>
                {billingLoading ? (
                  <Skeleton className="h-6 w-20" />
                ) : (
                  <Badge>{billingData?.subscription?.plan_name || 'N/A'}</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Monthly Cost</span>
                {billingLoading ? (
                  <Skeleton className="h-4 w-24" />
                ) : (
                  <span>{formatCurrency(billingData?.currentSpend || 0)}</span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium">Next Billing</span>
                {billingLoading ? (
                  <Skeleton className="h-4 w-20" />
                ) : (
                  <span>{billingData?.nextBillingDate ? new Date(billingData.nextBillingDate).toLocaleDateString() : 'N/A'}</span>
                )}
              </div>
              <div className="pt-4">
                <Button className="w-full" variant="outline">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Manage Subscription
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage Statistics</CardTitle>
            <CardDescription>Current month usage breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            <GovernedDisclosure icon={TrendingUp} moduleName="Usage Analytics" variant="progressive" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Invoices</CardTitle>
          <CardDescription>
            View and download your recent billing invoices
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {billingLoading ? (
              // Loading skeletons
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-8 w-8" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-48" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-6 w-16" />
                    </div>
                    <Skeleton className="h-8 w-8" />
                  </div>
                </div>
              ))
            ) : billingData?.invoices && billingData.invoices.length > 0 ? (
              billingData.invoices.map((invoice: any) => (
                <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <Receipt className="h-8 w-8 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">{invoice.invoice_number}</h4>
                      <p className="text-sm text-muted-foreground">{invoice.description || 'Monthly subscription'}</p>
                      <p className="text-xs text-muted-foreground">{new Date(invoice.invoice_date || invoice.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <div className="font-medium">{formatCurrency(invoice.amount || 0)}</div>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(invoice.status || 'paid')}
                        <Badge variant={getStatusBadgeVariant(invoice.status || 'paid')}>
                          {invoice.status || 'paid'}
                        </Badge>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Receipt className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No invoices found</h3>
                <p className="text-muted-foreground">
                  Your billing history will appear here once you have invoices.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BillingManagement;
