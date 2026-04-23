
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { CreditCard, Calendar, TrendingUp, AlertTriangle, Check } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { useNavigate } from 'react-router-dom';
import { useUserSubscriptions } from '@/hooks/useUserSubscriptions';
import { useToast } from '@/hooks/use-toast';

interface SubscriptionManagerProps {
  className?: string;
}

export const SubscriptionManager: React.FC<SubscriptionManagerProps> = ({ className }) => {
  const { subscription, loading } = useSubscription();
  const { subscriptions, availableServices, getTotalMonthlySpend, getActiveSubscriptionsCount } = useUserSubscriptions();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Handle loading state
  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Subscription Manager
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

  // Real-time subscription data
  const totalMonthlySpend = getTotalMonthlySpend();
  const activeSubscriptionsCount = getActiveSubscriptionsCount();
  
  const subscriptionData = subscription ? {
    plan: subscription.plan?.name || 'Free Trial',
    status: subscription.status,
    amount: subscription.plan?.price || totalMonthlySpend,
    billingCycle: subscription.plan?.billing_period || 'monthly',
    nextBilling: new Date(subscription.current_period_end).toLocaleDateString(),
    daysLeft: Math.ceil((new Date(subscription.current_period_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
    activeServices: activeSubscriptionsCount,
    features: [
      { name: 'Virtual Office', included: true, usage: 85, limit: 100 },
      { name: 'Meeting Rooms', included: subscription.plan?.features.some(f => f.includes('Meeting')) || false, usage: 12, limit: 20 },
      { name: 'CRM Tools', included: subscription.plan?.features.some(f => f.includes('CRM')) || false, usage: 60, limit: 100 },
      { name: 'Advanced Analytics', included: subscription.plan?.features.some(f => f.includes('Analytics')) || false, upgrade: true },
      { name: 'API Access', included: subscription.plan?.features.some(f => f.includes('API')) || false, upgrade: true }
    ]
  } : {
    plan: 'No Plan',
    status: 'inactive' as const,
    amount: totalMonthlySpend,
    billingCycle: 'monthly',
    nextBilling: 'N/A',
    daysLeft: 0,
    activeServices: activeSubscriptionsCount,
    features: [
      { name: 'Virtual Office', included: false, upgrade: true },
      { name: 'Meeting Rooms', included: false, upgrade: true },
      { name: 'CRM Tools', included: false, upgrade: true },
      { name: 'Advanced Analytics', included: false, upgrade: true },
      { name: 'API Access', included: false, upgrade: true }
    ]
  };

  const availablePlans = [
    {
      name: 'Basic',
      price: 49,
      features: ['Virtual Office', 'Basic CRM', 'Email Support'],
      current: false
    },
    {
      name: 'Professional',
      price: 99,
      features: ['Everything in Basic', 'Meeting Rooms', 'Priority Support'],
      current: true
    },
    {
      name: 'Enterprise',
      price: 199,
      features: ['Everything in Pro', 'Advanced Analytics', 'API Access', 'Custom Integrations'],
      current: false
    }
  ];

  const getUsageColor = (usage: number, limit: number) => {
    const percentage = (usage / limit) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expiring':
        return 'bg-yellow-100 text-yellow-800';
      case 'expired':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="h-5 w-5" />
          Subscription Manager
        </CardTitle>
        <Button 
          size="sm" 
          variant="outline"
          onClick={() => navigate('/app/billing')}
        >
          Billing History
        </Button>
      </CardHeader>
      <CardContent>
        {/* Current Plan */}
        <div className="p-4 border rounded-lg mb-6">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h4 className="text-lg font-semibold">{subscriptionData.plan} Plan</h4>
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
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span>{subscriptionData.activeServices} active services</span>
            </div>
          </div>
        </div>

        {/* Feature Usage */}
        <div className="mb-6">
          <h4 className="font-medium mb-3">Feature Usage</h4>
          <div className="space-y-3">
            {subscriptionData.features.map((feature, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {feature.included ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  )}
                  <span className="text-sm">{feature.name}</span>
                </div>
                
                {feature.included && feature.usage !== undefined ? (
                  <div className="flex items-center gap-2 min-w-0 flex-1 ml-4">
                    <Progress value={(feature.usage! / feature.limit!) * 100} className="flex-1" />
                    <span className={`text-xs ${getUsageColor(feature.usage!, feature.limit!)}`}>
                      {feature.usage}/{feature.limit}
                    </span>
                  </div>
                 ) : feature.upgrade ? (
                   <Button 
                     variant="outline" 
                     size="sm"
                     onClick={() => navigate('/app/billing')}
                   >
                     Upgrade
                   </Button>
                ) : (
                  <Badge variant="outline" className="text-xs">
                    Included
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Available Plans */}
        <div className="mb-6">
          <h4 className="font-medium mb-3">Available Plans</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {availablePlans.map((plan) => (
              <div
                key={plan.name}
                className={`p-3 border rounded-lg ${
                  plan.current 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <h5 className="font-medium">{plan.name}</h5>
                  {plan.current && (
                    <Badge className="text-xs bg-blue-100 text-blue-800">
                      Current
                    </Badge>
                  )}
                </div>
                <p className="text-lg font-bold mb-2">${plan.price}/month</p>
                <ul className="text-xs text-muted-foreground space-y-1 mb-3">
                  {plan.features.map((feature, idx) => (
                    <li key={idx}>• {feature}</li>
                  ))}
                </ul>
                {!plan.current && (
                  <Button 
                    size="sm" 
                    className="w-full"
                    onClick={() => navigate('/app/billing')}
                  >
                    {plan.price > subscriptionData.amount ? 'Upgrade' : 'Downgrade'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap gap-2">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/app/billing')}
          >
            Update Payment Method
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              toast({
                title: "Cancel Subscription",
                description: "Redirecting to subscription management...",
              });
              navigate('/app/subscription');
            }}
          >
            Cancel Subscription
          </Button>
          <Button 
            size="sm"
            onClick={() => navigate('/app/billing')}
          >
            Upgrade Plan
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default SubscriptionManager;
