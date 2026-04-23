import React from 'react'; // cache-bust v2
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, UserPlus, UserMinus, Crown, Clock } from 'lucide-react';
import { useSubscriptionMetrics, useSubscriptionLifecycleMetrics, useCohortRetentionAnalysis, usePlanPerformanceDetails } from '@/hooks/dashboard/useFinancialData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
// Local currency formatter (NGN) — avoids HMR resolution errors
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};

// Local utility functions to avoid module export resolution issues
const formatNumber = (num: number): string => new Intl.NumberFormat('en-US').format(num);

const SubscriptionAnalytics: React.FC = () => {
  const { data: subscriptionMetrics, isLoading } = useSubscriptionMetrics();
  const { data: subscriptionLifecycleData, isLoading: lifecycleLoading } = useSubscriptionLifecycleMetrics();
  const { data: cohortRetentionData, isLoading: cohortLoading } = useCohortRetentionAnalysis();
  const { data: planPerformanceData, isLoading: planLoading } = usePlanPerformanceDetails();


  const planColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

  if (isLoading || lifecycleLoading || cohortLoading || planLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Loading subscription analytics...</span>
      </div>
    );
  }

  const subscriptionKPIs = [
    {
      title: 'Total Subscriptions',
      value: formatNumber(subscriptionMetrics?.total_subscriptions || 0),
      icon: Users,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Active Subscriptions',
      value: formatNumber(subscriptionMetrics?.active_subscriptions || 0),
      icon: Crown,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Trial Subscriptions',
      value: formatNumber(subscriptionMetrics?.trial_subscriptions || 0),
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      title: 'Cancelled Subscriptions',
      value: formatNumber(subscriptionMetrics?.cancelled_subscriptions || 0),
      icon: UserMinus,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">Subscription Analytics</h2>
        <p className="text-muted-foreground">Monitor subscription performance and customer lifecycle</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {subscriptionKPIs.map((kpi, index) => (
          <Card key={index} className={`${kpi.bgColor} ${kpi.borderColor} border`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                  <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
                </div>
                <div className={`${kpi.color} p-3 rounded-full bg-white`}>
                  <kpi.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Plan Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Plan Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={subscriptionMetrics?.plan_distribution || []}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ plan_name, count }) => `${plan_name} (${count})`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {(subscriptionMetrics?.plan_distribution || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={planColors[index % planColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number, name: string, props: any) => [
                      formatNumber(value),
                      `${props.payload.plan_name} (${formatCurrency(props.payload.revenue)} revenue)`
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Lifecycle */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Lifecycle Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {subscriptionLifecycleData && subscriptionLifecycleData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subscriptionLifecycleData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="new_subscriptions" fill="#10B981" name="New" />
                    <Bar dataKey="cancellations" fill="#EF4444" name="Cancelled" />
                    <Bar dataKey="upgrades" fill="#3B82F6" name="Upgrades" />
                    <Bar dataKey="downgrades" fill="#F59E0B" name="Downgrades" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center text-muted-foreground">
                    <p>No subscription lifecycle data available</p>
                    <p className="text-sm">Data will appear as subscriptions are created and managed</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Plan Performance Details */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Plan Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {planPerformanceData?.map((plan, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: planColors[index % planColors.length] }}
                  />
                  <div>
                    <div className="font-medium">{plan.plan_name}</div>
                    <div className="text-sm text-muted-foreground">
                      {formatNumber(plan.active_subscriptions)} active • {plan.churn_rate}% churn • {plan.conversion_rate}% conversion
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{formatCurrency(plan.total_revenue)}</div>
                  <div className="text-sm text-muted-foreground">Monthly revenue</div>
                </div>
              </div>
            )) || (
              <div className="text-center py-8 text-muted-foreground">
                No plan performance data available
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cohort Retention Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Cohort Retention Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          {cohortRetentionData && cohortRetentionData.length > 0 ? (
            <div className="space-y-4">
              <div className="text-sm text-muted-foreground mb-4">
                Retention percentages by cohort (signup month)
              </div>
              {cohortRetentionData.map((cohort, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{cohort.cohort}</span>
                    <span className="text-sm text-muted-foreground">{cohort.total_users} users</span>
                  </div>
                  <div className="grid grid-cols-6 gap-2 text-xs">
                    <div className="text-center p-2 bg-blue-100 rounded">
                      Month 1: {(cohort as any).month_1 || 0}%
                    </div>
                    <div className="text-center p-2 bg-blue-200 rounded">
                      Month 2: {(cohort as any).month_2 || 0}%
                    </div>
                    <div className="text-center p-2 bg-blue-300 rounded">
                      Month 3: {(cohort as any).month_3 || 0}%
                    </div>
                    <div className="text-center p-2 bg-blue-400 rounded">
                      Month 6: {(cohort as any).month_6 || 0}%
                    </div>
                    <div className="text-center p-2 bg-blue-500 rounded text-white">
                      Month 12: {(cohort as any).month_12 || 0}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-2">Cohort Retention Analysis</p>
              <p className="text-sm text-muted-foreground">
                Cohort data will appear as more subscription history accumulates
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriptionAnalytics;