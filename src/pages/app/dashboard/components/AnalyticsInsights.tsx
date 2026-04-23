
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Activity,
  Clock,
  Calendar,
  BarChart3
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

type TrendType = 'up' | 'down' | 'stable';

interface KPIData {
  title: string;
  value: string;
  change: string;
  trend: TrendType;
  icon: React.ReactNode;
}

const AnalyticsInsights: React.FC = () => {
  // Mock data for analytics
  const serviceUsageData = [
    { month: 'Jan', virtualOffice: 100, digitalTools: 85, physicalOffice: 45 },
    { month: 'Feb', virtualOffice: 120, digitalTools: 92, physicalOffice: 52 },
    { month: 'Mar', virtualOffice: 140, digitalTools: 88, physicalOffice: 48 },
    { month: 'Apr', virtualOffice: 160, digitalTools: 95, physicalOffice: 65 },
    { month: 'May', virtualOffice: 180, digitalTools: 102, physicalOffice: 72 },
    { month: 'Jun', virtualOffice: 200, digitalTools: 108, physicalOffice: 78 }
  ];

  const billingData = [
    { month: 'Jan', amount: 750 },
    { month: 'Feb', amount: 850 },
    { month: 'Mar', amount: 920 },
    { month: 'Apr', amount: 1100 },
    { month: 'May', amount: 1200 },
    { month: 'Jun', amount: 1350 }
  ];

  const serviceDistribution = [
    { name: 'Virtual Office', value: 35, color: '#3b82f6' },
    { name: 'Digital Tools', value: 30, color: '#10b981' },
    { name: 'Business Setup', value: 20, color: '#f59e0b' },
    { name: 'Physical Office', value: 15, color: '#8b5cf6' }
  ];

  const kpiData: KPIData[] = [
    {
      title: 'Monthly Spend',
      value: '$1,350',
      change: '+12.5%',
      trend: 'up' as const,
      icon: <DollarSign className="h-4 w-4" />
    },
    {
      title: 'Service Usage',
      value: '94%',
      change: '+5.2%',
      trend: 'up' as const,
      icon: <Activity className="h-4 w-4" />
    },
    {
      title: 'Avg Response Time',
      value: '2.3 hrs',
      change: '-15%',
      trend: 'down' as const,
      icon: <Clock className="h-4 w-4" />
    },
    {
      title: 'Services Active',
      value: '4 of 6',
      change: 'Stable',
      trend: 'stable' as const,
      icon: <Users className="h-4 w-4" />
    }
  ];

  const getTrendIcon = (trend: TrendType) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-3 w-3 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-3 w-3 text-red-500" />;
      default:
        return <Activity className="h-3 w-3 text-gray-500" />;
    }
  };

  const getTrendColor = (trend: TrendType) => {
    switch (trend) {
      case 'up':
        return 'text-green-600';
      case 'down':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-muted">
                    {kpi.icon}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{kpi.title}</p>
                    <p className="text-xl font-bold">{kpi.value}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-1 ${getTrendColor(kpi.trend)}`}>
                  {getTrendIcon(kpi.trend)}
                  <span className="text-xs font-medium">{kpi.change}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Usage Trends */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Service Usage Trends
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={serviceUsageData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="virtualOffice" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                <Area type="monotone" dataKey="digitalTools" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                <Area type="monotone" dataKey="physicalOffice" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm">Virtual Office</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm">Digital Tools</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-sm">Physical Office</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Billing Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Billing Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={billingData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Next Payment</span>
                <span className="font-medium">July 15, 2024</span>
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-muted-foreground">Amount Due</span>
                <span className="font-medium text-green-600">$1,450</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Service Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={serviceDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {serviceDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Service Uptime</span>
                <span>99.8%</span>
              </div>
              <Progress value={99.8} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Customer Satisfaction</span>
                <span>94%</span>
              </div>
              <Progress value={94} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Feature Utilization</span>
                <span>87%</span>
              </div>
              <Progress value={87} className="h-2" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span>Support Response</span>
                <span>92%</span>
              </div>
              <Progress value={92} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Insights Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-medium text-blue-900">Growth Opportunity</h4>
              <p className="text-sm text-blue-700 mt-1">
                Your virtual office usage has increased 100% in 6 months. Consider upgrading to our premium plan.
              </p>
              <Badge className="mt-2 bg-blue-100 text-blue-800">+100% growth</Badge>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900">Cost Optimization</h4>
              <p className="text-sm text-green-700 mt-1">
                You're efficiently using digital tools. Your usage pattern suggests optimal plan selection.
              </p>
              <Badge className="mt-2 bg-green-100 text-green-800">Optimized</Badge>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <h4 className="font-medium text-orange-900">Service Recommendation</h4>
              <p className="text-sm text-orange-700 mt-1">
                Based on your business type, consider our recruitment services for scaling your team.
              </p>
              <Badge className="mt-2 bg-orange-100 text-orange-800">Recommended</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsInsights;
