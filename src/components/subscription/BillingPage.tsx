
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRealSubscription } from '@/hooks/useRealSubscription';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { AlertCircle, Check, Crown } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const BillingPage: React.FC = () => {
  const {
    subscription,
    availablePlans,
    loading,
    upgrading,
    upgradeSubscription,
    cancelSubscription
  } = useRealSubscription();

  const handleUpgrade = async (planId: string) => {
    await upgradeSubscription(planId);
  };

  const handleCancel = async () => {
    await cancelSubscription();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }


  return (
    <div className="container mx-auto py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Billing & Subscription</h1>
        <p className="text-muted-foreground">Manage your subscription and billing settings</p>
      </div>

      {/* Current Subscription */}
      {subscription && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5" />
              Current Subscription
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">{subscription.plan?.name}</h3>
                <p className="text-muted-foreground">{subscription.plan?.description}</p>
              </div>
              <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
                {subscription.status}
              </Badge>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium">Price</p>
                <p>${subscription.plan?.price}/{subscription.plan?.billing_period}</p>
              </div>
              <div>
                <p className="font-medium">Next Billing</p>
                <p>{new Date(subscription.current_period_end).toLocaleDateString()}</p>
              </div>
            </div>

            <div>
              <p className="font-medium mb-2">Features</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {subscription.plan?.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <Check className="h-4 w-4 text-green-500" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            {subscription.cancel_at_period_end && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Your subscription will be canceled at the end of the current billing period.
                </AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button 
                variant="outline" 
                onClick={handleCancel}
                disabled={subscription.cancel_at_period_end}
              >
                {subscription.cancel_at_period_end ? 'Cancellation Scheduled' : 'Cancel Subscription'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Available Plans */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {availablePlans.map((plan) => (
            <Card key={plan.id} className={subscription?.billing_plan_id === plan.id ? 'border-primary' : ''}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {plan.name}
                  {subscription?.billing_plan_id === plan.id && (
                    <Badge>Current</Badge>
                  )}
                </CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <span className="text-3xl font-bold">${plan.price}</span>
                  <span className="text-muted-foreground">/{plan.billing_period}</span>
                </div>

                <div className="space-y-2">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500" />
                      {feature}
                    </div>
                  ))}
                </div>

                <Button
                  className="w-full"
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={subscription?.billing_plan_id === plan.id || upgrading}
                >
                  {upgrading ? 'Processing...' : subscription?.billing_plan_id === plan.id ? 'Current Plan' : 'Upgrade'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BillingPage;
