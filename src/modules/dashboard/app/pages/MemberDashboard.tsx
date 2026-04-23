import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { MemberAccessCard } from '../components/member/MemberAccessCard';
import { MemberBookingsCard } from '../components/member/MemberBookingsCard';
import { MemberVirtualOfficeCard } from '../components/member/MemberVirtualOfficeCard';
import { MemberServicesOverviewCard } from '../components/member/MemberServicesOverviewCard';
import { MemberSupportCard } from '../components/member/MemberSupportCard';
import { OrganizationSwitcher } from '../components/member/OrganizationSwitcher';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Link } from 'react-router-dom';
import { CalendarPlus, Building2, AlertCircle, LayoutDashboard, Wifi, Briefcase, Calendar, CreditCard } from 'lucide-react';
import { useRolePrompt } from '@/hooks/useRolePrompt';
import { useBookingHistory } from '@/hooks/useBookingHistory';
import { useUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';

const MemberDashboard: React.FC = () => {
  const { user } = useAuth();
  const { activeWorkspace, workspaces } = useWorkspace();

  const hasActivity = !!(activeWorkspace);
  const dashboardPrompt = useRolePrompt({
    module: 'dashboard',
    state: hasActivity ? 'live' : 'empty',
    crossSell: !hasActivity,
  });

  const firstName = user?.user_metadata?.first_name || 
                   user?.user_metadata?.name?.split(' ')[0] || 
                   'Member';

  const { history } = useBookingHistory();
  const unpaidCount = React.useMemo(() => {
    return (history || []).filter(b => 
      b.status === 'pending_payment' || 
      (b.status !== 'cancelled' && b.amount > 0 && b.status === 'pending')
    ).length;
  }, [history]);

  // Get entitlements for KPI stats
  const { summary } = useUserServiceEntitlements();

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const upcomingBookingsCount = (history || []).filter(b => 
    b.status !== 'cancelled' && new Date(b.date) > new Date()
  ).length;

  return (
    <>
      <Helmet>
        <title>My Dashboard | WorkCentral</title>
        <meta name="description" content="Your WorkCentral member dashboard - access, bookings, and services" />
      </Helmet>

      <div className="space-y-6">
        {/* Gradient Hero Header */}
        <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-primary/10 via-secondary/5 to-background p-6 backdrop-blur-sm shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-primary/10 border border-primary/20">
                <LayoutDashboard className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                    {getGreeting()}, {firstName}!
                  </h1>
                  <Badge variant="secondary" className="gap-1">
                    <Wifi className="h-3 w-3" />
                    Member
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  {dashboardPrompt.body}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <OrganizationSwitcher />
              <Button asChild>
                <Link to="/book" className="gap-2">
                  <CalendarPlus className="h-4 w-4" />
                  <span className="hidden sm:inline">Book a Space</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Active Organization Context */}
        {activeWorkspace && workspaces && workspaces.length > 1 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Building2 className="h-4 w-4" />
            <span>Viewing as:</span>
            <Badge variant="secondary">{activeWorkspace.name}</Badge>
          </div>
        )}

        {/* KPI Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{summary?.totalActive || 0}</p>
                <p className="text-sm text-muted-foreground">Active Services</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-secondary/10">
                <Calendar className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{upcomingBookingsCount}</p>
                <p className="text-sm text-muted-foreground">Upcoming Bookings</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${unpaidCount > 0 ? 'bg-destructive/10' : 'bg-muted'}`}>
                <CreditCard className={`h-5 w-5 ${unpaidCount > 0 ? 'text-destructive' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{unpaidCount}</p>
                <p className="text-sm text-muted-foreground">Pending Payments</p>
              </div>
            </div>
          </div>
        </div>

        {/* Unpaid Alert */}
        {unpaidCount > 0 && (
          <Alert variant="destructive" className="border-destructive/50 bg-destructive/5">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription className="flex items-center justify-between">
              <span>You have {unpaidCount} booking{unpaidCount > 1 ? 's' : ''} awaiting payment.</span>
              <Button variant="outline" size="sm" asChild>
                <Link to="/app/billing">View Billing</Link>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Main Dashboard Grid - Glassmorphism containers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-1 shadow-sm">
            <MemberAccessCard />
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-1 shadow-sm">
            <MemberBookingsCard />
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-1 shadow-sm">
            <MemberServicesOverviewCard />
          </div>
          <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-1 shadow-sm">
            <MemberVirtualOfficeCard />
          </div>
          <div className="lg:col-span-2 rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-1 shadow-sm">
            <MemberSupportCard />
          </div>
        </div>
      </div>
    </>
  );
};

export default MemberDashboard;
