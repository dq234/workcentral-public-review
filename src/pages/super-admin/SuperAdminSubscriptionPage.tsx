import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  Crown, 
  Users, 
  TrendingUp, 
  Banknote, 
  Globe, 
  AlertCircle, 
  Search,
  MoreHorizontal,
  FileText,
  CreditCard,
  AlertTriangle,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  Receipt,
} from 'lucide-react';
import { useSuperAdminBillingControlPlane } from '@/hooks/super-admin/useSuperAdminBillingControlPlane';
import { format } from 'date-fns';
import { toast } from 'sonner';

// ============================================
// Currency Formatter (NGN - Truth-based)
// ============================================
const formatNGN = (amount: number | null | undefined): string => {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'N/A';
  }
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateStr: string | null | undefined): string => {
  if (!dateStr) return 'N/A';
  try {
    return format(new Date(dateStr), 'MMM dd, yyyy');
  } catch {
    return 'N/A';
  }
};

const formatDateTime = (dateStr: string | null | undefined): string => {
  if (!dateStr) return 'N/A';
  try {
    return format(new Date(dateStr), 'MMM dd, yyyy HH:mm');
  } catch {
    return 'N/A';
  }
};

// ============================================
// Status Badge Component
// ============================================
const StatusBadge: React.FC<{ status: string; type?: 'subscription' | 'invoice' | 'payment' }> = ({ 
  status, 
  type = 'subscription' 
}) => {
  const getVariant = () => {
    const s = status?.toLowerCase();
    if (['active', 'paid', 'success', 'verified'].includes(s)) return 'default';
    if (['trial', 'pending', 'processing'].includes(s)) return 'secondary';
    if (['past_due', 'overdue', 'failed', 'abandoned'].includes(s)) return 'destructive';
    if (['grace', 'draft', 'issued'].includes(s)) return 'outline';
    if (['cancelled', 'suspended', 'void'].includes(s)) return 'secondary';
    return 'outline';
  };

  return (
    <Badge variant={getVariant()} className="capitalize">
      {status?.replace(/_/g, ' ') || 'Unknown'}
    </Badge>
  );
};

