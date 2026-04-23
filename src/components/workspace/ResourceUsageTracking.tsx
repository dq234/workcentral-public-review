import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  BarChart, 
  Database, 
  Zap, 
  HardDrive, 
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { useWorkspaceUsage } from '@/hooks/useWorkspaceUsage';
import { cn } from '@/lib/utils';

export const ResourceUsageTracking: React.FC = () => {
  const { 
    usageMetrics, 
    isLoading, 
    error,
    getUsagePercentage,
    isOverLimit,
    getRemainingQuota
  } = useWorkspaceUsage();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5 text-primary" />
            Resource Usage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-8 bg-muted rounded"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart className="h-5 w-5 text-primary" />
            Resource Usage
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4">
            <AlertTriangle className="h-8 w-8 text-destructive mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Failed to load usage data</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getResourceIcon = (resourceType: string) => {
    switch (resourceType) {
      case 'bookings':
        return <BarChart className="h-4 w-4" />;
      case 'storage_gb':
        return <HardDrive className="h-4 w-4" />;
      case 'api_calls':
        return <Zap className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getResourceLabel = (resourceType: string) => {
    switch (resourceType) {
      case 'bookings':
        return 'Meeting Room Bookings';
      case 'storage_gb':
        return 'Storage Space';
      case 'api_calls':
        return 'API Calls';
      default:
        return resourceType.replace('_', ' ').toUpperCase();
    }
  };

  const getUsageStatus = (resourceType: string) => {
    const percentage = getUsagePercentage(resourceType);
    const overLimit = isOverLimit(resourceType);
    
    if (overLimit) return { color: 'destructive', label: 'Over Limit' };
    if (percentage >= 90) return { color: 'destructive', label: 'Critical' };
    if (percentage >= 75) return { color: 'warning', label: 'High' };
    if (percentage >= 50) return { color: 'secondary', label: 'Moderate' };
    return { color: 'success', label: 'Good' };
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart className="h-5 w-5 text-primary" />
            Resource Usage
          </div>
          <Button variant="ghost" size="sm">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {usageMetrics.length === 0 ? (
          <div className="text-center py-8">
            <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Usage Data</h3>
            <p className="text-sm text-muted-foreground">
              Start using workspace resources to see usage metrics here.
            </p>
          </div>
        ) : (
          usageMetrics.map((metric) => {
            const percentage = getUsagePercentage(metric.resource_type);
            const status = getUsageStatus(metric.resource_type);
            const remaining = getRemainingQuota(metric.resource_type);
            const overLimit = isOverLimit(metric.resource_type);

            return (
              <div key={metric.id} className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getResourceIcon(metric.resource_type)}
                    <span className="font-medium">
                      {getResourceLabel(metric.resource_type)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={status.color as any}
                      className="text-xs"
                    >
                      {status.label}
                    </Badge>
                    <span className="text-sm font-mono">
                      {metric.usage_count}/{metric.limit_count}
                    </span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Progress 
                    value={percentage} 
                    className={cn(
                      "h-2",
                      overLimit && "bg-destructive/20"
                    )}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {overLimit ? (
                        <div className="flex items-center gap-1 text-destructive">
                          <AlertTriangle className="h-3 w-3" />
                          {metric.usage_count - metric.limit_count} over limit
                        </div>
                      ) : (
                        <div className="flex items-center gap-1">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          {remaining} remaining
                        </div>
                      )}
                    </span>
                    <span>{percentage}% used</span>
                  </div>
                </div>

                {metric.metadata && Object.keys(metric.metadata).length > 0 && (
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {metric.metadata.monthly_reset && (
                      <span>• Resets monthly</span>
                    )}
                    {metric.metadata.overage_allowed && (
                      <span>• Overage allowed</span>
                    )}
                    {metric.metadata.burst_limit && (
                      <span>• Burst limit: {metric.metadata.burst_limit}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        
        <div className="pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Last updated:</span>
            <span className="font-medium">
              {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};