
import React from 'react';
import { useCompanySubscription } from '@/hooks/useCompanySubscription';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, Lock, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { copy } from '@/lib/ux/copy';
import { useRolePrompt } from '@/hooks/useRolePrompt';

interface CompanySubscriptionGuardProps {
  children: React.ReactNode;
  serviceType: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
  requireSeatAssignment?: boolean;
}

export const CompanySubscriptionGuard: React.FC<CompanySubscriptionGuardProps> = ({
  children,
  serviceType,
  fallbackTitle = "Company Subscription Required",
  fallbackDescription = "This feature requires an active company subscription to access.",
  requireSeatAssignment = false
}) => {
  const { 
    subscription, 
    loading, 
    hasServiceAccess, 
    isUserAssigned, 
    getServiceQuota 
  } = useCompanySubscription();
  const navigate = useNavigate();
  const [hasAccess, setHasAccess] = React.useState<boolean | null>(null);
  const [userHasSeat, setUserHasSeat] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const checkAccess = async () => {
      if (!subscription) {
        setHasAccess(false);
        return;
      }

      const access = await hasServiceAccess(serviceType);
      setHasAccess(access);

      if (requireSeatAssignment) {
        // This would need the current user's ID - you might need to get this from useAuth
        // setUserHasSeat(isUserAssigned(currentUserId));
      }
    };

    checkAccess();
  }, [subscription, serviceType, requireSeatAssignment, hasServiceAccess]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!subscription) {
    return <BillingGateFallback state="locked" serviceType={serviceType} />;
  }

  if (hasAccess === false) {
    return <BillingGateFallback state="limit_reached" serviceType={serviceType} plan={subscription.plan?.name} />;
  }

  if (requireSeatAssignment && userHasSeat === false) {
    return (
      <div className="flex items-center justify-center min-h-[400px] p-8">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
              <Users className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="flex items-center justify-center gap-2">
              Seat Assignment Required
            </CardTitle>
            <CardDescription>
              {copy('portalEntitlements.contactAdmin')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-muted-foreground">
              {copy('portalEntitlements.contactAdmin')}
            </div>
            <Button 
              onClick={() => navigate('/company/settings')}
              className="w-full"
            >
              Contact Admin
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
};

// Role-aware billing gate fallback component
const BillingGateFallback: React.FC<{ state: 'locked' | 'limit_reached'; serviceType: string; plan?: string }> = ({ state, serviceType, plan }) => {
  const prompt = useRolePrompt({ module: 'billing', state, context: { feature: serviceType, plan } });
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-[400px] p-8">
      <Card className="max-w-md w-full text-center">
        <CardHeader>
          <div className="mx-auto mb-4 p-3 bg-primary/10 rounded-full w-fit">
            <Lock className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="flex items-center justify-center gap-2">
            {prompt.title || copy('upgrade.planLimitReached')}
          </CardTitle>
          <CardDescription>{prompt.body}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {prompt.ctas?.map((cta) => (
            <Button key={cta.href} onClick={() => navigate(cta.href)} className="w-full">
              <Crown className="h-4 w-4 mr-2" />
              {cta.label}
            </Button>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};
