import React, { Suspense } from 'react';
import { useRealSubscription } from '@/hooks/useRealSubscription';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toolDefinitions, type ToolId, type PlanTier } from '@/config/customerApp';
import { Crown, Zap, AlertTriangle, ExternalLink } from 'lucide-react';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
import { copy } from '@/lib/ux/copy';

interface SubscriptionGateProps {
  children: React.ReactNode;
  toolId: ToolId;
  feature?: string;
  fallback?: React.ReactNode;
}

export const SubscriptionGate: React.FC<SubscriptionGateProps> = ({
  children,
  toolId,
  feature,
  fallback
}) => {
  const { subscription, getCurrentPlan, upgradeSubscription } = useRealSubscription();
  
  // Get real subscription data
  const currentPlan = getCurrentPlan();
  const userPlan: PlanTier = currentPlan?.name?.toLowerCase().includes('professional') ? 'premium' : 
                           currentPlan?.name?.toLowerCase().includes('starter') ? 'standard' : 'basic';
  const tool = toolDefinitions[toolId];
  
  if (!tool) {
    return <>{children}</>;
  }
  
  const planHierarchy: PlanTier[] = ['basic', 'standard', 'premium'];
  const userPlanIndex = planHierarchy.indexOf(userPlan);
  const requiredPlanIndex = planHierarchy.indexOf(tool.requiredPlan as PlanTier);
  const hasAccess = userPlanIndex >= requiredPlanIndex;
  
  if (hasAccess) {
    return <>{children}</>;
  }
  
  if (fallback) {
    return <>{fallback}</>;
  }
  
  return (
    <div className="space-y-6">
      {/* Upgrade Notice */}
      <Alert className="border-amber-200 bg-amber-50">
        <AlertTriangle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">
                {copy('upgrade.planLimitReached')}
              </p>
              <p className="text-sm mt-1">
                {copy('upgrade.upgradePrompt', { features: feature || tool.name })}
              </p>
            </div>
            <Button 
              size="sm" 
              className="ml-4"
              onClick={() => upgradeSubscription(tool.requiredPlan === 'premium' ? 'professional' : 'starter')}
            >
              <Crown className="h-4 w-4 mr-2" />
              Upgrade Now
            </Button>
          </div>
        </AlertDescription>
      </Alert>
      
      {/* Feature Preview */}
      <Card className="border-dashed border-2 border-muted-foreground/25">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
            <tool.icon className="h-8 w-8 text-muted-foreground" />
          </div>
          <CardTitle className="flex items-center justify-center gap-2">
            {tool.name}
            {tool.requiredPlan === 'premium' && <Crown className="h-5 w-5 text-amber-500" />}
            {tool.requiredPlan === 'standard' && <Zap className="h-5 w-5 text-blue-500" />}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-muted-foreground">
            {copy('upgrade.upgradePrompt', { features: tool.name.toLowerCase() })}
          </p>
          
          {/* Feature List */}
          <div className="space-y-2">
            {tool.features.map((feature) => (
              <div key={feature} className="flex items-center justify-center gap-2 text-sm">
                <Badge variant="outline" className="capitalize">
                  {feature.replace('_', ' ')}
                </Badge>
              </div>
            ))}
          </div>
          
          <div className="pt-4 space-y-2">
            <Button 
              className="w-full"
              onClick={() => upgradeSubscription(tool.requiredPlan === 'premium' ? 'professional' : 'starter')}
            >
              <Crown className="h-4 w-4 mr-2" />
              Upgrade to {tool.requiredPlan}
            </Button>
            <Button variant="outline" className="w-full">
              <ExternalLink className="h-4 w-4 mr-2" />
              Learn More
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

interface LazyToolWrapperProps {
  children: React.ReactNode;
  toolId: ToolId;
  loadingComponent?: React.ReactNode;
}

export const LazyToolWrapper: React.FC<LazyToolWrapperProps> = ({
  children,
  toolId,
  loadingComponent
}) => {
  const defaultLoading = (
    <div className="flex items-center justify-center min-h-96">
      <LoadingSpinner />
      <span className="ml-2 text-muted-foreground">Loading {toolDefinitions[toolId]?.name}...</span>
    </div>
  );
  
  return (
    <SubscriptionGate toolId={toolId}>
      <Suspense fallback={loadingComponent || defaultLoading}>
        {children}
      </Suspense>
    </SubscriptionGate>
  );
};

interface UsageLimitBadgeProps {
  toolId: ToolId;
  metric: string;
  current: number;
  className?: string;
}

export const UsageLimitBadge: React.FC<UsageLimitBadgeProps> = ({
  toolId,
  metric,
  current,
  className
}) => {
  const { getCurrentPlan } = useRealSubscription();
  const currentPlan = getCurrentPlan();
  const userPlan: PlanTier = currentPlan?.name?.toLowerCase().includes('professional') ? 'premium' : 
                           currentPlan?.name?.toLowerCase().includes('starter') ? 'standard' : 'basic';
  const tool = toolDefinitions[toolId];
  const limits = tool?.limits?.[userPlan];
  
  if (!limits || !limits[metric]) {
    return null;
  }
  
  const limit = limits[metric];
  if (limit === 'unlimited') {
    return (
      <Badge variant="outline" className={className}>
        Unlimited
      </Badge>
    );
  }
  
  const percentage = (current / (limit as number)) * 100;
  const variant = percentage >= 90 ? 'destructive' : percentage >= 75 ? 'default' : 'secondary';
  
  return (
    <Badge variant={variant} className={className}>
      {current.toLocaleString()} / {(limit as number).toLocaleString()}
    </Badge>
  );
};