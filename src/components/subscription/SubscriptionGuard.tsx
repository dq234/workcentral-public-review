
import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { copy } from '@/lib/ux/copy';

interface SubscriptionGuardProps {
  children: React.ReactNode;
  feature: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
}

export const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({
  children,
  feature,
  fallbackTitle = "Premium Feature",
  fallbackDescription = "This feature requires a paid subscription to access."
}) => {
  const { hasFeatureAccess, loading, subscription } = useSubscription();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!hasFeatureAccess(feature)) {
    return (
      <div className="flex items-center justify-center min-h-[400px] p-8">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
              <Crown className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="flex items-center justify-center gap-2">
              <Lock className="h-5 w-5" />
              {fallbackTitle}
            </CardTitle>
            <CardDescription>
              {fallbackDescription}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscription && (
              <div className="text-sm text-muted-foreground">
                {copy('upgrade.currentPlan', { plan: subscription.plan?.name })}
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              {copy('upgrade.upgradePrompt', { features: feature })}
            </p>
            <Button 
              onClick={() => navigate('/app/billing')}
              className="w-full"
            >
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};
