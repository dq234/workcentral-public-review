import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { 
  CreditCard, Crown, TrendingUp, Users, Calendar, Download,
  AlertCircle, CheckCircle, Zap, Building, BookOpen, UserCheck, 
  MessageSquare, ShieldCheck, FileText, Clock
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { useUnifiedSubscriptions } from '@/hooks/billing/useUnifiedSubscriptions';

// ── Platform subscription types (legacy) ────────────────────────────
interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  billing_period: 'monthly' | 'yearly';
  features: string[];
  max_users: number;
  max_workspaces: number;
  office_access: string[];
  software_modules: string[];
  training_access: string[];
  recruitment_access: boolean;
  api_access: boolean;
  priority_support: boolean;
  analytics_access: boolean;
  ai_features: boolean;
}

interface CompanySubscription {
  id: string;
  company_id: string;
  plan_id: string;
  status: 'active' | 'past_due' | 'canceled' | 'trialing';
  current_period_start: string;
  current_period_end: string;
  trial_end?: string;
  cancel_at_period_end: boolean;
  subscription_plans: SubscriptionPlan;
}

interface BillingHistory {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  invoice_date: string;
  invoice_number: string;
  payment_method: string;
  invoice_pdf?: string;
}

// ── VO Subscription Card ────────────────────────────────────────────
const VOSubscriptionOverview: React.FC<{ unified: ReturnType<typeof useUnifiedSubscriptions> }> = ({ unified }) => {
  const { vo, voInvoices } = unified;
  if (!vo) return null;

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    past_due: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    cancelled: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  };

  const onboardingLabels: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    pending_kyc: { label: 'KYC Required', color: 'bg-orange-100 text-orange-800', icon: <ShieldCheck className="h-4 w-4" /> },
    pending_contract: { label: 'Contract Pending', color: 'bg-blue-100 text-blue-800', icon: <FileText className="h-4 w-4" /> },
    pending_admin_review: { label: 'Under Review', color: 'bg-purple-100 text-purple-800', icon: <Clock className="h-4 w-4" /> },
    active: { label: 'Onboarding Complete', color: 'bg-green-100 text-green-800', icon: <CheckCircle className="h-4 w-4" /> },
    not_started: { label: 'Onboarding Pending', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle className="h-4 w-4" /> },
  };

  const onboarding = onboardingLabels[vo.onboardingStatus] || onboardingLabels.not_started;
  const daysUntilRenewal = vo.currentPeriodEnd
    ? Math.ceil((new Date(vo.currentPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="h-5 w-5" />
          Virtual Office — {vo.planName}
          <Badge className={statusColors[vo.status] || 'bg-muted'}>
            {vo.status.replace('_', ' ').toUpperCase()}
          </Badge>
        </CardTitle>
        <CardDescription>Your active Virtual Office subscription</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Plan</p>
            <p className="text-lg font-semibold">{vo.planName}</p>
            <p className="text-sm text-muted-foreground">Billed {vo.billingCycle}</p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Current Period</p>
            <p className="text-sm">
              {vo.currentPeriodStart ? new Date(vo.currentPeriodStart).toLocaleDateString() : '—'} – {' '}
              {vo.currentPeriodEnd ? new Date(vo.currentPeriodEnd).toLocaleDateString() : '—'}
            </p>
            <p className="text-sm font-medium text-muted-foreground mt-2">Next Renewal</p>
            <p className="text-sm">
              {vo.currentPeriodEnd ? `${new Date(vo.currentPeriodEnd).toLocaleDateString()} (${daysUntilRenewal} days)` : '—'}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Auto-Renewal</p>
            <p className="text-sm">{vo.autoRenew ? 'Enabled' : 'Disabled'}</p>
            <p className="text-sm font-medium text-muted-foreground mt-2">Onboarding</p>
            <Badge variant="outline" className={`${onboarding.color} mt-1`}>
              {onboarding.icon}
              <span className="ml-1">{onboarding.label}</span>
            </Badge>
          </div>
        </div>

        {vo.onboardingStatus !== 'active' && vo.onboardingStatus !== 'not_started' && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Complete your onboarding to unlock all Virtual Office features. 
              <Button variant="link" className="p-0 h-auto ml-1" onClick={() => window.location.href = '/app/virtual-office'}>
                Go to Virtual Office →
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => window.location.href = '/app/virtual-office'}>
            <Building className="h-4 w-4 mr-2" />
            Manage Virtual Office
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// ── VO Billing History ──────────────────────────────────────────────
const VOBillingHistory: React.FC<{ unified: ReturnType<typeof useUnifiedSubscriptions> }> = ({ unified }) => {
  const { voInvoices } = unified;

  const formatNgn = (amount: number) => `₦${amount.toLocaleString()}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Billing History</CardTitle>
        <CardDescription>Your Virtual Office invoices and payments</CardDescription>
      </CardHeader>
      <CardContent>
        {voInvoices.length > 0 ? (
          <div className="space-y-4">
            {voInvoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div>
                    <p className="font-medium">Invoice #{inv.invoiceNumber}</p>
                    <p className="text-sm text-muted-foreground">
                      {inv.paidAt ? new Date(inv.paidAt).toLocaleDateString() : inv.issuedAt ? new Date(inv.issuedAt).toLocaleDateString() : '—'}
                    </p>
                  </div>
                  <Badge variant={inv.status === 'paid' ? 'default' : inv.status === 'pending' ? 'secondary' : 'destructive'}>
                    {inv.status}
                  </Badge>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatNgn(inv.total)}</p>
                  <p className="text-xs text-muted-foreground">{inv.currency}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No billing history available</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// ── Main Dashboard ──────────────────────────────────────────────────
const SubscriptionDashboard: React.FC = () => {
  const unified = useUnifiedSubscriptions();
  const [platformSub, setPlatformSub] = useState<CompanySubscription | null>(null);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [billingHistory, setBillingHistory] = useState<BillingHistory[]>([]);
  const [platformLoading, setPlatformLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    // Only load platform data if no VO subscription
    if (unified.loading) return;
    if (unified.type === 'vo') {
      setPlatformLoading(false);
      return;
    }
    loadPlatformData();
  }, [unified.loading, unified.type]);

  const loadPlatformData = async () => {
    try {
      setPlatformLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      // Load platform plans
      const { data: plansData } = await supabase
        .from('billing_plans')
        .select('*')
        .eq('is_active', true)
        .order('price');

      const transformedPlans = (plansData || []).map(plan => ({
        ...plan,
        billing_period: plan.billing_period as 'monthly' | 'yearly',
        features: Array.isArray(plan.features) ? (plan.features as string[]) : ['Basic features'],
        max_users: 50, max_workspaces: 5, office_access: ['shared_desk'],
        software_modules: ['crm'], training_access: ['basic'],
        recruitment_access: false, api_access: false, priority_support: false,
        analytics_access: false, ai_features: false
      })) as SubscriptionPlan[];
      setPlans(transformedPlans);

      // Load platform subscription
      const { data: subscriptionData, error: subError } = await supabase
        .from('user_subscriptions')
        .select(`*, billing_plans:billing_plan_id (*)`)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .single();

      if (!subError && subscriptionData) {
        setPlatformSub({
          ...subscriptionData,
          company_id: profile?.workspace_id || '',
          plan_id: subscriptionData.billing_plan_id,
          subscription_plans: subscriptionData.billing_plans
        } as any);
      }

      // Load billing history
      const { data: billingData } = await supabase
        .from('billing_history')
        .select('*')
        .order('invoice_date', { ascending: false })
        .limit(10);

      setBillingHistory((billingData || []).map(bill => ({
        id: bill.id, amount: bill.amount, currency: bill.currency,
        status: bill.status as 'paid' | 'pending' | 'failed',
        invoice_date: bill.invoice_date, invoice_number: bill.invoice_number,
        payment_method: bill.payment_method || 'N/A', invoice_pdf: bill.invoice_pdf_url
      })));

    } catch (error) {
      console.error('Error loading platform subscription:', error);
    } finally {
      setPlatformLoading(false);
    }
  };

  const isLoading = unified.loading || platformLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  // ── VO Customer View ────────────────────────────────────────────
  if (unified.type === 'vo' && unified.vo) {
    return (
      <div className="container mx-auto py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Subscription Management</h1>
          <p className="text-muted-foreground">
            Manage your Virtual Office subscription and billing
          </p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="w-full flex md:grid md:grid-cols-3 gap-1 p-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="billing">Billing History</TabsTrigger>
            <TabsTrigger value="usage">Usage</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <VOSubscriptionOverview unified={unified} />

            {/* Quick metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Invoices</p>
                      <p className="text-2xl font-bold">{unified.voInvoiceCount}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">KYC Status</p>
                      <p className="text-sm capitalize">{unified.vo.verificationStatus}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <Building className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm font-medium">Service</p>
                      <p className="text-sm">Virtual Office</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="billing" className="space-y-6">
            <VOBillingHistory unified={unified} />
          </TabsContent>

          <TabsContent value="usage" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Usage Analytics</CardTitle>
                <CardDescription>
                  View your Virtual Office usage details in the dedicated Virtual Office dashboard.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => window.location.href = '/app/virtual-office'}>
                  <Building className="h-4 w-4 mr-2" />
                  Go to Virtual Office Dashboard
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // ── Platform Subscription View (legacy — unchanged) ─────────────
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Subscription Management</h1>
        <p className="text-muted-foreground">
          Manage your Workcentral subscription, billing, and access to all modules
        </p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="w-full flex md:grid md:grid-cols-4 gap-1 p-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="plans">Plans & Pricing</TabsTrigger>
          <TabsTrigger value="billing">Billing History</TabsTrigger>
          <TabsTrigger value="usage">Usage Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {platformSub ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5" />
                  Current Subscription
                  <Badge className={
                    platformSub.status === 'active' ? 'bg-green-500' :
                    platformSub.status === 'trialing' ? 'bg-blue-500' :
                    platformSub.status === 'past_due' ? 'bg-yellow-500' : 'bg-red-500'
                  }>
                    {platformSub.status}
                  </Badge>
                </CardTitle>
                <CardDescription>Your active Workcentral subscription</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold">{platformSub.subscription_plans.name}</h3>
                    <p className="text-2xl font-bold">
                      ${platformSub.subscription_plans.price}
                      <span className="text-sm font-normal text-muted-foreground">
                        /{platformSub.subscription_plans.billing_period}
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Current Period</p>
                    <p className="text-sm">
                      {new Date(platformSub.current_period_start).toLocaleDateString()} -{' '}
                      {new Date(platformSub.current_period_end).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Next Billing</p>
                    <p className="text-sm">{new Date(platformSub.current_period_end).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No Active Subscription</CardTitle>
                <CardDescription>Choose a plan to get started with Workcentral</CardDescription>
              </CardHeader>
              <CardContent>
                <Button onClick={() => window.location.href = '#plans'}>
                  View Available Plans
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="plans" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <Card key={plan.id} className={`relative ${platformSub?.plan_id === plan.id ? 'border-primary' : ''}`}>
                {platformSub?.plan_id === plan.id && <Badge className="absolute -top-2 left-4">Current Plan</Badge>}
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <CardDescription>{plan.description}</CardDescription>
                  <div className="text-center py-4">
                    <span className="text-4xl font-bold">${plan.price}</span>
                    <span className="text-muted-foreground">/{plan.billing_period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500" />{f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="billing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Billing History</CardTitle>
              <CardDescription>View your past invoices and payment history</CardDescription>
            </CardHeader>
            <CardContent>
              {billingHistory.length > 0 ? (
                <div className="space-y-4">
                  {billingHistory.map((invoice) => (
                    <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div>
                          <p className="font-medium">Invoice #{invoice.invoice_number}</p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(invoice.invoice_date).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={invoice.status === 'paid' ? 'default' : invoice.status === 'pending' ? 'secondary' : 'destructive'}>
                          {invoice.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{invoice.currency} {invoice.amount}</p>
                          <p className="text-sm text-muted-foreground">{invoice.payment_method}</p>
                        </div>
                        {invoice.invoice_pdf && (
                          <Button variant="outline" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No billing history available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Usage Analytics</CardTitle>
              <CardDescription>Usage analytics are available with an active subscription</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center py-8">
                Subscribe to a plan to view usage analytics
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SubscriptionDashboard;
