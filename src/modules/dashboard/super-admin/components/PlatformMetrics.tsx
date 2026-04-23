
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users, Building, DollarSign } from 'lucide-react';
import { usePlatformMetrics } from '@/hooks/dashboard/useDashboardData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';

interface PlatformMetricsProps {
  className?: string;
}

// Defensive helper for null/NaN values
const safeNumber = (value: number | null | undefined, fallback = 0) =>
  typeof value === 'number' && !isNaN(value) ? value : fallback;

const safePercent = (value: number | null | undefined) =>
  typeof value === 'number' && !isNaN(value) ? `+${value}%` : 'N/A';

export const PlatformMetrics: React.FC<PlatformMetricsProps> = ({ className }) => {
  const { data: metricsData, isLoading, error } = usePlatformMetrics();

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Platform Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner />
            <span className="ml-2">Loading platform metrics...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !metricsData) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Platform Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground">Unable to load platform metrics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: 'NGN',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Platform Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <Users className="h-6 w-6 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">{safeNumber(metricsData.total_users).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total Users</p>
            <Badge className="mt-1 bg-green-100 text-green-800">
              <TrendingUp className="h-3 w-3 mr-1" />
              {safePercent(metricsData.growth_metrics?.user_growth)}
            </Badge>
          </div>
          
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <Building className="h-6 w-6 mx-auto mb-2 text-green-600" />
            <div className="text-2xl font-bold">{safeNumber(metricsData.active_workspaces).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Active Workspaces</p>
            <Badge className="mt-1 bg-green-100 text-green-800">
              <TrendingUp className="h-3 w-3 mr-1" />
              {safePercent(metricsData.growth_metrics?.workspace_growth)}
            </Badge>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <DollarSign className="h-6 w-6 mx-auto mb-2 text-purple-600" />
            <div className="text-2xl font-bold">{formatCurrency(safeNumber(metricsData.monthly_revenue))}</div>
            <p className="text-xs text-muted-foreground">Monthly Revenue</p>
            <Badge className="mt-1 bg-green-100 text-green-800">
              <TrendingUp className="h-3 w-3 mr-1" />
              {safePercent(metricsData.growth_metrics?.revenue_growth)}
            </Badge>
          </div>
        </div>

        <div className="mt-4 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            Service Utilization: {metricsData.service_utilization !== null ? `${metricsData.service_utilization}%` : 'N/A'}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PlatformMetrics;
