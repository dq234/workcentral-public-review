import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ArrowRight, Building2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const PaymentSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [processing, setProcessing] = useState(true);
  const [subscriptionDetails, setSubscriptionDetails] = useState<any>(null);

  const planId = searchParams.get('plan');
  const amount = searchParams.get('amount');
  const type = searchParams.get('type');

  useEffect(() => {
    const processPaymentSuccess = async () => {
      if (!user || !planId) {
        setProcessing(false);
        return;
      }

      try {
        // Get the created subscription details
        const { data: subscription } = await supabase
          .from('user_subscriptions')
          .select(`
            *,
            plan:billing_plans(*)
          `)
          .eq('user_id', user.id)
          .eq('billing_plan_id', planId)
          .single();

        if (subscription) {
          setSubscriptionDetails(subscription);
          toast.success('Payment successful! Your subscription is now active.');
        }

        // If it's an office suite, get office suite details
        if (type === 'office_suite') {
          const { data: officeSuite } = await supabase
            .from('office_suites')
            .select(`
              *,
              workspace_locations(*)
            `)
            .eq('id', planId)
            .single();

          if (officeSuite) {
            setSubscriptionDetails({
              ...subscription,
              office_suite: officeSuite
            });
          }
        }
      } catch (error) {
        console.error('Error processing payment success:', error);
        toast.error('There was an issue processing your payment. Please contact support.');
      } finally {
        setProcessing(false);
      }
    };

    processPaymentSuccess();
  }, [user, planId, type]);

  if (processing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p>Processing your payment...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900">
            <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <CardTitle className="text-2xl font-bold text-green-600 dark:text-green-400">
            Payment Successful!
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center text-muted-foreground">
            Your subscription has been activated successfully.
          </div>

          {subscriptionDetails && (
            <div className="space-y-3 p-4 bg-muted rounded-lg">
              <h3 className="font-semibold">Subscription Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Plan:</span>
                  <span className="font-medium">
                    {subscriptionDetails.office_suite 
                      ? `${subscriptionDetails.office_suite.workspace_locations.name} - Suite ${subscriptionDetails.office_suite.suite_number}`
                      : subscriptionDetails.plan?.name
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Amount:</span>
                  <span className="font-medium">₦{Number(amount).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Billing:</span>
                  <span className="font-medium">Monthly</span>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <Button 
              onClick={() => navigate('/app')} 
              className="w-full"
            >
              Go to Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            
            {type === 'office_suite' && (
              <Button 
                variant="outline" 
                onClick={() => navigate('/app/workspaces')} 
                className="w-full"
              >
                <Building2 className="mr-2 h-4 w-4" />
                View Your Workspace
              </Button>
            )}

            <Button 
              variant="ghost" 
              onClick={() => navigate('/app/subscription')} 
              className="w-full"
            >
              Manage Subscription
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PaymentSuccessPage;