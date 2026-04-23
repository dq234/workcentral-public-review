/**
 * Coworking Member Dashboard
 * Route: /app/coworking
 * Shows active access, entitlements, invoices, and QR code
 */

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Building2, 
  Calendar, 
  Clock, 
  Coffee, 
  Crown,
  Download,
  FileText,
  Loader2,
  MapPin,
  Plus,
  QrCode,
  RefreshCcw,
  Sparkles,
  Star,
  Users,
  Wifi
} from 'lucide-react';
import { useCoworkingAccess, type CoworkingEntitlement } from '@/hooks/coworking/useCoworkingAccess';
import { useAuth } from '@/hooks/useAuth';
import { formatNaira } from '@/hooks/coworking/useCoworkingPricing';

const EntitlementBadge = ({ 
  active, 
  label, 
  icon: Icon 
}: { 
  active: boolean; 
  label: string; 
  icon: React.ElementType 
}) => (
  <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${
    active ? 'bg-secondary/20 text-secondary-foreground' : 'bg-muted text-muted-foreground'
  }`}>
    <Icon className="h-4 w-4" />
    <span>{label}</span>
    {active && <Badge variant="secondary" className="ml-auto text-xs">Active</Badge>}
  </div>
);

const EntitlementsCard = ({ entitlements }: { entitlements: CoworkingEntitlement | null }) => {
  if (!entitlements) return null;

  return (
    <Card className="premium-card border-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Your Benefits
        </CardTitle>
        <CardDescription>Active entitlements with your current access</CardDescription>
      </CardHeader>
      <CardContent className="grid sm:grid-cols-2 gap-3">
        <EntitlementBadge active={entitlements.desk_access} label="Hot Desk Access" icon={Building2} />
        <EntitlementBadge active={entitlements.business_hours_access} label="Business Hours (8am-6pm)" icon={Clock} />
        <EntitlementBadge active={entitlements.extended_hours_access} label="Extended Hours" icon={Clock} />
        <EntitlementBadge active={entitlements.refreshment_included} label="Refreshments" icon={Coffee} />
        <EntitlementBadge active={entitlements.premium_area_access} label="Premium Area" icon={Crown} />
        <EntitlementBadge active={entitlements.weekend_access} label="Weekend Access" icon={Calendar} />
        <EntitlementBadge active={entitlements.community_events_access} label="Community Events" icon={Users} />
        <EntitlementBadge active={entitlements.partner_perks_access} label="Partner Perks" icon={Star} />
        
        {entitlements.monthly_meeting_room_hours > 0 && (
          <div className="sm:col-span-2 flex items-center gap-2 p-3 bg-primary/10 rounded-lg">
            <Clock className="h-4 w-4 text-primary" />
            <span className="text-sm">
              <strong>{entitlements.monthly_meeting_room_hours}</strong> meeting room hours/month
            </span>
          </div>
        )}
        
        {entitlements.printing_credits > 0 && (
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <FileText className="h-4 w-4" />
            <span className="text-sm">
              <strong>{entitlements.printing_credits}</strong> printing credits
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const AccessQRCard = ({ accessId, locationName }: { accessId: string; locationName: string }) => (
  <Card className="premium-card border-0">
    <CardHeader className="text-center">
      <CardTitle className="flex items-center justify-center gap-2">
        <QrCode className="h-5 w-5 text-primary" />
        Check-in Code
      </CardTitle>
      <CardDescription>{locationName}</CardDescription>
    </CardHeader>
    <CardContent className="flex flex-col items-center">
      <div className="w-40 h-40 bg-gradient-to-br from-muted to-muted/50 rounded-xl flex items-center justify-center mb-4 border-2 border-dashed border-muted-foreground/20">
        <QrCode className="h-20 w-20 text-muted-foreground/50" />
      </div>
      <p className="text-xs text-muted-foreground text-center mb-2">
        Scan at reception for check-in
      </p>
      <code className="text-xs font-mono bg-muted px-2 py-1 rounded">
        {accessId.slice(0, 8).toUpperCase()}
      </code>
    </CardContent>
  </Card>
);

const InvoiceRow = ({ invoice }: { invoice: any }) => (
  <div className="flex items-center justify-between py-3 border-b last:border-b-0">
    <div>
      <p className="font-medium">{invoice.invoice_number}</p>
      <p className="text-sm text-muted-foreground">{invoice.description || 'Coworking Access'}</p>
    </div>
    <div className="text-right">
      <p className="font-medium">{formatNaira(invoice.amount)}</p>
      <Badge 
        variant={invoice.status === 'paid' ? 'secondary' : 'outline'}
        className="text-xs"
      >
        {invoice.status}
      </Badge>
    </div>
  </div>
);

const CoworkingMemberDashboard: React.FC = () => {
  const { user } = useAuth();
  const { 
    hasActiveAccess, 
    activeMembership, 
    activePass, 
    currentEntitlements,
    invoices,
    isLoading,
    refetch 
  } = useCoworkingAccess();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-NG', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const currentAccess = activeMembership || activePass;
  const accessType = activeMembership ? 'Membership' : (activePass ? 'Pass' : null);
  const validUntil = activeMembership?.current_period_end || activePass?.end_at;
  const locationName = (activeMembership?.location as any)?.name || (activePass?.location as any)?.name || 'Workcentral Hub';

  return (
    <>
      <Helmet>
        <title>My Coworking | WorkCentral</title>
        <meta name="description" content="Manage your coworking access, view entitlements and invoices" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">My Coworking</h1>
            <p className="text-muted-foreground">Manage your access and benefits</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => refetch()}>
              <RefreshCcw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Link to="/services/coworking">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Get Access
              </Button>
            </Link>
          </div>
        </div>

        {/* Profile completion alert */}
        {user && !user.user_metadata?.full_name && (
          <Alert>
            <Users className="h-4 w-4" />
            <AlertTitle>Complete Your Profile</AlertTitle>
            <AlertDescription>
              Complete your community profile to connect with other members and get the most out of your coworking experience.
              <Link to="/app/profile" className="text-primary hover:underline ml-1">
                Complete profile →
              </Link>
            </AlertDescription>
          </Alert>
        )}

        {/* No active access state */}
        {!hasActiveAccess && (
          <Card className="premium-card border-0 text-center py-12">
            <CardContent>
              <Building2 className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h2 className="text-xl font-bold mb-2">No Active Access</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                You don't have an active coworking pass or membership. 
                Get access to our premium workspaces and community.
              </p>
              <Link to="/services/coworking">
                <Button size="lg">
                  <Plus className="h-4 w-4 mr-2" />
                  Get Coworking Access
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Active access display */}
        {hasActiveAccess && currentAccess && (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Main access card */}
            <Card className="md:col-span-2 premium-card border-0 overflow-hidden">
              <div className="bg-gradient-to-r from-primary/20 to-secondary/20 p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="secondary" className="mb-2">
                      {accessType}
                    </Badge>
                    <h2 className="text-2xl font-bold">
                      {activeMembership ? 'Monthly Membership' : activePass?.pass_type?.name}
                    </h2>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{locationName}</span>
                    </div>
                  </div>
                  <Badge className="bg-secondary text-secondary-foreground">
                    Active
                  </Badge>
                </div>
              </div>
              
              <CardContent className="p-6">
                <div className="grid sm:grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2 text-muted-foreground mb-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">Valid Until</span>
                    </div>
                    <p className="font-semibold">{validUntil && formatDate(validUntil)}</p>
                  </div>
                  
                  {activeMembership && (
                    <div className="p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2 text-muted-foreground mb-1">
                        <RefreshCcw className="h-4 w-4" />
                        <span className="text-sm">Renewal</span>
                      </div>
                      <p className="font-semibold capitalize">
                        {activeMembership.renewal_mode || 'Manual'}
                      </p>
                    </div>
                  )}
                </div>

                <Separator className="my-4" />

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Wifi className="h-4 w-4" />
                    <span>High-speed WiFi</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Coffee className="h-4 w-4" />
                    <span>Kitchen Access</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    <span>Community</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* QR Code card */}
            <AccessQRCard 
              accessId={currentAccess.id} 
              locationName={locationName} 
            />
          </div>
        )}

        {/* Entitlements */}
        {currentEntitlements && (
          <EntitlementsCard entitlements={currentEntitlements} />
        )}

        {/* Tabs for invoices and history */}
        <Tabs defaultValue="invoices" className="w-full">
          <TabsList>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
          </TabsList>
          
          <TabsContent value="invoices" className="mt-4">
            <Card className="premium-card border-0">
              <CardHeader>
                <CardTitle>Invoice History</CardTitle>
                <CardDescription>Your coworking invoices and receipts</CardDescription>
              </CardHeader>
              <CardContent>
                {invoices.length === 0 ? (
                  <p className="text-center py-8 text-muted-foreground">
                    No invoices yet
                  </p>
                ) : (
                  <div className="divide-y">
                    {invoices.slice(0, 10).map((invoice) => (
                      <InvoiceRow key={invoice.id} invoice={invoice} />
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="community" className="mt-4">
            <Card className="premium-card border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Community Access
                </CardTitle>
                <CardDescription>Connect with fellow members</CardDescription>
              </CardHeader>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground mb-4">
                  Your access includes community features and events.
                </p>
                <div className="flex gap-2 justify-center">
                  <Link to="/app/community">
                    <Button variant="outline">
                      <Users className="h-4 w-4 mr-2" />
                      View Community
                    </Button>
                  </Link>
                  <Link to="/app/calendar">
                    <Button variant="outline">
                      <Calendar className="h-4 w-4 mr-2" />
                      View Events
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default CoworkingMemberDashboard;
