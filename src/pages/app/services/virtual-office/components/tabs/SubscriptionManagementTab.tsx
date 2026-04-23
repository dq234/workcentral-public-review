import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArrowUp, XCircle, Calendar, CreditCard, RefreshCw, Loader2, Check } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import AddOnsSection from './AddOnsSection';

const formatPrice = (amount: number) => `₦${amount.toLocaleString()}`;

interface SubscriptionData {
  id: string;
  status: string;
  planName: string;
  planId: string;
  billingCycle: string;
  currentPeriodEnd: string;
  autoRenew: boolean;
  monthlyPrice: number;
  totalPrice: number;
}

interface SubscriptionManagementTabProps {
  subscription: SubscriptionData | null;
  onRefresh: () => void;
}

const SubscriptionManagementTab: React.FC<SubscriptionManagementTabProps> = ({ 
  subscription, 
  onRefresh 
}) => {
  const [cancelling, setCancelling] = useState(false);
  const [showUpgradeDialog, setShowUpgradeDialog] = useState(false);
  const [changingPlan, setChangingPlan] = useState(false);
  const [selectedNewPlan, setSelectedNewPlan] = useState<string | null>(null);
  const [availablePlans, setAvailablePlans] = useState<Array<{ id: string; name: string; slug: string; description: string }>>([]);

  useEffect(() => {
    const fetchPlans = async () => {
      const { data } = await supabase
        .from('vo_plans')
        .select('id, name, slug, description')
        .eq('is_active', true)
        .order('name');
      if (data) setAvailablePlans(data);
    };
    fetchPlans();
  }, []);

  const handleCancelSubscription = async () => {
    if (!subscription) return;
    
    setCancelling(true);
    try {
      const { data, error } = await supabase.functions.invoke('vo-cancel-subscription', {
        body: { subscriptionId: subscription.id }
      });

      if (error) throw error;

      toast.success('Subscription cancelled. It will remain active until the end of your billing period.');
      onRefresh();
    } catch (error: any) {
      console.error('Cancellation error:', error);
      toast.error(error.message || 'Failed to cancel subscription');
    } finally {
      setCancelling(false);
    }
  };

  const handlePlanChange = async (planId: string) => {
    if (!subscription) return;
    setChangingPlan(true);
    try {
      const { data, error } = await supabase.functions.invoke('vo-update-subscription', {
        body: { 
          subscriptionId: subscription.id,
          planId
        }
      });

      if (error) throw error;
      if (data && !data.success) throw new Error(data.error || 'Plan change failed');

      toast.success('Plan changed successfully! Prorated billing will apply.');
      setShowUpgradeDialog(false);
      setSelectedNewPlan(null);
      onRefresh();
    } catch (error: any) {
      console.error('Plan change error:', error);
      toast.error(error.message || 'Failed to change plan');
    } finally {
      setChangingPlan(false);
    }
  };

  const handleToggleAutoRenew = async () => {
    if (!subscription) return;

    try {
      const { error } = await supabase.functions.invoke('vo-update-subscription', {
        body: { 
          subscriptionId: subscription.id,
          autoRenew: !subscription.autoRenew
        }
      });

      if (error) throw error;

      toast.success(
        subscription.autoRenew 
          ? 'Auto-renewal disabled. You will need to manually renew.' 
          : 'Auto-renewal enabled. Your card will be charged automatically.'
      );
      onRefresh();
    } catch (error: any) {
      console.error('Toggle auto-renew error:', error);
      toast.error(error.message || 'Failed to update subscription');
    }
  };

  if (!subscription) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No active subscription found.</p>
          <Button className="mt-4" onClick={() => window.location.href = '/services/virtual-office'}>
            View Plans
          </Button>
        </CardContent>
      </Card>
    );
  }

  const statusColors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    past_due: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800',
    expired: 'bg-gray-100 text-gray-800',
    pending_payment: 'bg-blue-100 text-blue-800'
  };

  const daysUntilRenewal = subscription.currentPeriodEnd 
    ? Math.ceil((new Date(subscription.currentPeriodEnd).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="space-y-6">
      {/* Current Plan Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                {subscription.planName} Plan
                <Badge className={statusColors[subscription.status] || 'bg-gray-100'}>
                  {subscription.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </CardTitle>
              <CardDescription>
                Billed {subscription.billingCycle}
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold">{formatPrice(subscription.totalPrice)}</p>
              <p className="text-sm text-muted-foreground">
                /{subscription.billingCycle}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Next Renewal</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(subscription.currentPeriodEnd).toLocaleDateString()} 
                  ({daysUntilRenewal} days)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <RefreshCw className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Auto-Renewal</p>
                <p className="text-sm text-muted-foreground">
                  {subscription.autoRenew ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Plan Actions</CardTitle>
          <CardDescription>Upgrade, downgrade, or manage your subscription</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upgrade/Downgrade */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-full">
                <ArrowUp className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Change Plan</p>
                <p className="text-sm text-muted-foreground">
                  Upgrade or downgrade your plan with prorated billing
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={() => setShowUpgradeDialog(true)}
            >
              Change Plan
            </Button>
          </div>

          {/* Toggle Auto-Renew */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-full">
                <CreditCard className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="font-medium">Auto-Renewal</p>
                <p className="text-sm text-muted-foreground">
                  {subscription.autoRenew 
                    ? 'Your subscription will renew automatically' 
                    : 'You will need to manually renew your subscription'}
                </p>
              </div>
            </div>
            <Button 
              variant="outline" 
              onClick={handleToggleAutoRenew}
            >
              {subscription.autoRenew ? 'Disable' : 'Enable'}
            </Button>
          </div>

          <Separator />

          {/* Cancel Subscription */}
          {subscription.status !== 'cancelled' && (
            <div className="flex items-center justify-between p-4 border border-destructive/20 rounded-lg bg-destructive/5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-full">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-destructive">Cancel Subscription</p>
                  <p className="text-sm text-muted-foreground">
                    Your subscription will remain active until {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" disabled={cancelling}>
                    {cancelling ? 'Cancelling...' : 'Cancel'}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Cancel Subscription?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to cancel your {subscription.planName} subscription? 
                      <br /><br />
                      <strong>You will retain access until {new Date(subscription.currentPeriodEnd).toLocaleDateString()}</strong>. 
                      After that, your virtual office services will be deactivated.
                      <br /><br />
                      <ul className="list-disc pl-4 mt-2 space-y-1">
                        <li>Your business address will no longer be available</li>
                        <li>Mail handling will stop</li>
                        <li>Call answering will be disabled</li>
                      </ul>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep Subscription</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={handleCancelSubscription}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      Yes, Cancel Subscription
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}

          {subscription.status === 'cancelled' && (
            <div className="p-4 border border-yellow-200 rounded-lg bg-yellow-50">
              <p className="font-medium text-yellow-800">Subscription Cancelled</p>
              <p className="text-sm text-yellow-700 mt-1">
                Your subscription has been cancelled and will end on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}.
                You can resubscribe anytime to continue using our services.
              </p>
              <Button 
                className="mt-3" 
                onClick={() => window.location.href = '/services/virtual-office'}
              >
                Resubscribe
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add-ons Card */}
      <Card>
        <CardHeader>
          <CardTitle>Add-ons</CardTitle>
          <CardDescription>Enhance your virtual office with additional services</CardDescription>
        </CardHeader>
        <CardContent>
          <AddOnsSection subscriptionId={subscription.id} />
        </CardContent>
      </Card>

      {/* Plan Change Dialog */}
      <AlertDialog open={showUpgradeDialog} onOpenChange={(open) => {
        setShowUpgradeDialog(open);
        if (!open) setSelectedNewPlan(null);
      }}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Change Your Plan</AlertDialogTitle>
            <AlertDialogDescription>
              Select a new plan. Changes will be prorated based on your remaining billing period.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
            {availablePlans.map((plan) => {
              const isCurrent = plan.name === subscription.planName;
              const isSelected = selectedNewPlan === plan.id;
              return (
                <div 
                  key={plan.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all hover:border-primary ${
                    isCurrent ? 'border-primary bg-primary/5' : ''
                  } ${isSelected ? 'border-primary ring-2 ring-primary/30' : ''}`}
                  onClick={() => {
                    if (!isCurrent) setSelectedNewPlan(plan.id);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <p className="font-semibold">{plan.name}</p>
                    {isCurrent && <Check className="h-4 w-4 text-primary" />}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {isCurrent ? 'Current Plan' : plan.description || 'Select'}
                  </p>
                </div>
              );
            })}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={changingPlan}>Close</AlertDialogCancel>
            <Button
              disabled={!selectedNewPlan || changingPlan}
              onClick={() => selectedNewPlan && handlePlanChange(selectedNewPlan)}
            >
              {changingPlan ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Changing...
                </>
              ) : (
                'Confirm Plan Change'
              )}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default SubscriptionManagementTab;
