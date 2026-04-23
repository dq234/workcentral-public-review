import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Building2, 
  Calendar, 
  CreditCard, 
  RefreshCw, 
  MapPin,
  Clock,
  AlertCircle
} from 'lucide-react';
import { VOSubscription } from '@/hooks/billing/useVOSubscription';
import { format, differenceInDays } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface VOSubscriptionCardProps {
  subscription: VOSubscription | null;
  loading?: boolean;
}

const statusConfig: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline'; color: string }> = {
  active: { label: 'Active', variant: 'default', color: 'text-green-600' },
  pending_payment: { label: 'Pending Payment', variant: 'secondary', color: 'text-amber-600' },
  past_due: { label: 'Past Due', variant: 'destructive', color: 'text-red-600' },
  cancelled: { label: 'Cancelled', variant: 'outline', color: 'text-muted-foreground' },
  expired: { label: 'Expired', variant: 'destructive', color: 'text-red-600' },
  draft: { label: 'Draft', variant: 'outline', color: 'text-muted-foreground' }
};

export const VOSubscriptionCard: React.FC<VOSubscriptionCardProps> = ({ subscription, loading }) => {
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 w-40 bg-muted animate-pulse rounded" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-20 bg-muted animate-pulse rounded-lg" />
            <div className="h-12 bg-muted animate-pulse rounded-lg" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!subscription) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Virtual Office Subscription
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Active Subscription</h3>
          <p className="text-muted-foreground mb-6">
            Get a prestigious Lagos business address for your company.
          </p>
          <Button onClick={() => navigate('/services/virtual-office/subscribe')}>
            Subscribe Now
          </Button>
        </CardContent>
      </Card>
    );
  }

  const status = statusConfig[subscription.status] || statusConfig.active;
  const daysUntilRenewal = subscription.currentPeriodEnd 
    ? differenceInDays(new Date(subscription.currentPeriodEnd), new Date())
    : null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Virtual Office Subscription
          </CardTitle>
          <Badge variant={status.variant}>{status.label}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Plan Info */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-bold">{subscription.plan.name}</h3>
            <p className="text-sm text-muted-foreground capitalize">
              {subscription.billingCycle.name} billing
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <RefreshCw className="h-3 w-3" />
              {subscription.autoRenew ? 'Auto-renew' : 'Manual renewal'}
            </div>
          </div>
        </div>

        {/* Address */}
        <div className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
          <MapPin className="h-5 w-5 text-primary mt-0.5" />
          <div>
            <p className="font-medium">Your Business Address</p>
            <p className="text-sm text-muted-foreground">
              {subscription.location.address_line1}<br />
              {subscription.location.city}, {subscription.location.country}
            </p>
          </div>
        </div>

        {/* Renewal Info */}
        {subscription.currentPeriodEnd && (
          <div className="flex items-center justify-between p-3 border rounded-lg">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">
                {subscription.status === 'active' ? 'Renews' : 'Expires'} on{' '}
                {format(new Date(subscription.currentPeriodEnd), 'MMMM d, yyyy')}
              </span>
            </div>
            {daysUntilRenewal !== null && daysUntilRenewal <= 7 && daysUntilRenewal > 0 && (
              <Badge variant="secondary" className="gap-1">
                <Clock className="h-3 w-3" />
                {daysUntilRenewal} days left
              </Badge>
            )}
          </div>
        )}

        {/* Payment Method */}
        {subscription.paymentMethod && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CreditCard className="h-4 w-4" />
            <span className="capitalize">
              Payment method: {subscription.paymentMethod.replace('_', ' ')}
            </span>
          </div>
        )}

        {/* Past Due Warning */}
        {subscription.status === 'past_due' && (
          <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
            <div>
              <p className="font-medium text-red-600">Payment Required</p>
              <p className="text-sm text-red-600/80">
                Your subscription payment failed. Please update your payment method to continue service.
              </p>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => navigate('/app/virtual-office')}
          >
            Manage Subscription
          </Button>
          {subscription.status === 'past_due' && (
            <Button className="flex-1">
              Update Payment
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default VOSubscriptionCard;