// ============================================
// Main Component
// ============================================
const SuperAdminSubscriptionPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const {
    plans,
    subscriptions,
    invoices,
    payments,
    dunningQueue,
    saasMetrics,
    isLoading,
    hasError,
    updateSubscriptionStatus,
    voidInvoice,
    isUpdatingStatus,
    isVoidingInvoice,
    refetchAll,
  } = useSuperAdminBillingControlPlane();

  // Filter subscriptions by search term
  const filteredSubscriptions = subscriptions.filter(sub => 
    sub.company?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter invoices by search term
  const filteredInvoices = invoices.filter(inv =>
    inv.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.invoice_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter payments by search term
  const filteredPayments = payments.filter(p =>
    p.customer_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.reference?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle subscription status change
  const handleStatusChange = async (subscriptionId: string, newStatus: string) => {
    try {
      await updateSubscriptionStatus({ subscriptionId, newStatus });
      toast.success(`Subscription status updated to ${newStatus}`);
    } catch (error) {
      toast.error('Failed to update subscription status');
      console.error(error);
    }
  };

  // Handle void invoice
  const handleVoidInvoice = async (invoiceId: string) => {
    try {
      await voidInvoice({ invoiceId, reason: 'Voided by Super Admin' });
      toast.success('Invoice voided successfully');
    } catch (error) {
      toast.error('Failed to void invoice');
      console.error(error);
    }
  };

  if (hasError) {
    return (
      <div className="container mx-auto p-6">
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3 text-destructive">
              <AlertCircle className="h-5 w-5" />
              <p>Failed to load billing data. Please try again.</p>
              <Button variant="outline" size="sm" onClick={refetchAll}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Billing & Subscriptions | Super Admin</title>
        <meta name="description" content="Manage platform-wide billing, subscriptions, and payments" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Billing & Subscriptions</h1>
            <p className="text-muted-foreground">
              Manage organization subscriptions, invoices, and payment processing
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search company, email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline" size="icon" onClick={refetchAll} disabled={isLoading}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              Subscriptions
            </TabsTrigger>
            <TabsTrigger value="invoices" className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              Invoices
            </TabsTrigger>
            <TabsTrigger value="payments" className="flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Payments
            </TabsTrigger>
            <TabsTrigger value="dunning" className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Dunning
              {dunningQueue.length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 justify-center">
                  {dunningQueue.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ============================================ */}
          {/* OVERVIEW TAB */}
          {/* ============================================ */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* MRR */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                  <Banknote className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNGN(saasMetrics?.totalMRR)}</div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <ArrowUpRight className="h-3 w-3 text-green-500" />
                    From {saasMetrics?.activeSubscriptions || 0} active subscriptions
                  </p>
                </CardContent>
              </Card>

              {/* ARR */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Annual Recurring Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatNGN(saasMetrics?.totalARR)}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Projected annual value
                  </p>
                </CardContent>
              </Card>

              {/* Active Subscriptions */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                  <Globe className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{saasMetrics?.activeSubscriptions || 0}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {saasMetrics?.trialSubscriptions || 0} trials, {saasMetrics?.atRiskSubscriptions || 0} at risk
                  </p>
                </CardContent>
              </Card>

              {/* Seats */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Seat Utilization</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {saasMetrics?.usedSeats || 0} / {saasMetrics?.totalSeats || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {saasMetrics?.totalSeats 
                      ? `${Math.round((saasMetrics.usedSeats / saasMetrics.totalSeats) * 100)}% utilized`
                      : 'No seats allocated'}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Risk Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* At-Risk Revenue */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    Churn Risk
                  </CardTitle>
                  <CardDescription>Subscriptions requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  {saasMetrics?.atRiskSubscriptions === 0 ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      <span>No at-risk subscriptions</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Past Due / Grace Period</span>
                        <Badge variant="destructive">{saasMetrics?.atRiskSubscriptions}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Review the Subscriptions tab for details
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Failed Payments */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-destructive" />
                    Failed Payments
                  </CardTitle>
                  <CardDescription>Payments requiring retry or intervention</CardDescription>
                </CardHeader>
                <CardContent>
                  {dunningQueue.length === 0 ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      <span>No failed payments</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Needs Retry</span>
                        <Badge variant="destructive">{dunningQueue.length}</Badge>
                      </div>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => setActiveTab('dunning')}
                      >
                        View Dunning Queue
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Plans Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5" />
                  Available Plans
                </CardTitle>
                <CardDescription>Subscription plans configured in the system</CardDescription>
              </CardHeader>
              <CardContent>
                {plans.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No plans configured</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {plans.slice(0, 6).map((plan) => (
                      <div key={plan.id} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{plan.name}</h4>
                          <Badge variant={plan.is_active ? 'default' : 'secondary'}>
                            {plan.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-2xl font-bold">{formatNGN(plan.base_price)}</p>
                        <p className="text-xs text-muted-foreground">
                          {plan.billing_period} • +{formatNGN(plan.price_per_seat)}/seat
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============================================ */}
          {/* SUBSCRIPTIONS TAB */}
          {/* ============================================ */}
          <TabsContent value="subscriptions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Organization Subscriptions</CardTitle>
                <CardDescription>
                  {filteredSubscriptions.length} subscription{filteredSubscriptions.length !== 1 ? 's' : ''} found
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredSubscriptions.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No subscriptions found</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Company</TableHead>
                        <TableHead>Plan</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Seats</TableHead>
                        <TableHead>Billing Period</TableHead>
                        <TableHead>Next Renewal</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSubscriptions.map((sub) => (
                        <TableRow key={sub.id}>
                          <TableCell className="font-medium">
                            {sub.company?.name || 'Unknown Company'}
                          </TableCell>
                          <TableCell>{sub.plan?.name || 'Unknown Plan'}</TableCell>
                          <TableCell>
                            <StatusBadge status={sub.status} type="subscription" />
                          </TableCell>
                          <TableCell>
                            {sub.seats_used} / {sub.seats_purchased}
                          </TableCell>
                          <TableCell className="capitalize">
                            {sub.plan?.billing_period || 'N/A'}
                          </TableCell>
                          <TableCell>{formatDate(sub.current_period_end)}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" disabled={isUpdatingStatus}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem 
                                  onClick={() => handleStatusChange(sub.id, 'grace')}
                                  disabled={sub.status === 'grace'}
                                >
                                  <Clock className="h-4 w-4 mr-2" />
                                  Grant Grace Period
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleStatusChange(sub.id, 'suspended')}
                                  disabled={sub.status === 'suspended'}
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Suspend
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleStatusChange(sub.id, 'active')}
                                  disabled={sub.status === 'active'}
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Reinstate
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============================================ */}
          {/* INVOICES TAB */}
          {/* ============================================ */}
          <TabsContent value="invoices" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Billing Invoices</CardTitle>
                <CardDescription>
                  {filteredInvoices.length} invoice{filteredInvoices.length !== 1 ? 's' : ''} found
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredInvoices.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No invoices found</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Company</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Issued</TableHead>
                        <TableHead>Due</TableHead>
                        <TableHead>Paid</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredInvoices.map((inv) => (
                        <TableRow key={inv.id}>
                          <TableCell className="font-mono text-sm">
                            {inv.invoice_number || inv.id.slice(0, 8)}
                          </TableCell>
                          <TableCell>{inv.company_name || 'N/A'}</TableCell>
                          <TableCell>
                            <StatusBadge status={inv.status} type="invoice" />
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatNGN(inv.total)}
                          </TableCell>
                          <TableCell>{formatDate(inv.issued_at)}</TableCell>
                          <TableCell>{formatDate(inv.due_at)}</TableCell>
                          <TableCell>{formatDate(inv.paid_at)}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" disabled={isVoidingInvoice}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem 
                                  onClick={() => handleVoidInvoice(inv.id)}
                                  disabled={inv.status === 'void' || inv.status === 'paid'}
                                >
                                  <XCircle className="h-4 w-4 mr-2" />
                                  Mark as Void
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============================================ */}
          {/* PAYMENTS TAB */}
          {/* ============================================ */}
          <TabsContent value="payments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Transactions</CardTitle>
                <CardDescription>
                  {filteredPayments.length} transaction{filteredPayments.length !== 1 ? 's' : ''} found
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredPayments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CreditCard className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No payment transactions found</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Gateway</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPayments.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-mono text-sm">{p.reference}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{p.customer_name || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">{p.customer_email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="capitalize">{p.payment_gateway}</TableCell>
                          <TableCell>
                            <StatusBadge status={p.status} type="payment" />
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatNGN(p.amount)}
                          </TableCell>
                          <TableCell>{formatDateTime(p.created_at)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ============================================ */}
          {/* DUNNING TAB */}
          {/* ============================================ */}
          <TabsContent value="dunning" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  Dunning Queue
                </CardTitle>
                <CardDescription>
                  Failed and pending payments requiring attention
                </CardDescription>
              </CardHeader>
              <CardContent>
                {dunningQueue.length === 0 ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500 opacity-50" />
                    <p className="text-muted-foreground">No failed payments in queue</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      All payment retries are up to date
                    </p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Gateway</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Failed At</TableHead>
                        <TableHead>Dunning Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dunningQueue.map((entry) => (
                        <TableRow key={entry.transaction_id}>
                          <TableCell className="font-mono text-sm">{entry.reference}</TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{entry.customer_name || 'N/A'}</p>
                              <p className="text-xs text-muted-foreground">{entry.customer_email}</p>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatNGN(entry.amount)}
                          </TableCell>
                          <TableCell className="capitalize">{entry.payment_gateway}</TableCell>
                          <TableCell>
                            <StatusBadge status={entry.status} type="payment" />
                          </TableCell>
                          <TableCell>{formatDateTime(entry.created_at)}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-amber-600 border-amber-600">
                              Needs Retry
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
                
                {/* Dunning Policy Note */}
                <div className="mt-6 p-4 bg-muted rounded-lg">
                  <h4 className="font-semibold text-sm mb-2">Dunning Policy</h4>
                  <p className="text-xs text-muted-foreground">
                    {dunningQueue.length > 0 
                      ? 'Failed payments shown above require manual review or retry policy configuration. Contact the payment gateway for automated retry scheduling.'
                      : 'No retry policy currently configured. Failed payments will appear here for manual intervention.'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default SuperAdminSubscriptionPage;
