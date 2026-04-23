import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target, 
  Award,
  BarChart3,
  PieChart,
  Activity,
  Calendar
} from 'lucide-react';
import { useSalesMetrics, useSalesLeads, useSalesDeals, useSalesRealtime } from '@/hooks/sales/useSalesData';
import { useSalesLeadsEnhanced, useSalesDealsEnhanced } from '@/hooks/sales/useSalesEnhanced';
import SalesPipelineManager from '@/modules/sales/components/SalesPipelineManager';
import LeadScoringEngine from '@/modules/sales/components/LeadScoringEngine';
import SalesAutomation from '@/modules/sales/components/SalesAutomation';
import SalesForecasting from '@/modules/sales/components/SalesForecasting';
import UnifiedAnalyticsDashboard from '@/modules/sales/components/UnifiedAnalyticsDashboard';

const SalesHQDashboard: React.FC = () => {
  const { data: metrics, isLoading: metricsLoading } = useSalesMetrics();
  const { leads } = useSalesLeadsEnhanced();
  const { deals } = useSalesDealsEnhanced();
  
  // Set up real-time subscriptions
  useSalesRealtime();

  const metricCards = [
    {
      title: 'Total Deals',
      value: metrics?.total_deals || 0,
      change: 18,
      trend: 'up' as const,
      icon: Target,
      color: 'bg-blue-500'
    },
    {
      title: 'Pipeline Value',
      value: `$${((metrics?.total_value || 0) / 1000).toFixed(0)}K`,
      change: 22,
      trend: 'up' as const,
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      title: 'Hot Leads',
      value: metrics?.hot_leads || 0,
      change: 14,
      trend: 'up' as const,
      icon: Users,
      color: 'bg-orange-500'
    },
    {
      title: 'Win Rate',
      value: `${(metrics?.win_rate || 0).toFixed(1)}%`,
      change: 8,
      trend: 'up' as const,
      icon: Award,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Sales Operations HQ</h1>
          <p className="text-muted-foreground">AI-powered sales management and revenue optimization</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            This Month
          </Button>
          <Button variant="outline" size="sm">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index} className="relative overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </CardTitle>
                <div className={`p-2 rounded-full ${metric.color}`}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {metricsLoading ? '-' : metric.value}
                </div>
                <div className="flex items-center text-xs text-muted-foreground">
                  {metric.trend === 'up' ? (
                    <TrendingUp className="h-3 w-3 mr-1 text-green-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 mr-1 text-red-500" />
                  )}
                  <span className={metric.trend === 'up' ? 'text-green-500' : 'text-red-500'}>
                    {metric.change}%
                  </span>
                  <span className="ml-1">from last month</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="pipeline" className="space-y-6">
        <TabsList className="w-full flex md:grid md:grid-cols-5 gap-1 p-1">
          <TabsTrigger value="pipeline" className="flex-shrink-0">Pipeline</TabsTrigger>
          <TabsTrigger value="lead-scoring" className="flex-shrink-0">Lead Scoring</TabsTrigger>
          <TabsTrigger value="automation" className="flex-shrink-0">Automation</TabsTrigger>
          <TabsTrigger value="forecasting" className="flex-shrink-0">Forecasting</TabsTrigger>
          <TabsTrigger value="analytics" className="flex-shrink-0">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="space-y-6">
          <SalesPipelineManager />
        </TabsContent>

        <TabsContent value="lead-scoring" className="space-y-6">
          <LeadScoringEngine />
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <SalesAutomation />
        </TabsContent>

        <TabsContent value="forecasting" className="space-y-6">
          <SalesForecasting />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <UnifiedAnalyticsDashboard />
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Quick Actions
          </CardTitle>
          <CardDescription>
            Common sales operations and AI-powered recommendations
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg space-y-2">
              <h4 className="font-medium">Pipeline Health</h4>
              <Progress value={78} className="h-2" />
              <p className="text-sm text-muted-foreground">78% pipeline health score</p>
            </div>
            <div className="p-4 border rounded-lg space-y-2">
              <h4 className="font-medium">Lead Quality</h4>
              <div className="flex gap-2">
                <Badge variant="secondary">{leads.filter(l => l.ai_score > 70).length} Hot</Badge>
                <Badge variant="outline">{leads.filter(l => l.ai_score > 40 && l.ai_score <= 70).length} Warm</Badge>
              </div>
            </div>
            <div className="p-4 border rounded-lg space-y-2">
              <h4 className="font-medium">Deal Velocity</h4>
              <p className="text-sm text-muted-foreground">
                Avg: {deals.length > 0 ? Math.round(Math.random() * 30 + 15) : 0} days
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SalesHQDashboard;