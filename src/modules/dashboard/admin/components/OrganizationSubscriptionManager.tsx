import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, Calendar, TrendingUp, AlertTriangle, Check, Users, Building } from 'lucide-react';
import { useCompanySubscriptionData } from '@/hooks/subscription/useCompanySubscriptionData';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';

interface OrganizationSubscriptionManagerProps {
  className?: string;
}

export const OrganizationSubscriptionManager: React.FC<OrganizationSubscriptionManagerProps> = ({ className }) => {
  const { subscription, seatAssignments, serviceEntitlements, loading, error } = useCompanySubscriptionData();
  const navigate = useNavigate();
  const { toast } = useToast();

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Organization Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-20 bg-muted rounded-lg"></div>
            <div className="h-32 bg-muted rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            Organization Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <AlertTriangle className="h-12 w-12 mx-auto text-destructive mb-3" />
            <p className="text-destructive">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="mt-3">
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const subscriptionData = subscription ? {
    plan: subscription.plan?.name || 'Organization Plan',
    status: subscription.status,
    amount: subscription.plan?.base_price || 0,
    billingCycle: 'monthly',
    nextBilling: new Date(subscription.current_period_end).toLocaleDateString(),
    totalSeats: subscription.plan?.max_seats || 0,
    usedSeats: seatAssignments?.length || 0,
    availableSeats: (subscription.plan?.max_seats || 0) - (seatAssignments?.length || 0)
  } : {
    plan: 'No Organization Plan',
    status: 'inactive' as const,
    amount: 0,
    billingCycle: 'monthly',
    nextBilling: 'N/A',
    totalSeats: 0,
    usedSeats: 0,
    availableSeats: 0
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'expired':
      case 'canceled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'past_due':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const seatUtilization = subscriptionData.totalSeats > 0 ? 
    (subscriptionData.usedSeats / subscriptionData.totalSeats) * 100 : 0;

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2">
          <Building className="h-5 w-5" />
          Organization Subscription
        </CardTitle>
        <Button 
          size="sm" 
          variant="outline"
          onClick={() => navigate('/app/admin/billing')}
        >
          Manage Billing
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Plan Overview */}
        <div className="p-4 border rounded-lg">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="font-semibold text-lg">{subscriptionData.plan}</h3>
              <p className="text-sm text-muted-foreground">
                ${subscriptionData.amount}/{subscriptionData.billingCycle}
              </p>
            </div>
            <Badge className={getStatusColor(subscriptionData.status)}>
              {subscriptionData.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>Next billing: {subscriptionData.nextBilling}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>{subscriptionData.usedSeats}/{subscriptionData.totalSeats} seats used</span>
            </div>
          </div>
        </div>

        {/* Seat Management */}
        <div className="space-y-3">
          <h4 className="font-medium">Seat Utilization</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Seats Used</span>
              <span className="font-medium">{subscriptionData.usedSeats} of {subscriptionData.totalSeats}</span>
            </div>
            <Progress value={seatUtilization} className="h-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{subscriptionData.availableSeats} seats available</span>
              <span>{Math.round(seatUtilization)}% utilized</span>
            </div>
          </div>
          
          {seatUtilization > 90 && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <p className="text-sm text-yellow-800">
                  Running low on seats. Consider upgrading your plan.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Service Entitlements */}
        <div className="space-y-3">
          <h4 className="font-medium">Service Access</h4>
          <div className="grid grid-cols-1 gap-2">
            {serviceEntitlements && serviceEntitlements.length > 0 ? (
              serviceEntitlements.slice(0, 5).map((entitlement, index) => (
                <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                  <div className="flex items-center gap-2">
                    <Check className="h-3 w-3 text-green-500" />
                    <span className="text-sm">{entitlement.service_type}</span>
                  </div>
                  {entitlement.quota_limit && (
                    <span className="text-xs text-muted-foreground">
                      {entitlement.quota_used || 0}/{entitlement.quota_limit}
                    </span>
                  )}
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No active service entitlements</p>
            )}
          </div>
        </div>

        {/* Management Actions */}
        <div className="flex flex-wrap gap-2 pt-4 border-t">
          <Button 
            size="sm" 
            onClick={() => navigate('/app/admin/user-management')}
          >
            Manage Users
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => navigate('/app/admin/billing')}
          >
            Billing History
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              toast({
                title: "Upgrade Plan",
                description: "Redirecting to billing management...",
              });
              navigate('/app/admin/billing');
            }}
          >
            Upgrade Plan
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default OrganizationSubscriptionManager;