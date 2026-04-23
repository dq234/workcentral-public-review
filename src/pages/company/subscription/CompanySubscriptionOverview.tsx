
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Users, Calendar, CreditCard, Settings } from 'lucide-react';
import { useCompanySubscription } from '@/hooks/useCompanySubscription';
import { format } from 'date-fns';

export const CompanySubscriptionOverview: React.FC = () => {
  const { subscription, getAvailableSeats, getServiceQuota } = useCompanySubscription();

  if (!subscription) return null;

  const seatUsagePercentage = (subscription.seats_used / subscription.seats_purchased) * 100;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{subscription.plan?.name}</div>
          <p className="text-xs text-muted-foreground">
            {subscription.plan?.description}
          </p>
          <div className="mt-2">
            <Badge variant={subscription.status === 'active' ? 'default' : 'destructive'}>
              {subscription.status}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Seat Usage</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {subscription.seats_used} / {subscription.seats_purchased}
          </div>
          <Progress value={seatUsagePercentage} className="mt-2" />
          <p className="text-xs text-muted-foreground mt-1">
            {getAvailableSeats()} seats available
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Billing Period</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-sm font-medium">
            {format(new Date(subscription.current_period_start), 'MMM dd')} - {' '}
            {format(new Date(subscription.current_period_end), 'MMM dd, yyyy')}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Next billing: {format(new Date(subscription.current_period_end), 'MMM dd, yyyy')}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Monthly Cost</CardTitle>
          <Settings className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            ₦{((subscription.plan?.base_price || 0) + 
               (subscription.plan?.price_per_seat || 0) * subscription.seats_purchased) / 100}
          </div>
          <p className="text-xs text-muted-foreground">
            Base: ₦{(subscription.plan?.base_price || 0) / 100} + 
            Seats: ₦{((subscription.plan?.price_per_seat || 0) * subscription.seats_purchased) / 100}
          </p>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle>Plan Features</CardTitle>
          <CardDescription>Included features in your subscription</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {subscription.plan?.features.map((feature, index) => (
              <div key={index} className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
