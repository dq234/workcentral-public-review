import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, Calendar, AlertCircle, CheckCircle } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { useNavigate } from 'react-router-dom';

interface PersonalSubscriptionStatusProps {
  className?: string;
}

export const PersonalSubscriptionStatus: React.FC<PersonalSubscriptionStatusProps> = ({ className }) => {
  const { subscription, loading } = useSubscription();
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            My Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const subscriptionData = subscription ? {
    plan: subscription.plan?.name || 'Free Trial',
    status: subscription.status,
    price: subscription.plan?.price || 0,
    billingCycle: subscription.plan?.billing_period || 'monthly',
    nextBilling: new Date(subscription.current_period_end).toLocaleDateString(),
    daysLeft: Math.ceil((new Date(subscription.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    features: subscription.plan?.features || []
  } : {
    plan: 'No Active Plan',
    status: 'inactive' as const,
    price: 0,
    billingCycle: 'monthly',
    nextBilling: 'N/A',
    daysLeft: 0,
    features: []
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'status-indicator active';
      case 'expired':
      case 'canceled':
        return 'status-indicator error';
      case 'past_due':
        return 'status-indicator pending';
      default:
        return 'status-indicator inactive';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const usagePercentage = subscription ? 
    Math.min(((Date.now() - new Date(subscription.current_period_start).getTime()) / 
    (new Date(subscription.current_period_end).getTime() - new Date(subscription.current_period_start).getTime())) * 100, 100) : 0;

  return (
    <Card className="dashboard-card">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            My Subscription
          </CardTitle>
          <p className="text-sm text-muted-foreground">Manage your plan and billing</p>
        </div>
        <Button 
          size="sm" 
          variant="outline"
          className="hover:scale-105 transition-transform"
          onClick={() => navigate('/app/billing')}
        >
          View Details
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Plan Status */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-lg">{subscriptionData.plan}</h3>
            <p className="text-sm text-muted-foreground">
              {subscriptionData.price > 0 ? `$${subscriptionData.price}/${subscriptionData.billingCycle}` : 'Free'}
            </p>
          </div>
          <Badge className={`${getStatusColor(subscriptionData.status)} flex items-center gap-1`}>
            {getStatusIcon(subscriptionData.status)}
            {subscriptionData.status}
          </Badge>
        </div>

        {/* Billing Period Progress */}
        {subscription && subscriptionData.status === 'active' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Billing Period</span>
              <span className="text-muted-foreground">{subscriptionData.daysLeft} days left</span>
            </div>
            <Progress value={usagePercentage} className="h-2" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Started {new Date(subscription.current_period_start).toLocaleDateString()}</span>
              <span>Renews {subscriptionData.nextBilling}</span>
            </div>
          </div>
        )}

        {/* Next Billing */}
        {subscriptionData.status === 'active' && (
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span>Next billing: {subscriptionData.nextBilling}</span>
          </div>
        )}

        {/* Features Summary */}
        <div className="space-y-2">
          <h4 className="font-medium text-sm">Plan Features</h4>
          <div className="grid grid-cols-1 gap-1">
            {subscriptionData.features.length > 0 ? (
              subscriptionData.features.slice(0, 3).map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-xs">
                  <CheckCircle className="h-3 w-3 text-green-500" />
                  <span>{feature}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">No active plan features</p>
            )}
            {subscriptionData.features.length > 3 && (
              <p className="text-xs text-muted-foreground">
                +{subscriptionData.features.length - 3} more features
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {subscriptionData.status === 'inactive' ? (
            <Button size="sm" className="dashboard-action-button flex-1" onClick={() => navigate('/app/billing')}>
              Choose Plan
            </Button>
          ) : (
            <>
              <Button size="sm" variant="outline" className="flex-1 hover:scale-105 transition-transform" onClick={() => navigate('/app/billing')}>
                Manage
              </Button>
              <Button size="sm" className="dashboard-action-button flex-1" onClick={() => navigate('/app/billing')}>
                Upgrade
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalSubscriptionStatus;