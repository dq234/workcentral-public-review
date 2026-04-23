// UX-JOURNEY: virtual_office (long_term)
// Added: PortalVariantHeader, OnboardingChecklist, SupportCTA

import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, Mail, Phone, MapPin, Clock, Package, FileText, Calendar, Eye, Archive, Send, Loader2 } from 'lucide-react';
import { useRealVirtualOffice } from '@/hooks/useRealVirtualOffice';
import { formatDistance, addDays } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { locationHubs } from '@/data/locations';
import { PortalVariantHeader } from '@/components/portal/PortalVariantHeader';
import { OnboardingChecklist } from '@/components/onboarding';
import { SupportCTA } from '@/components/ux';

const VirtualOfficePageReal: React.FC = () => {
  const navigate = useNavigate();
  const { 
    virtualOffice, 
    loading, 
    error, 
    forwardMail, 
    archiveMail, 
    viewMail 
  } = useRealVirtualOffice();

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Virtual Office Services</h1>
            <p className="text-muted-foreground">Loading your virtual office data...</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Virtual Office Services</h1>
            <p className="text-muted-foreground text-red-500">Error loading virtual office data</p>
          </div>
        </div>
        <Card>
          <CardContent className="p-6">
            <p className="text-center text-muted-foreground">{error.message}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-4 mx-auto block"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!virtualOffice) {
    return (
      <>
        <Helmet>
          <title>Virtual Office | WorkCentral</title>
          <meta name="description" content="Set up your virtual office services" />
        </Helmet>
        
        <div className="container mx-auto p-6 space-y-6">
          <div className="flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Virtual Office Services</h1>
              <p className="text-muted-foreground">
                Professional business address and office services
              </p>
            </div>
          </div>
          
          <Card>
            <CardContent className="p-12 text-center">
              <Building2 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Virtual Office Found</h3>
              <p className="text-muted-foreground mb-6">
                You don't have a virtual office service set up yet. Get started with a professional business address and premium services.
              </p>
              <Button onClick={() => navigate('/virtual-office')}>
                Set Up Virtual Office
              </Button>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  // Get location details from our data
  const locationHub = virtualOffice.address?.location_hub_id ? 
    locationHubs.find(hub => hub.id === virtualOffice.address?.location_hub_id) : null;

  const displayAddress = virtualOffice.address ? 
    `${virtualOffice.address.street}, ${virtualOffice.address.city}, ${virtualOffice.address.state}` :
    locationHub?.address || 'Address not set';

  const getPlanDisplayName = (plan: string) => {
    switch (plan) {
      case 'basic': return 'Basic Plan';
      case 'standard': return 'Standard Plan';
      case 'premium': return 'Premium Plan';
      default: return 'Unknown Plan';
    }
  };

  const formatMailType = (type: string) => {
    switch (type) {
      case 'letter': return 'Letter';
      case 'package': return 'Package';
      case 'document': return 'Document';
      default: return type;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'destructive';
      case 'viewed': return 'secondary';
      case 'forwarded': return 'default';
      case 'archived': return 'outline';
      default: return 'secondary';
    }
  };

  const handleViewMail = async (mailId: string) => {
    await viewMail(mailId);
  };

  const handleForwardMail = async (mailId: string) => {
    const address = prompt('Enter forwarding address:');
    if (address) {
      await forwardMail(mailId, address);
    }
  };

  const handleArchiveMail = async (mailId: string) => {
    if (confirm('Are you sure you want to archive this mail item?')) {
      await archiveMail(mailId);
    }
  };

  // Build onboarding checklist items
  const checklistItems = [
    {
      id: 'subscription',
      label: 'Active Subscription',
      status: virtualOffice.subscription?.status === 'active' ? 'complete' as const : 'pending' as const,
      description: 'Your virtual office plan is active'
    },
    {
      id: 'address',
      label: 'Business Address Set',
      status: virtualOffice.address ? 'complete' as const : 'pending' as const,
      actionLabel: 'Set Address',
      href: `/app/virtual-office-management/${virtualOffice.id}`
    },
    {
      id: 'mail-handling',
      label: 'Mail Handling Configured',
      status: virtualOffice.mail_handling ? 'complete' as const : 'pending' as const,
      description: 'Set up mail forwarding preferences'
    }
  ];

  const renewalDate = virtualOffice.subscription?.next_billing_date 
    ? new Date(virtualOffice.subscription.next_billing_date) 
    : addDays(new Date(), 30);

  return (
    <>
      <Helmet>
        <title>Virtual Office | WorkCentral</title>
        <meta name="description" content="Manage your virtual office services" />
      </Helmet>
      
      <div className="container mx-auto p-6 space-y-6">
        {/* UX-JOURNEY: Long-term Portal Variant Header */}
        <PortalVariantHeader
          variant="long_term"
          title="Virtual Office Dashboard"
          subtitle={`${getPlanDisplayName(virtualOffice.plan)} • ${displayAddress}`}
          renewalDueDate={renewalDate}
          billingStatus={virtualOffice.subscription?.status === 'active' ? 'current' : 'pending'}
          pendingMailItems={virtualOffice.mailStats.newItems}
          primaryAction={{
            label: 'Manage Subscription',
            href: `/app/virtual-office-management/${virtualOffice.id}`
          }}
          secondaryActions={[
            { label: 'View Mail', href: '#mail-section' }
          ]}
        />
        
        {/* UX-JOURNEY: Onboarding Checklist for new subscribers */}
        {checklistItems.some(item => item.status !== 'complete') && (
          <OnboardingChecklist
            variant="virtual_office"
            items={checklistItems}
            compact={false}
          />
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {/* Current Virtual Office */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Current Virtual Office
                <Badge variant={virtualOffice.subscription?.status === 'active' ? 'default' : 'secondary'}>
                  {virtualOffice.subscription?.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-1" />
                <div>
                  <p className="font-medium">{getPlanDisplayName(virtualOffice.plan)}</p>
                  <p className="text-sm text-muted-foreground">
                    {displayAddress}
                  </p>
                  {locationHub && (
                    <p className="text-xs text-muted-foreground mt-1">
                      {locationHub.operatingHours}
                    </p>
                  )}
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-primary" />
                  <span className="text-sm">
                    Mail handling {virtualOffice.mail_handling ? 'included' : 'not included'}
                  </span>
                </div>
                {virtualOffice.phone_service && virtualOffice.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-primary" />
                    <span className="text-sm">{virtualOffice.phone.phone_number}</span>
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-primary" />
                  <span className="text-sm">
                    Reception services {virtualOffice.reception_service ? 'included' : 'not included'}
                  </span>
                </div>
              </div>
              
              <Button 
                className="w-full" 
                onClick={() => navigate(`/app/virtual-office-management/${virtualOffice.id}`)}
              >
                Manage Services
              </Button>
            </CardContent>
          </Card>
          
          {/* Mail & Package Management */}
          <Card>
            <CardHeader>
              <CardTitle>Mail & Package Management</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">New mail items</span>
                <Badge variant="outline">{virtualOffice.mailStats.newItems} items</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Total items</span>
                <Badge variant="outline">{virtualOffice.mailStats.totalItems} items</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Forwarded items</span>
                <Badge variant="outline">{virtualOffice.mailStats.forwardedItems} items</Badge>
              </div>
              <Button variant="outline" className="w-full">
                View All Mail
              </Button>
            </CardContent>
          </Card>
          
          {/* Recent Mail Items */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Recent Mail Items</CardTitle>
            </CardHeader>
            <CardContent>
              {virtualOffice.mail.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No mail items yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {virtualOffice.mail.slice(0, 5).map((mail) => (
                    <div key={mail.id} className="p-4 border rounded-lg bg-card">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            {mail.mail_type === 'package' ? (
                              <Package className="h-4 w-4 text-primary" />
                            ) : mail.mail_type === 'document' ? (
                              <FileText className="h-4 w-4 text-primary" />
                            ) : (
                              <Mail className="h-4 w-4 text-primary" />
                            )}
                            <span className="font-medium text-sm">{formatMailType(mail.mail_type)} from {mail.sender}</span>
                            <Badge variant={getStatusColor(mail.status)}>
                              {mail.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{mail.description}</p>
                          <p className="text-xs text-muted-foreground">
                            Received {formatDistance(new Date(mail.received_date), new Date(), { addSuffix: true })}
                          </p>
                          {mail.forwarding_address && (
                            <p className="text-xs text-muted-foreground">
                              Forwarded to: {mail.forwarding_address}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 ml-4">
                          {mail.status === 'new' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewMail(mail.id)}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                          )}
                          {(mail.status === 'new' || mail.status === 'viewed') && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleForwardMail(mail.id)}
                            >
                              <Send className="h-3 w-3" />
                            </Button>
                          )}
                          {mail.status !== 'archived' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleArchiveMail(mail.id)}
                            >
                              <Archive className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Available Services */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Available Services</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Meeting Rooms</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Book professional meeting spaces by the hour
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    Book Now
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Business Phone</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Professional phone answering service
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    disabled={!virtualOffice.phone_service}
                  >
                    {virtualOffice.phone_service ? 'Manage' : 'Upgrade to Add'}
                  </Button>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Coworking Access</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Access to shared workspace areas
                  </p>
                  <Button size="sm" variant="outline" className="w-full">
                    View Plans
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* UX-JOURNEY: Support CTA - no dead ends */}
        <SupportCTA 
          contextLabel="my virtual office subscription"
          routeSource="/app/virtual-office"
        />
      </div>
    </>
  );
};

export default VirtualOfficePageReal;