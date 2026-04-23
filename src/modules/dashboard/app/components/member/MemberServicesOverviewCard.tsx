import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Layers, Building2, Users, Monitor, BookOpen, MapPin, ArrowRight, Briefcase } from 'lucide-react';
import { useUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';
import { getServiceTypeLabel } from '@/types/serviceEntitlements';
import { Link } from 'react-router-dom';

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  virtual_office: <Building2 className="h-4 w-4" />,
  private_office: <MapPin className="h-4 w-4" />,
  private_office_canonical: <MapPin className="h-4 w-4" />,
  coworking: <Users className="h-4 w-4" />,
  resource_booking: <BookOpen className="h-4 w-4" />,
};

const SERVICE_ROUTES: Record<string, string> = {
  virtual_office: '/app/virtual-office',
  private_office: '/app/my-services',
  coworking: '/app/my-services',
  resource_booking: '/app/bookings',
};

function getServiceIcon(type: string): React.ReactNode {
  if (type.startsWith('business_tool_')) return <Monitor className="h-4 w-4" />;
  return SERVICE_ICONS[type] || <Briefcase className="h-4 w-4" />;
}

function getStatusVariant(status: string): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status?.toLowerCase()) {
    case 'active': return 'default';
    case 'confirmed': return 'default';
    case 'pending': return 'secondary';
    case 'past_due': return 'destructive';
    default: return 'outline';
  }
}

export const MemberServicesOverviewCard: React.FC = () => {
  const { entitlements, isLoading, summary } = useUserServiceEntitlements();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            My Services
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-12 bg-muted rounded"></div>
            <div className="h-12 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeEntitlements = entitlements.filter(e =>
    ['active', 'confirmed', 'pending', 'past_due'].includes((e.status || '').toLowerCase())
  );

  if (activeEntitlements.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            My Services
          </CardTitle>
          <CardDescription>Your active services & subscriptions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <Layers className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">No Active Services</p>
              <p className="text-sm text-muted-foreground mt-1">
                Explore our workspace solutions and business tools.
              </p>
            </div>
            <Button asChild>
              <Link to="/services">Browse Services</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            My Services
          </CardTitle>
          <Badge variant="secondary">{activeEntitlements.length} active</Badge>
        </div>
        <CardDescription>Your active services & subscriptions</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeEntitlements.map((ent) => (
          <div
            key={ent.entitlement_id}
            className="flex items-center gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              {getServiceIcon(ent.service_type)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{getServiceTypeLabel(ent.service_type)}</p>
              {ent.period_end && (
                <p className="text-xs text-muted-foreground">
                  Renews {new Date(ent.period_end).toLocaleDateString()}
                </p>
              )}
            </div>
            <Badge variant={getStatusVariant(ent.status)}>
              {ent.status}
            </Badge>
          </div>
        ))}

        <Button variant="outline" asChild className="w-full">
          <Link to="/app/my-services" className="gap-2">
            Manage All Services
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default MemberServicesOverviewCard;
