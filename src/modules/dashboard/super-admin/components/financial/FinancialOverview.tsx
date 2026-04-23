import React from 'react'; // cache-bust v10

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, Users, CreditCard, ArrowUpIcon, ArrowDownIcon } from 'lucide-react';
import { useFinancialMetrics } from '@/hooks/dashboard/useFinancialData';
import { LoadingSpinner } from '@/components/loading/LoadingSpinner';
// Currency formatter (NGN) — local to avoid HMR resolution errors (cache-bust v2)
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);
};

// Local utility functions to avoid module resolution issues
const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-US').format(num);
};

const formatPercentage = (num: number): string => {
  return `${num.toFixed(1)}%`;
};

const FinancialOverview: React.FC = () => {
  const { data: metrics, isLoading } = useFinancialMetrics();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <LoadingSpinner />
        <span className="ml-2">Loading financial overview...</span>
      </div>
    );
  }

  const kpis = [
    {
      title: 'Total Revenue',
      value: formatCurrency(metrics?.total_revenue || 0),
      change: `+${formatPercentage(metrics?.revenue_growth || 0)}`,
      trend: 'up',
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Monthly Recurring Revenue',
      value: formatCurrency(metrics?.monthly_recurring_revenue || 0),
      change: '+12.5%',
      trend: 'up',
      icon: TrendingUp,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'Active Subscriptions',
      value: formatNumber(metrics?.active_subscriptions || 0),
      change: '+8.2%',
      trend: 'up',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    },
    {
      title: 'Average Revenue Per User',
      value: formatCurrency(metrics?.average_revenue_per_user || 0),
      change: `${metrics?.churn_rate ? '-' : '+'}${formatPercentage(metrics?.churn_rate || 0)}`,
      trend: metrics?.churn_rate && metrics.churn_rate > 3 ? 'down' : 'up',
      icon: CreditCard,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    }
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, index) => (
          <Card key={index} className={`${kpi.bgColor} ${kpi.borderColor} border`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{kpi.title}</p>
                  <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
                  <div className="flex items-center mt-2">
                    {kpi.trend === 'up' ? (
                      <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm font-medium ${
                      kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {kpi.change}
                    </span>
                    <span className="text-sm text-muted-foreground ml-1">vs last month</span>
                  </div>
                </div>
                <div className={`${kpi.color} p-3 rounded-full bg-white`}>
                  <kpi.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Financial Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Customer Lifetime Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {formatCurrency(metrics?.lifetime_value || 0)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Average customer value over 24 months
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Churn Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {formatPercentage(metrics?.churn_rate || 0)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Monthly subscription cancellation rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Annual Recurring Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {formatCurrency(metrics?.annual_recurring_revenue || 0)}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Projected annual subscription revenue
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default FinancialOverview;