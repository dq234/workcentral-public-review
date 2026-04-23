import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Mail, Phone, ArrowRight, Check } from 'lucide-react';
import { useVOSubscription } from '@/hooks/billing/useVOSubscription';
import { useUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';
import { Link } from 'react-router-dom';

export const MemberVirtualOfficeCard: React.FC = () => {
  const { subscription, entitlements, isLoading } = useVOSubscription();
  const { entitlements: serviceEntitlements, isLoading: entitlementsLoading } = useUserServiceEntitlements();

  const activeVOEntitlement = serviceEntitlements.find(
    (ent) => ent.service_type === 'virtual_office' && ['active', 'past_due', 'confirmed'].includes((ent.status || '').toLowerCase())
  );
  const hasVirtualOffice = !!subscription || !!activeVOEntitlement;

  if (isLoading || entitlementsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Virtual Office
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-20 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // No VO subscription
  if (!hasVirtualOffice) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Virtual Office
          </CardTitle>
          <CardDescription>
            Professional business address & services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="font-medium text-foreground">Get a Virtual Office</p>
              <p className="text-sm text-muted-foreground mt-1">
                Professional business address, mail handling, and more.
              </p>
            </div>
            <Button asChild>
              <Link to="/services/virtual-office/subscribe">
                Subscribe Now
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show key entitlements summary
  const keyEntitlements = entitlements.filter(e =>
    ['business_address', 'mail_handling', 'meeting_room_hours', 'phone_number'].includes(e.key)
  ).slice(0, 4);

  const entitlementLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    business_address: { label: 'Business Address', icon: <MapPin className="h-4 w-4" /> },
    mail_handling: { label: 'Mail Handling', icon: <Mail className="h-4 w-4" /> },
    meeting_room_hours: { label: 'Meeting Room Hours', icon: <Building2 className="h-4 w-4" /> },
    phone_number: { label: 'Phone Number', icon: <Phone className="h-4 w-4" /> },
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Virtual Office
          </CardTitle>
          <Badge variant={(subscription?.status || activeVOEntitlement?.status) === 'active' ? 'default' : 'secondary'}>
            {subscription?.status || activeVOEntitlement?.status || 'active'}
          </Badge>
        </div>
        <CardDescription>
          {subscription?.plan?.name || 'Virtual Office Plan'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Location */}
        {subscription?.location && (
          <div className="p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium">{subscription.location.name}</span>
            </div>
            <p className="text-sm text-muted-foreground pl-6">
              {subscription.location.address_line1}, {subscription.location.city}
            </p>
          </div>
        )}

        {/* Key Entitlements */}
        {keyEntitlements.length > 0 && (
          <div className="grid grid-cols-2 gap-2">
            {keyEntitlements.map((ent) => {
              const config = entitlementLabels[ent.key] || { label: ent.key, icon: <Check className="h-4 w-4" /> };
              return (
                <div key={ent.id} className="flex items-center gap-2 text-sm">
                  <div className="p-1 bg-primary/10 rounded text-primary">
                    {config.icon}
                  </div>
                  <span className="text-muted-foreground">{config.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Actions */}
        <Button variant="outline" asChild className="w-full">
          <Link to="/app/virtual-office" className="gap-2">
            Manage Virtual Office
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default MemberVirtualOfficeCard;
