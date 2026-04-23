/**
 * SubscriptionGuard — wraps tool/service routes with entitlement-aware access control.
 * Uses useToolPermissions() for unified entitlement truth.
 */
import React from 'react';
import { useToolPermissions } from '@/pages/app/tools/hooks/useToolPermissions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ShieldAlert, LockKeyhole, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SubscriptionGuardProps {
  tool: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const SubscriptionGuard: React.FC<SubscriptionGuardProps> = ({ tool, children, fallback }) => {
  const permission = useToolPermissions(tool);
  const navigate = useNavigate();

  if (permission.allowed) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const icons = {
    pending: Clock,
    locked: LockKeyhole,
    inactive: ShieldAlert,
    active: ShieldAlert,
  };
  const Icon = icons[permission.status] || ShieldAlert;

  return (
    <div className="flex items-center justify-center min-h-[400px] p-6">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <Icon className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
          <CardTitle>
            {permission.status === 'pending' ? 'Activation In Progress' :
             permission.status === 'locked' ? 'Subscription Required' :
             'Feature Unavailable'}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            {permission.reason || 'This tool requires an active subscription.'}
          </p>
          <Button onClick={() => navigate('/app/subscriptions')}>
            View Subscriptions
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriptionGuard;
