/**
 * Coworking Mobile Home
 * Route: /app/coworking
 * Mobile-first dashboard for coworking access
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Building2,
  Calendar,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Coffee,
  Crown,
  FileText,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  RefreshCcw,
  Share2,
  Sparkles,
  Star,
  Users,
  Bell,
  Wifi
} from 'lucide-react';
import { useCoworkingAccess } from '@/hooks/coworking/useCoworkingAccess';
import { useCommunityOnboarding } from '@/hooks/community/useCommunityOnboarding';
import { useNotifications } from '@/hooks/notifications/useNotifications';
import { useAuth } from '@/hooks/useAuth';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';

const LoadingSkeleton = () => (
  <div className="space-y-4 p-4">
    <Skeleton className="h-32 w-full rounded-xl" />
    <div className="flex gap-2">
      <Skeleton className="h-14 flex-1 rounded-xl" />
      <Skeleton className="h-14 flex-1 rounded-xl" />
    </div>
    <Skeleton className="h-24 w-full rounded-xl" />
    <Skeleton className="h-24 w-full rounded-xl" />
  </div>
);

const EntitlementChip = ({ active, label }: { active: boolean; label: string }) => (
  <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
    active ? 'bg-secondary/20 text-secondary-foreground' : 'bg-muted text-muted-foreground'
  }`}>
    {active && <Check className="h-3 w-3" />}
    <span>{label}</span>
  </div>
);

const CoworkingMobileHome: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { 
    hasActiveAccess, 
    activeMembership, 
    activePass, 
    currentEntitlements,
    invoices,
    isLoading: isLoadingAccess,
    refetch: refetchAccess 
  } = useCoworkingAccess();
  
  const { 
    onboarding, 
    completionPercentage, 
    isComplete: onboardingComplete,
    isDismissed,
    isLoading: isLoadingOnboarding 
  } = useCommunityOnboarding();
  
  const { unreadCount } = useNotifications();

  const [entitlementsOpen, setEntitlementsOpen] = React.useState(false);

  if (isLoadingAccess) {
    return (
      <>
        <Helmet>
          <title>My Coworking | WorkCentral</title>
        </Helmet>
        <LoadingSkeleton />
      </>
    );
  }

  const currentAccess = activeMembership || activePass;
  const isMembership = !!activeMembership;
  const validUntil = activeMembership?.current_period_end || activePass?.end_at;
  const locationName = (activeMembership?.location as any)?.name || 
                       (activePass?.location as any)?.name || 
                       'Workcentral Hub';
  const locationId = activeMembership?.location?.id || (activePass?.location as any)?.id;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-NG', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const recentInvoices = invoices.slice(0, 3);
  const showOnboardingPrompt = hasActiveAccess && !onboardingComplete && !isDismissed;

  return (
    <>
      <Helmet>
        <title>My Coworking | WorkCentral</title>
        <meta name="description" content="Your coworking access dashboard" />
      </Helmet>

      <div className="min-h-screen bg-background pb-20">
        {/* Sticky Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold">My Coworking</h1>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" onClick={() => refetchAccess()}>
                <RefreshCcw className="h-4 w-4" />
              </Button>
              <Link to="/app/coworking/notifications">
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-4 w-4 bg-destructive text-destructive-foreground text-xs rounded-full flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* No Active Access */}
          {!hasActiveAccess && (
            <Card className="border-0 shadow-lg bg-gradient-to-br from-muted to-muted/50">
              <CardContent className="py-12 text-center">
                <Building2 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
                <h2 className="text-xl font-bold mb-2">No Active Access</h2>
                <p className="text-muted-foreground mb-6 text-sm">
                  Get access to premium workspaces
                </p>
                <Link to="/services/coworking">
                  <Button size="lg" className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Get Coworking Access
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Active Access Card */}
          {hasActiveAccess && currentAccess && (
            <Card className="border-0 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-primary to-primary/80 p-4 text-primary-foreground">
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="secondary" className="bg-white/20 text-white border-0">
                    {isMembership ? 'Membership' : 'Day Pass'}
                  </Badge>
                  <Badge className="bg-secondary text-secondary-foreground">
                    Active
                  </Badge>
                </div>
                <h2 className="text-lg font-bold mb-1">
                  {isMembership ? 'Monthly Member' : (activePass?.pass_type as any)?.name || 'Access Pass'}
                </h2>
                <div className="flex items-center gap-1 text-sm opacity-90">
                  <MapPin className="h-3 w-3" />
                  <span>{locationName}</span>
                </div>
              </div>
              
              <CardContent className="p-4">
                <div className="flex items-center justify-between py-2 border-b">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>{isMembership ? 'Renews' : 'Expires'}</span>
                  </div>
                  <span className="font-medium text-sm">
                    {validUntil && formatDate(validUntil)}
                  </span>
                </div>

                {/* Entitlements Collapsible */}
                {currentEntitlements && (
                  <Collapsible open={entitlementsOpen} onOpenChange={setEntitlementsOpen}>
                    <CollapsibleTrigger className="flex items-center justify-between w-full py-3">
                      <div className="flex items-center gap-2 text-sm">
                        <Sparkles className="h-4 w-4 text-primary" />
                        <span>Your Benefits</span>
                      </div>
                      <ChevronDown className={`h-4 w-4 transition-transform ${entitlementsOpen ? 'rotate-180' : ''}`} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pb-2">
                      <div className="flex flex-wrap gap-2">
                        <EntitlementChip active={currentEntitlements.desk_access} label="Hot Desk" />
                        <EntitlementChip active={currentEntitlements.business_hours_access} label="9am-6pm" />
                        <EntitlementChip active={currentEntitlements.extended_hours_access} label="Extended" />
                        <EntitlementChip active={currentEntitlements.refreshment_included} label="Refreshments" />
                        <EntitlementChip active={currentEntitlements.premium_area_access} label="Premium" />
                        <EntitlementChip active={currentEntitlements.weekend_access} label="Weekend" />
                        <EntitlementChip active={currentEntitlements.community_events_access} label="Events" />
                        {currentEntitlements.monthly_meeting_room_hours > 0 && (
                          <EntitlementChip active label={`${currentEntitlements.monthly_meeting_room_hours}h Meeting`} />
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}
              </CardContent>
            </Card>
          )}

          {/* Primary CTAs */}
          {hasActiveAccess && (
            <div className="grid grid-cols-2 gap-3">
              <Button 
                size="lg" 
                className="h-14 text-base"
                onClick={() => navigate('/app/coworking/check-in')}
              >
                <QrCode className="h-5 w-5 mr-2" />
                Check In
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="h-14 text-base"
                onClick={() => navigate('/app/coworking/community')}
              >
                <Share2 className="h-5 w-5 mr-2" />
                Invite Friend
              </Button>
            </div>
          )}

          {/* Onboarding Prompt */}
          {showOnboardingPrompt && (
            <Card className="border-0 shadow-md bg-gradient-to-r from-secondary/10 to-primary/10">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    <span className="font-medium">Join the Community</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{completionPercentage}%</span>
                </div>
                <Progress value={completionPercentage} className="h-2 mb-3" />
                <p className="text-sm text-muted-foreground mb-3">
                  Complete your profile to unlock member network & perks
                </p>
                <Link to="/app/coworking/community">
                  <Button variant="secondary" size="sm" className="w-full">
                    Complete Setup
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Community Card */}
          {hasActiveAccess && (
            <Card className="border-0 shadow-md">
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  Community
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/app/community" className="block">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-sm">Member Directory</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
                <Link to="/app/calendar" className="block">
                  <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-secondary/10 rounded-full flex items-center justify-center">
                        <Calendar className="h-4 w-4 text-secondary" />
                      </div>
                      <span className="text-sm">Upcoming Events</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Invoices */}
          <Card className="border-0 shadow-md">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" />
                  Recent Invoices
                </CardTitle>
                <Link to="/app/billing">
                  <Button variant="ghost" size="sm" className="text-xs">
                    View All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentInvoices.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No invoices yet
                </p>
              ) : (
                <div className="space-y-2">
                  {recentInvoices.map((invoice) => (
                    <div key={invoice.id} className="flex items-center justify-between py-2 border-b last:border-b-0">
                      <div>
                        <p className="text-sm font-medium">{invoice.invoice_number}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(invoice.created_at).toLocaleDateString('en-NG')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">{formatNaira(invoice.amount)}</p>
                        <Badge 
                          variant={invoice.status === 'paid' ? 'secondary' : 'outline'}
                          className="text-xs"
                        >
                          {invoice.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upsell Cards */}
          {hasActiveAccess && !isMembership && (
            <Card className="border-0 shadow-md bg-gradient-to-r from-primary/5 to-secondary/5">
              <CardContent className="p-4">
                <div className="flex items-center gap-3 mb-3">
                  <Crown className="h-6 w-6 text-primary" />
                  <div>
                    <h3 className="font-medium">Upgrade to Membership</h3>
                    <p className="text-xs text-muted-foreground">Unlimited access + perks</p>
                  </div>
                </div>
                <Link to="/services/coworking">
                  <Button variant="outline" size="sm" className="w-full">
                    Learn More
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card className="border-0 shadow-md">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Building2 className="h-6 w-6 text-secondary" />
                <div>
                  <h3 className="font-medium">Need Private Space?</h3>
                  <p className="text-xs text-muted-foreground">Explore our private offices</p>
                </div>
              </div>
              <Link to="/services/private-office">
                <Button variant="outline" size="sm" className="w-full">
                  View Offices
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default CoworkingMobileHome;
