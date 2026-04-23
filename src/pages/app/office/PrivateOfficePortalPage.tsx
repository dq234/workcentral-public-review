import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Calendar, FileText, MessageCircle, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useOfficeSuiteLeases } from '@/hooks/useOfficeSuiteLeases';
import { useJourneyOnboarding } from '@/hooks/onboarding/useJourneyOnboarding';
import { PortalVariantHeader } from '@/components/portal/PortalVariantHeader';
import { OnboardingChecklist, ChecklistItem } from '@/components/onboarding/OnboardingChecklist';
import { SupportCTA } from '@/components/ux/SupportCTA';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { format } from 'date-fns';

// UX-JOURNEY: private_office (long_term)
// Added: Dedicated tenant portal with onboarding checklist and lease management

const PRIVATE_OFFICE_CHECKLIST_ITEMS = [
  { id: 'review_lease', title: 'Review lease documents', description: 'Access your lease agreement and house rules.', required: true },
  { id: 'confirm_payment', title: 'Confirm invoice/payment status', description: 'Ensure deposit and first rent are settled.', required: true },
  { id: 'schedule_move_in', title: 'Schedule move-in', description: 'Get access instructions and move-in checklist.', required: true },
  { id: 'maintenance_request', title: 'Know how to request maintenance', description: 'Submit issues from your portal anytime.', required: false },
];

const PrivateOfficePortalPage: React.FC = () => {
  const { user } = useAuth();
  const { leases, holds, loading, error, getActiveLeases } = useOfficeSuiteLeases();

  const activeLeases = getActiveLeases();
  const hasLeases = activeLeases.length > 0;

  // Get renewal info from first active lease for header metrics
  const primaryLease = activeLeases[0];
  const renewalDueDate = primaryLease?.renewal_deadline ? new Date(primaryLease.renewal_deadline) : null;

  // Onboarding hook - persisted per user
  const onboarding = useJourneyOnboarding({
    variant: 'private_office',
    userId: user?.id,
    workspaceId: undefined,
    resourceId: 'office_portal',
    items: PRIVATE_OFFICE_CHECKLIST_ITEMS,
  });

  // Map onboarding items to checklist format
  const checklistItems: ChecklistItem[] = onboarding.items.map(item => ({
    id: item.id,
    label: item.title,
    description: item.description,
    status: item.completed ? 'complete' : 'pending',
    onAction: () => onboarding.toggleCompleted(item.id),
    optional: !item.required,
  }));

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 space-y-6">
        <Alert variant="destructive">
          <AlertDescription>
            Unable to load your office data. Please try again later.
          </AlertDescription>
        </Alert>
        <SupportCTA variant="inline" contextLabel="my private office" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-5xl mx-auto">
      {/* Portal Header */}
      <PortalVariantHeader
        variant="long_term"
        title="My Private Office"
        subtitle={hasLeases 
          ? `Managing ${activeLeases.length} active suite${activeLeases.length > 1 ? 's' : ''}`
          : "Your dedicated workspace management portal"
        }
        renewalDueDate={renewalDueDate}
        billingStatus={primaryLease ? 'current' : undefined}
        primaryAction={hasLeases ? {
          label: 'View Billing',
          href: '/app/billing',
        } : {
          label: 'Browse Suites',
          href: '/app/office-suites',
        }}
        secondaryActions={hasLeases ? [{
          label: 'Request Maintenance',
          href: '/app/maintenance',
        }] : []}
      />

      {/* Onboarding Checklist - show if not complete and not dismissed */}
      {!onboarding.isComplete && !onboarding.dismissed && hasLeases && (
        <OnboardingChecklist
          variant="private_office"
          items={checklistItems}
          title="Getting Started with Your Suite"
        />
      )}

      {/* Active Leases Section */}
      {hasLeases ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Your Suites
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {activeLeases.map(lease => (
              <Card key={lease.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">
                        {lease.suite?.name || `Suite ${lease.suite_resource_id.slice(0, 8)}`}
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Lease #{lease.id.slice(0, 8).toUpperCase()}
                      </CardDescription>
                    </div>
                    <Badge variant={lease.status === 'ACTIVE' ? 'default' : 'secondary'}>
                      {lease.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground text-xs">Start Date</p>
                      <p className="font-medium">{format(new Date(lease.start_date), 'MMM d, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">End Date</p>
                      <p className="font-medium">{format(new Date(lease.end_date), 'MMM d, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Monthly Rent</p>
                      <p className="font-medium">₦{lease.monthly_rent?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs">Renewal Due</p>
                      <p className="font-medium">{format(new Date(lease.renewal_deadline), 'MMM d, yyyy')}</p>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <Link to={`/app/billing`}>
                        <FileText className="h-3 w-3 mr-1" />
                        Invoices
                      </Link>
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1" asChild>
                      <Link to={`/app/maintenance`}>
                        <Calendar className="h-3 w-3 mr-1" />
                        Maintenance
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        // Empty State - No Active Leases
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Building2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Active Private Office Lease</h3>
            <p className="text-muted-foreground text-sm max-w-md mb-6">
              You don't have an active private office lease yet. Browse our available suites to find your perfect workspace.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild>
                <Link to="/app/office-suites">
                  Browse Available Suites
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Link>
              </Button>
              <Button variant="outline" asChild>
                <a 
                  href="https://wa.me/2349162157000?text=Hi%2C%20I%27m%20interested%20in%20a%20private%20office"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Chat with Sales
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Pending Holds Section */}
      {holds.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Your Holds</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {holds.map(hold => (
              <Card key={hold.id} className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-900/10">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">Hold #{hold.id.slice(0, 8).toUpperCase()}</CardTitle>
                    <Badge variant="secondary" className="bg-amber-100 text-amber-800">
                      {hold.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="text-muted-foreground">
                    Desired start: {format(new Date(hold.desired_start_date), 'MMM d, yyyy')}
                  </p>
                  <p className="text-muted-foreground">
                    Expires: {format(new Date(hold.hold_expires_at), 'MMM d, yyyy h:mm a')}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Support CTA */}
      <SupportCTA 
        variant="inline" 
        contextLabel="my private office"
        routeSource="/app/office"
      />
    </div>
  );
};

export default PrivateOfficePortalPage;
