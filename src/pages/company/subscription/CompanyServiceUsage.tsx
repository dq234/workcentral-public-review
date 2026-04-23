
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Database, Users, Calendar, HardDrive } from 'lucide-react';
import { useCompanySubscription } from '@/hooks/useCompanySubscription';

export const CompanyServiceUsage: React.FC = () => {
  const { serviceEntitlements, getServiceQuota } = useCompanySubscription();

  const serviceIcons: Record<string, React.ReactNode> = {
    crm_contacts: <Users className="h-4 w-4" />,
    monthly_bookings: <Calendar className="h-4 w-4" />,
    storage_gb: <HardDrive className="h-4 w-4" />,
    default: <Database className="h-4 w-4" />
  };

  const formatServiceName = (serviceType: string): string => {
    return serviceType
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const getUsagePercentage = (used: number, limit: number | null): number => {
    if (!limit || limit <= 0) return 0;
    return Math.min((used / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number): string => {
    if (percentage >= 90) return 'bg-red-500';
    if (percentage >= 75) return 'bg-orange-500';
    return 'bg-blue-500';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Service Usage Overview</CardTitle>
          <CardDescription>
            Monitor your company's usage across different services
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {serviceEntitlements.map((entitlement) => {
              const quota = getServiceQuota(entitlement.service_type);
              if (!quota) return null;

              const usagePercentage = quota.unlimited ? 0 : getUsagePercentage(quota.used, quota.limit);
              const icon = serviceIcons[entitlement.service_type] || serviceIcons.default;

              return (
                <Card key={entitlement.id} className="relative">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {icon}
                        <CardTitle className="text-sm">
                          {formatServiceName(entitlement.service_type)}
                        </CardTitle>
                      </div>
                      <Badge 
                        variant={entitlement.is_enabled ? "default" : "secondary"}
                        className="text-xs"
                      >
                        {entitlement.is_enabled ? "Active" : "Disabled"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    {quota.unlimited ? (
                      <div className="space-y-2">
                        <div className="text-2xl font-bold">Unlimited</div>
                        <div className="text-sm text-muted-foreground">
                          Current usage: {quota.used.toLocaleString()}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="text-2xl font-bold">
                          {quota.used.toLocaleString()} / {quota.limit?.toLocaleString()}
                        </div>
                        <Progress 
                          value={usagePercentage} 
                          className="h-2"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{usagePercentage.toFixed(1)}% used</span>
                          <span>
                            {quota.limit ? (quota.limit - quota.used).toLocaleString() : 0} remaining
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {serviceEntitlements.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No service entitlements found. Please contact support if this seems incorrect.
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Usage Recommendations</CardTitle>
          <CardDescription>
            Tips to optimize your service usage
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {serviceEntitlements
              .filter(entitlement => {
                const quota = getServiceQuota(entitlement.service_type);
                return quota && !quota.unlimited && quota.limit && 
                       getUsagePercentage(quota.used, quota.limit) > 75;
              })
              .map(entitlement => {
                const quota = getServiceQuota(entitlement.service_type)!;
                const percentage = getUsagePercentage(quota.used, quota.limit);
                
                return (
                  <div key={entitlement.id} className="border-l-4 border-orange-500 pl-4 py-2">
                    <div className="font-medium text-orange-800">
                      {formatServiceName(entitlement.service_type)} - {percentage.toFixed(1)}% used
                    </div>
                    <div className="text-sm text-orange-600">
                      Consider upgrading your plan or optimizing usage to avoid service limitations.
                    </div>
                  </div>
                );
              })}
            
            {serviceEntitlements.every(entitlement => {
              const quota = getServiceQuota(entitlement.service_type);
              return !quota || quota.unlimited || !quota.limit || 
                     getUsagePercentage(quota.used, quota.limit) <= 75;
            }) && (
              <div className="text-center py-4 text-green-600">
                All services are operating within normal usage limits.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
