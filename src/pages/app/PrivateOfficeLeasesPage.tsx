import React from 'react';
import { usePrivateOfficeLease } from '@/hooks/usePrivateOfficeLease';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Building, FileText, CreditCard, Calendar, Plus, RefreshCw, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const PrivateOfficeLeasesPage: React.FC = () => {
  const { leases, invoices, payments, loading, error, refetch, getActiveLeases, getPendingInvoices } = usePrivateOfficeLease();
  const navigate = useNavigate();

  const activeLeases = getActiveLeases();
  const pendingInvoices = getPendingInvoices();

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      active: 'default',
      paid: 'default',
      issued: 'secondary',
      pending: 'secondary',
      failed: 'destructive',
      cancelled: 'outline',
      expired: 'outline',
    };
    return <Badge variant={variants[status] || 'outline'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Building className="h-8 w-8" />
            Private Offices
          </h1>
          <p className="text-muted-foreground mt-1">Manage your office leases, invoices, and payments</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => navigate('/services/private-office/checkout')}>
            <Plus className="h-4 w-4 mr-2" />
            New Lease
          </Button>
        </div>
      </div>

      {error && (
        <Card className="mb-6 border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Leases</CardDescription>
            <CardTitle className="text-3xl">{activeLeases.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Pending Invoices</CardDescription>
            <CardTitle className="text-3xl">{pendingInvoices.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Payments</CardDescription>
            <CardTitle className="text-3xl">{payments.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Tabs defaultValue="leases" className="space-y-6">
        <TabsList>
          <TabsTrigger value="leases" className="gap-2">
            <Building className="h-4 w-4" />
            Leases
          </TabsTrigger>
          <TabsTrigger value="invoices" className="gap-2">
            <FileText className="h-4 w-4" />
            Invoices
          </TabsTrigger>
          <TabsTrigger value="payments" className="gap-2">
            <CreditCard className="h-4 w-4" />
            Payments
          </TabsTrigger>
        </TabsList>

        <TabsContent value="leases">
          {leases.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Building className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Leases Yet</h3>
                <p className="text-muted-foreground mb-4">Start by leasing a private office suite.</p>
                <Button onClick={() => navigate('/services/private-office/checkout')}>
                  Browse Office Suites
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {leases.map((lease) => (
                <Card key={lease.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-lg">
                          {lease.suite?.suite_number || 'Office Suite'}
                        </h3>
                        <p className="text-muted-foreground text-sm">
                          {lease.suite?.location_name || 'Location TBD'}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {format(new Date(lease.start_date), 'MMM d, yyyy')} - {format(new Date(lease.end_date), 'MMM d, yyyy')}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(lease.lease_status)}
                        <p className="mt-2 font-semibold">
                          ₦{lease.monthly_rent?.toLocaleString()}/mo
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="invoices">
          {invoices.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No Invoices</h3>
                <p className="text-muted-foreground">Invoices will appear here once you have a lease.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {invoices.map((invoice) => (
                <Card key={invoice.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Invoice #{invoice.id.slice(0, 8)}</p>
                        <p className="text-sm text-muted-foreground">
                          {invoice.issued_at ? format(new Date(invoice.issued_at), 'MMM d, yyyy') : 'Draft'}
                        </p>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(invoice.status)}
                        <p className="mt-1 font-semibold">
                          {invoice.currency} {invoice.amount_total?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="payments">
          {payments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold">No Payments</h3>
                <p className="text-muted-foreground">Payment history will appear here.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {payments.map((payment) => (
                <Card key={payment.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium capitalize">{payment.provider} - {payment.channel}</p>
                        <p className="text-sm text-muted-foreground">
                          Ref: {payment.provider_reference}
                        </p>
                      </div>
                      <div className="text-right">
                        {getStatusBadge(payment.status)}
                        {payment.paid_at && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {format(new Date(payment.paid_at), 'MMM d, yyyy h:mm a')}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default PrivateOfficeLeasesPage;
