/**
 * Admin Coworking Billing Dashboard
 * Route: /admin/billing/coworking
 * Shows members, passes, invoices, payments, and revenue
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useTenant } from '@/contexts/TenantContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  Calendar,
  CreditCard,
  DollarSign,
  FileText,
  Loader2,
  RefreshCcw,
  TrendingUp,
  Users,
  XCircle
} from 'lucide-react';
import { useCoworkingAdmin } from '@/hooks/coworking/useCoworkingAccess';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';

const StatCard = ({ 
  title, 
  value, 
  icon: Icon, 
  trend,
  description 
}: { 
  title: string; 
  value: string | number; 
  icon: React.ElementType;
  trend?: string;
  description?: string;
}) => (
  <Card className="premium-card border-0">
    <CardHeader className="flex flex-row items-center justify-between pb-2">
      <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
      <Icon className="h-4 w-4 text-muted-foreground" />
    </CardHeader>
    <CardContent>
      <div className="text-2xl font-bold">{value}</div>
      {trend && (
        <div className="flex items-center text-xs text-secondary">
          <TrendingUp className="h-3 w-3 mr-1" />
          {trend}
        </div>
      )}
      {description && (
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      )}
    </CardContent>
  </Card>
);

const MemberRow = ({ member }: { member: any }) => (
  <tr className="border-b hover:bg-muted/50">
    <td className="py-3 px-4">
      <span className="font-mono text-xs">{member.user_id?.slice(0, 8)}...</span>
    </td>
    <td className="py-3 px-4">{(member.location as any)?.name || 'Unknown'}</td>
    <td className="py-3 px-4">
      <Badge variant="secondary">{member.status}</Badge>
    </td>
    <td className="py-3 px-4 text-sm">
      {new Date(member.current_period_end).toLocaleDateString('en-NG')}
    </td>
    <td className="py-3 px-4">
      <Badge variant="outline" className="capitalize">{member.renewal_mode}</Badge>
    </td>
  </tr>
);

const PassRow = ({ pass }: { pass: any }) => (
  <tr className="border-b hover:bg-muted/50">
    <td className="py-3 px-4">
      <span className="font-mono text-xs">{pass.user_id?.slice(0, 8)}...</span>
    </td>
    <td className="py-3 px-4">{(pass.pass_type as any)?.name || 'Unknown'}</td>
    <td className="py-3 px-4">{(pass.location as any)?.name || 'Unknown'}</td>
    <td className="py-3 px-4">
      <Badge variant="secondary">{pass.status}</Badge>
    </td>
    <td className="py-3 px-4 text-sm">
      {pass.end_at && new Date(pass.end_at).toLocaleDateString('en-NG')}
    </td>
    <td className="py-3 px-4 font-medium">
      {formatNaira(pass.amount_total)}
    </td>
  </tr>
);

const InvoiceRow = ({ invoice }: { invoice: any }) => (
  <tr className="border-b hover:bg-muted/50">
    <td className="py-3 px-4 font-mono text-sm">{invoice.invoice_number}</td>
    <td className="py-3 px-4">
      <span className="font-mono text-xs">{invoice.user_id?.slice(0, 8)}...</span>
    </td>
    <td className="py-3 px-4 font-medium">{formatNaira(invoice.amount)}</td>
    <td className="py-3 px-4">
      <Badge variant={invoice.status === 'past_due' ? 'destructive' : 'outline'}>
        {invoice.status}
      </Badge>
    </td>
    <td className="py-3 px-4 text-sm">
      {invoice.due_at && new Date(invoice.due_at).toLocaleDateString('en-NG')}
    </td>
    <td className="py-3 px-4">
      <Button variant="outline" size="sm">View</Button>
    </td>
  </tr>
);

const FailedPaymentRow = ({ payment }: { payment: any }) => (
  <tr className="border-b hover:bg-muted/50">
    <td className="py-3 px-4 font-mono text-xs">{payment.provider_reference}</td>
    <td className="py-3 px-4 capitalize">{payment.provider}</td>
    <td className="py-3 px-4 font-medium">{formatNaira(payment.amount)}</td>
    <td className="py-3 px-4">
      <Badge variant="destructive">{payment.status}</Badge>
    </td>
    <td className="py-3 px-4 text-sm">
      {new Date(payment.created_at).toLocaleDateString('en-NG')}
    </td>
  </tr>
);

const CoworkingBillingDashboard: React.FC = () => {
  const { tenantId, isLoading: tenantLoading } = useTenant();
  const { 
    members, 
    passes, 
    pendingInvoices, 
    failedPayments, 
    revenue,
    isLoading,
    refetch 
  } = useCoworkingAdmin(tenantId);

  if (isLoading || tenantLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Coworking Billing | Admin</title>
        <meta name="description" content="Admin dashboard for coworking billing and access management" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Coworking Billing</h1>
            <p className="text-muted-foreground">Manage memberships, passes, and billing</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCcw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Active Members" 
            value={members.length}
            icon={Users}
            description="Monthly memberships"
          />
          <StatCard 
            title="Active Passes" 
            value={passes.length}
            icon={CreditCard}
            description="Day/week/hour passes"
          />
          <StatCard 
            title="Pending Invoices" 
            value={pendingInvoices.length}
            icon={FileText}
            description="Awaiting payment"
          />
          <StatCard 
            title="30-Day Revenue" 
            value={formatNaira(revenue.total)}
            icon={DollarSign}
            description={`${revenue.count} transactions`}
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="members" className="w-full">
          <TabsList>
            <TabsTrigger value="members" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Members ({members.length})
            </TabsTrigger>
            <TabsTrigger value="passes" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Passes ({passes.length})
            </TabsTrigger>
            <TabsTrigger value="invoices" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Invoices ({pendingInvoices.length})
            </TabsTrigger>
            <TabsTrigger value="failed" className="flex items-center gap-2">
              <XCircle className="h-4 w-4" />
              Failed ({failedPayments.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="mt-4">
            <Card className="premium-card border-0">
              <CardHeader>
                <CardTitle>Active Memberships</CardTitle>
                <CardDescription>Monthly coworking members</CardDescription>
              </CardHeader>
              <CardContent>
                {members.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No active memberships
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left text-sm text-muted-foreground">
                          <th className="py-3 px-4">User ID</th>
                          <th className="py-3 px-4">Location</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Period End</th>
                          <th className="py-3 px-4">Renewal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {members.map((member) => (
                          <MemberRow key={member.id} member={member} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="passes" className="mt-4">
            <Card className="premium-card border-0">
              <CardHeader>
                <CardTitle>Active Passes</CardTitle>
                <CardDescription>Hour, day, and week passes</CardDescription>
              </CardHeader>
              <CardContent>
                {passes.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No active passes
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left text-sm text-muted-foreground">
                          <th className="py-3 px-4">User ID</th>
                          <th className="py-3 px-4">Pass Type</th>
                          <th className="py-3 px-4">Location</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Expires</th>
                          <th className="py-3 px-4">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {passes.map((pass) => (
                          <PassRow key={pass.id} pass={pass} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="invoices" className="mt-4">
            <Card className="premium-card border-0">
              <CardHeader>
                <CardTitle>Pending Invoices</CardTitle>
                <CardDescription>Invoices awaiting payment</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingInvoices.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No pending invoices
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left text-sm text-muted-foreground">
                          <th className="py-3 px-4">Invoice #</th>
                          <th className="py-3 px-4">User ID</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Due Date</th>
                          <th className="py-3 px-4">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingInvoices.map((invoice) => (
                          <InvoiceRow key={invoice.id} invoice={invoice} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="failed" className="mt-4">
            <Card className="premium-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-destructive" />
                  Failed Payments
                </CardTitle>
                <CardDescription>Payments that need attention</CardDescription>
              </CardHeader>
              <CardContent>
                {failedPayments.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No failed payments 🎉
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left text-sm text-muted-foreground">
                          <th className="py-3 px-4">Reference</th>
                          <th className="py-3 px-4">Provider</th>
                          <th className="py-3 px-4">Amount</th>
                          <th className="py-3 px-4">Status</th>
                          <th className="py-3 px-4">Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {failedPayments.map((payment) => (
                          <FailedPaymentRow key={payment.id} payment={payment} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default CoworkingBillingDashboard;
