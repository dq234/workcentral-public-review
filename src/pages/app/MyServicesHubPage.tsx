import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { 
  Building2, Calendar, Briefcase, ArrowRight, 
  Lock, Crown, Zap, Home, Users, DoorOpen, Clock,
  Receipt, CreditCard, GraduationCap, UserSearch
} from 'lucide-react';
import { useVOSubscription } from '@/hooks/billing/useVOSubscription';
import { useRealSubscription } from '@/hooks/useRealSubscription';
import { useUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toolDefinitions, type ToolId, type PlanTier } from '@/config/customerApp';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { format, isAfter } from 'date-fns';

/** Small inline component showing last payment for a service */
function PaymentSummaryBadge({ 
  amount, 
  currency = 'NGN', 
  date, 
  label 
}: { 
  amount: number; 
  currency?: string; 
  date: string; 
  label?: string;
}) {
  if (!amount || !date) return null;
  
  let formattedDate: string;
  try {
    formattedDate = format(new Date(date), 'MMM d, yyyy');
  } catch {
    return null;
  }

  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
      <Receipt className="h-3 w-3 shrink-0" />
      <span>
        {label || 'Last payment'}: {currency === 'NGN' ? '₦' : currency}{Number(amount).toLocaleString()} 
        {' · '}{formattedDate}
      </span>
    </div>
  );
}

/** Fetch user's most recent payments for display on service cards */
function useLastPayments() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['last-payments', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const { data, error } = await supabase
        .from('payment_transactions')
        .select('id, amount, currency, status, created_at, payment_context, reference')
        .eq('customer_email', user.email)
        .eq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(10);
      if (error) throw error;
      return data ?? [];
    },
    enabled: !!user?.email,
    staleTime: 2 * 60 * 1000,
  });
}

