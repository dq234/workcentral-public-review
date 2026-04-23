import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, Users, DollarSign } from 'lucide-react';
import { GovernedDisclosure } from '@/components/ui/GovernedDisclosure';
import { useTenant } from '@/contexts/TenantContext';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useWorkspaceAnalytics } from '@/hooks/admin/useWorkspaceAnalytics';
import { useRolePrompt } from '@/hooks/useRolePrompt';

const AdminAnalytics: React.FC = () => {
  const { tenantName } = useTenant();
  const { activeWorkspace } = useWorkspace();
  const { data: analytics } = useWorkspaceAnalytics(activeWorkspace?.id);
  const reportsPrompt = useRolePrompt({ module: 'reports', state: analytics ? 'live' : 'empty' });
  const formatCurrency = (v?: number) =>
    typeof v === 'number'
      ? new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(v)
      : '—';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
        <p className="text-muted-foreground">
          {reportsPrompt.body}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(analytics?.totalRevenue)}</div>
            <p className="text-xs text-muted-foreground">
              {analytics?.revenueGrowth != null ? `+${analytics.revenueGrowth}% from last month` : '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.activeUsers ?? '—'}</div>
            <p className="text-xs text-muted-foreground">
              {analytics?.userGrowth != null ? `+${analytics.userGrowth}% from last month` : '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.growthRate ?? '—'}%</div>
            <p className="text-xs text-muted-foreground">
              {analytics?.growthRate != null ? 'vs. last month' : '—'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics?.conversionRate ?? '—'}%</div>
            <p className="text-xs text-muted-foreground">
              {analytics?.conversionRate != null ? 'vs. last month' : '—'}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Service Usage Analytics</CardTitle>
            <CardDescription>Track service utilization across your organization</CardDescription>
          </CardHeader>
          <CardContent>
            <GovernedDisclosure icon={BarChart3} moduleName="Service Analytics" variant="progressive" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Activity Trends</CardTitle>
            <CardDescription>Monitor user engagement and activity patterns</CardDescription>
          </CardHeader>
          <CardContent>
            <GovernedDisclosure icon={TrendingUp} moduleName="Activity Analytics" variant="progressive" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminAnalytics;
