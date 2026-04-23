import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { QrCode, CreditCard, Clock, CheckCircle, XCircle, Building2, Laptop, DoorOpen } from 'lucide-react';
import { useUserServiceEntitlements } from '@/hooks/useUserServiceEntitlements';
import { getServiceTypeLabel } from '@/types/serviceEntitlements';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

const SERVICE_ICONS: Record<string, React.ReactNode> = {
  virtual_office: <Building2 className="h-4 w-4" />,
  coworking: <Laptop className="h-4 w-4" />,
  private_office: <DoorOpen className="h-4 w-4" />,
  private_office_canonical: <DoorOpen className="h-4 w-4" />,
  resource_booking: <Clock className="h-4 w-4" />,
};

export const MemberAccessCard: React.FC = () => {
  const { summary, isLoading } = useUserServiceEntitlements();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            My Access / Pass
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-10 bg-muted rounded w-32"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeServices = summary?.activeServices ?? [];

  // No active services at all
  if (activeServices.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            My Access / Pass
          </CardTitle>
          <CardDescription>
            Your membership access status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <XCircle className="h-8 w-8 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-foreground">No Active Membership</p>
              <p className="text-sm text-muted-foreground mt-1">
                Activate a plan to get access to our spaces and services.
              </p>
            </div>
            <Button asChild>
              <Link to="/app/my-services">
                Activate a Plan
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Find soonest expiring for headline
  const expiringSoon = summary?.expiringSoon ?? [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            My Access / Pass
          </CardTitle>
          <Badge variant="default" className="bg-primary text-primary-foreground">
            <CheckCircle className="h-3 w-3 mr-1" />
            {activeServices.length} Active
          </Badge>
        </div>
        <CardDescription>
          Your membership access status
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Active services list */}
        {activeServices.slice(0, 4).map((svc) => {
          const icon = SERVICE_ICONS[svc.service_type] ?? <CreditCard className="h-4 w-4" />;
          const periodEnd = svc.period_end
            ? format(new Date(svc.period_end), 'MMM d, yyyy')
            : null;

          return (
            <div key={svc.entitlement_id} className="flex items-center gap-3 p-3 border rounded-lg">
              <div className="p-2 bg-primary/10 rounded-lg text-primary">
                {icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">
                  {getServiceTypeLabel(svc.service_type)}
                </p>
                {periodEnd && (
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Valid until {periodEnd}
                  </p>
                )}
              </div>
              <Badge variant="secondary" className="text-xs bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                Active
              </Badge>
            </div>
          );
        })}

        {/* Expiring soon warning */}
        {expiringSoon.length > 0 && (
          <p className="text-xs text-amber-600 dark:text-amber-400">
            ⚠ {expiringSoon.length} service{expiringSoon.length > 1 ? 's' : ''} expiring within 30 days
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild className="flex-1">
            <Link to="/app/my-services">
              Manage Services
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MemberAccessCard;