const MyServicesHubPage: React.FC = () => {
  const { subscription: voSub, invoices: voInvoices, isLoading: voLoading } = useVOSubscription();
  const { getCurrentPlan, loading: subLoading } = useRealSubscription();
  const { entitlements, summary, isLoading: entitlementsLoading } = useUserServiceEntitlements();
  const { data: recentPayments, isLoading: paymentsLoading } = useLastPayments();

  const currentPlan = getCurrentPlan();
  const userPlan: PlanTier = currentPlan?.name?.toLowerCase().includes('professional') ? 'premium' : 
                             currentPlan?.name?.toLowerCase().includes('starter') ? 'standard' : 'basic';
  const planHierarchy: PlanTier[] = ['basic', 'standard', 'premium'];
  const userPlanIndex = planHierarchy.indexOf(userPlan);

  // Filter entitlements by type
  const virtualOfficeEntitlements = entitlements.filter(e => e.service_type === 'virtual_office');
  const activeVirtualOfficeEntitlement = virtualOfficeEntitlements.find(e =>
    ['active', 'past_due', 'confirmed'].includes((e.status || '').toLowerCase())
  );
  const hasVirtualOfficeAccess = !!voSub || !!activeVirtualOfficeEntitlement;

  const privateOfficeLeases = entitlements.filter(e => 
    e.service_type === 'private_office' || e.service_type === 'private_office_canonical'
  );

  const coworkingPasses = [...entitlements.filter(e => e.service_type === 'coworking')].sort((a, b) => {
    const aTime = new Date(a.created_at || a.period_start || 0).getTime();
    const bTime = new Date(b.created_at || b.period_start || 0).getTime();
    return bTime - aTime;
  });
  const activeCoworkingPasses = coworkingPasses.filter(pass =>
    ['active', 'confirmed'].includes((pass.status || '').toLowerCase())
  );
  const pastCoworkingPasses = coworkingPasses.filter(pass =>
    !['active', 'confirmed'].includes((pass.status || '').toLowerCase())
  );

  const roomBookings = entitlements.filter(e => e.service_type === 'resource_booking');
  const upcomingBookings = roomBookings.filter(b => 
    b.status !== 'cancelled' && b.period_start && isAfter(new Date(b.period_start), new Date())
  );

  // Last paid VO invoice
  const lastPaidVOInvoice = voInvoices.find(i => i.status === 'paid');
  const lastVOPayment = recentPayments?.find(p =>
    ['virtual_office', 'virtual_office_subscription'].includes((p.payment_context || '').toLowerCase())
  );

  // Last completed payment (any service)
  const lastPayment = recentPayments?.[0] ?? null;

  const hasToolAccess = (toolId: ToolId): boolean => {
    const tool = toolDefinitions[toolId];
    if (!tool) return false;
    const requiredIndex = planHierarchy.indexOf(tool.requiredPlan as PlanTier);
    return userPlanIndex >= requiredIndex;
  };

  const isLoading = voLoading || subLoading || entitlementsLoading || paymentsLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'confirmed': return 'default';
      case 'pending': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'expired': return 'outline';
      default: return 'secondary';
    }
  };

  return (
    <>
      <Helmet>
        <title>My Services | WorkCentral</title>
        <meta name="description" content="View and manage all your active services" />
      </Helmet>

      <div className="container mx-auto p-6 space-y-8">
        {/* Gradient Hero Header */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  My Services
                </h1>
                <p className="text-muted-foreground">
                  Overview of all your active services, bookings, and tools
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {summary && summary.totalActive > 0 && (
                <Badge variant="outline" className="text-sm px-3 py-1">
                  {summary.totalActive} Active Service{summary.totalActive !== 1 ? 's' : ''}
                </Badge>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link to="/app/billing" className="gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" />
                  View Billing
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Expiring Soon Alert */}
        {summary && summary.expiringSoon.length > 0 && (
          <Card className="border-warning bg-warning/5">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2 text-warning">
                <Clock className="h-4 w-4" />
                <span className="font-medium">
                  {summary.expiringSoon.length} service{summary.expiringSoon.length !== 1 ? 's' : ''} expiring within 30 days
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Virtual Office Section */}
        <Card className="rounded-2xl border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Virtual Office
              </CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/app/billing" className="gap-1 text-xs text-muted-foreground">
                  <Receipt className="h-3 w-3" /> Billing
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {hasVirtualOfficeAccess ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">{voSub?.plan?.name || 'Virtual Office Plan'}</span>
                      <Badge variant={(voSub?.status || activeVirtualOfficeEntitlement?.status) === 'active' ? 'default' : 'secondary'}>
                        {voSub?.status || activeVirtualOfficeEntitlement?.status || 'active'}
                      </Badge>
                    </div>
                    {(voSub?.currentPeriodEnd || activeVirtualOfficeEntitlement?.period_end) && (
                      <p className="text-sm text-muted-foreground">
                        Renews: {format(new Date(voSub?.currentPeriodEnd || activeVirtualOfficeEntitlement?.period_end as string), 'MMM d, yyyy')}
                      </p>
                    )}
                    {lastPaidVOInvoice ? (
                      <PaymentSummaryBadge 
                        amount={lastPaidVOInvoice.total} 
                        currency={lastPaidVOInvoice.currency}
                        date={lastPaidVOInvoice.paidAt || lastPaidVOInvoice.createdAt}
                      />
                    ) : lastVOPayment ? (
                      <PaymentSummaryBadge
                        amount={Number(lastVOPayment.amount)}
                        currency={lastVOPayment.currency}
                        date={lastVOPayment.created_at}
                      />
                    ) : null}
                  </div>
                  <Button variant="outline" asChild>
                    <Link to="/app/virtual-office" className="gap-2">
                      Manage <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground">No active Virtual Office subscription</p>
                <Button asChild>
                  <Link to="/services/virtual-office" className="gap-2">
                    Subscribe <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Private Office Leases Section */}
        <Card className="rounded-2xl border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Home className="h-5 w-5 text-primary" />
                Private Office
              </CardTitle>
              {privateOfficeLeases.length > 0 && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/app/billing" className="gap-1 text-xs text-muted-foreground">
                    <Receipt className="h-3 w-3" /> Billing
                  </Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {privateOfficeLeases.length > 0 ? (
              <div className="space-y-3">
                {privateOfficeLeases.map((lease) => (
                  <div key={lease.entitlement_id} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">Office Lease</span>
                        <Badge variant={getStatusBadgeVariant(lease.status)}>
                          {lease.status}
                        </Badge>
                      </div>
                      {lease.period_start && lease.period_end && (
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(lease.period_start), 'MMM d, yyyy')} — {format(new Date(lease.period_end), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/app/my-office">
                        View Details <ArrowRight className="h-4 w-4 ml-1" />
                      </Link>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground">No active private office lease</p>
                <Button asChild>
                  <Link to="/offices" className="gap-2">
                    Browse Offices <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Coworking Membership Section */}
        <Card className="rounded-2xl border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Coworking Access
              </CardTitle>
              {coworkingPasses.length > 0 && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/app/billing" className="gap-1 text-xs text-muted-foreground">
                    <Receipt className="h-3 w-3" /> Billing
                  </Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {coworkingPasses.length > 0 ? (
              <div className="space-y-4">
                {activeCoworkingPasses.length > 0 && (
                  <div className="space-y-3">
                    {activeCoworkingPasses.map((pass) => (
                      <div key={pass.entitlement_id} className="flex items-center justify-between py-2 border-b last:border-0">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {pass.details?.quantity || 1} Pass{(pass.details?.quantity || 1) > 1 ? 'es' : ''}
                            </span>
                            <Badge variant={getStatusBadgeVariant(pass.status)}>
                              {pass.status}
                            </Badge>
                          </div>
                          {pass.period_start && pass.period_end && (
                            <p className="text-sm text-muted-foreground">
                              Valid: {format(new Date(pass.period_start), 'MMM d')} — {format(new Date(pass.period_end), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/app/coworking">
                            Manage <ArrowRight className="h-4 w-4 ml-1" />
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {pastCoworkingPasses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">Past Access</p>
                    {pastCoworkingPasses.slice(0, 3).map((pass) => (
                      <div key={pass.entitlement_id} className="flex items-center justify-between rounded-md border p-2">
                        <div>
                          <p className="text-sm font-medium capitalize">{pass.status}</p>
                          <p className="text-xs text-muted-foreground">
                            {pass.period_end ? `Ended ${format(new Date(pass.period_end), 'MMM d, yyyy')}` : 'Historical record'}
                          </p>
                        </div>
                        <Badge variant="outline">History</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground">No coworking access history yet</p>
                <Button asChild>
                  <Link to="/coworking" className="gap-2">
                    Get a Pass <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Room Bookings Section */}
        <Card className="rounded-2xl border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <DoorOpen className="h-5 w-5 text-primary" />
                Room Bookings
              </CardTitle>
              {upcomingBookings.length > 0 && (
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/app/billing" className="gap-1 text-xs text-muted-foreground">
                    <Receipt className="h-3 w-3" /> Billing
                  </Link>
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-medium">
                  {upcomingBookings.length} upcoming booking{upcomingBookings.length !== 1 ? 's' : ''}
                </p>
                {upcomingBookings.length > 0 && (
                  <div className="space-y-1">
                    {upcomingBookings.slice(0, 3).map((b) => (
                      <p key={b.entitlement_id} className="text-sm text-muted-foreground">
                        {b.details?.booking_reference || 'Room'} — {b.period_start && format(new Date(b.period_start), 'MMM d, yyyy')}
                      </p>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" asChild>
                  <Link to="/app/bookings" className="gap-2">
                    View All <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild>
                  <Link to="/book" className="gap-2">
                    Book a Space
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Last Payment Summary - cross-service */}
        {lastPayment && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Payment</p>
                    <p className="font-semibold">
                      ₦{Number(lastPayment.amount).toLocaleString()} · {format(new Date(lastPayment.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/app/billing" className="gap-1.5">
                    View All Payments <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Digital Tools Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            <Briefcase className="h-5 w-5 text-primary" />
            Digital Tools
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(Object.entries(toolDefinitions) as [ToolId, typeof toolDefinitions[ToolId]][]).map(
              ([toolId, tool]) => {
                const accessible = hasToolAccess(toolId);
                return (
                  <Card key={toolId} className={!accessible ? 'opacity-75' : ''}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${accessible ? 'bg-primary/10' : 'bg-muted'}`}>
                            <tool.icon className={`h-5 w-5 ${accessible ? 'text-primary' : 'text-muted-foreground'}`} />
                          </div>
                          <div>
                            <p className="font-medium flex items-center gap-1.5">
                              {tool.name}
                              {!accessible && <Lock className="h-3.5 w-3.5 text-muted-foreground" />}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {tool.requiredPlan === 'premium' && <Crown className="h-3 w-3 inline mr-1 text-primary" />}
                              {tool.requiredPlan === 'standard' && <Zap className="h-3 w-3 inline mr-1 text-accent-foreground" />}
                              Requires {tool.requiredPlan}
                            </p>
                          </div>
                        </div>
                        <Badge variant={accessible ? 'default' : 'outline'}>
                          {accessible ? 'Active' : 'Locked'}
                        </Badge>
                      </div>
                      <div className="mt-4">
                        {accessible ? (
                          <Button variant="outline" size="sm" className="w-full" asChild>
                            <Link to={`/app/tools/${toolId}`}>
                              Open Tool <ArrowRight className="h-3.5 w-3.5 ml-1" />
                            </Link>
                          </Button>
                        ) : (
                          <Button variant="outline" size="sm" className="w-full" asChild>
                            <Link to="/app/subscription">
                              <Crown className="h-3.5 w-3.5 mr-1" /> Upgrade
                            </Link>
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              }
            )}
          </div>
        </div>

        {/* Training & Development */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              Training & Development
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">Professional development courses and certifications</p>
              <Button variant="outline" asChild>
                <Link to="/app/learn" className="gap-2">
                  Browse Courses <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recruitment */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserSearch className="h-5 w-5 text-primary" />
              Recruitment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground">Find and assess top talent for your team</p>
              <Button variant="outline" asChild>
                <Link to="/app/tools/assessments/recruitment" className="gap-2">
                  Start Recruiting <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default MyServicesHubPage;
