import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, Users, Target, DollarSign, Activity, 
  BarChart3, Zap, Brain, Calendar, MessageSquare,
  ArrowUpRight, ArrowDownRight, Minus
} from 'lucide-react';
import { useUnifiedCustomerData } from '../hooks/useUnifiedCustomerData';

interface SalesAnalyticsProps {
  deals: any[];
  leads: any[];
  salesReps: any[];
}

const EnhancedSalesAnalytics: React.FC<SalesAnalyticsProps> = ({ 
  deals = [], 
  leads = [], 
  salesReps = [] 
}) => {
  const [timeframe, setTimeframe] = useState('month');
  const { metrics, loading } = useUnifiedCustomerData();

  // Advanced Analytics Calculations
  const calculateConversionRate = () => {
    const convertedLeads = leads.filter(l => l.status === 'Converted').length;
    return leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;
  };

  const calculateAverageDealSize = () => {
    const closedDeals = deals.filter(d => d.stage === 'Closed Won');
    const totalValue = closedDeals.reduce((sum, deal) => sum + deal.value, 0);
    return closedDeals.length > 0 ? Math.round(totalValue / closedDeals.length) : 0;
  };

  const calculateSalesCycle = () => {
    const closedDeals = deals.filter(d => d.stage === 'Closed Won');
    if (closedDeals.length === 0) return 0;
    
    const avgDays = closedDeals.reduce((sum, deal) => {
      const created = new Date(deal.createdAt);
      const closed = new Date(deal.updatedAt);
      const days = Math.floor((closed.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
      return sum + days;
    }, 0) / closedDeals.length;
    
    return Math.round(avgDays);
  };

  const analyticsMetrics = [
    {
      title: 'Conversion Rate',
      value: `${calculateConversionRate()}%`,
      change: '+5.2%',
      trend: 'up' as const,
      icon: Target,
      color: 'text-green-600'
    },
    {
      title: 'Avg Deal Size',
      value: `$${calculateAverageDealSize().toLocaleString()}`,
      change: '+12.8%',
      trend: 'up' as const,
      icon: DollarSign,
      color: 'text-blue-600'
    },
    {
      title: 'Sales Cycle',
      value: `${calculateSalesCycle()} days`,
      change: '-3.5%',
      trend: 'down' as const,
      icon: Calendar,
      color: 'text-purple-600'
    },
    {
      title: 'Win Rate',
      value: '68%',
      change: '+2.1%',
      trend: 'up' as const,
      icon: TrendingUp,
      color: 'text-orange-600'
    }
  ];

  const pipelineStages = [
    { name: 'Prospecting', count: deals.filter(d => d.stage === 'Prospecting').length, value: 0 },
    { name: 'Qualification', count: deals.filter(d => d.stage === 'Qualification').length, value: 0 },
    { name: 'Proposal', count: deals.filter(d => d.stage === 'Proposal').length, value: 0 },
    { name: 'Negotiation', count: deals.filter(d => d.stage === 'Negotiation').length, value: 0 },
    { name: 'Closed Won', count: deals.filter(d => d.stage === 'Closed Won').length, value: 0 }
  ];

  // Calculate stage values
  pipelineStages.forEach(stage => {
    stage.value = deals
      .filter(d => d.stage === stage.name)
      .reduce((sum, deal) => sum + deal.value, 0);
  });

  const topPerformers = [
    { name: 'Sarah Johnson', deals: 23, revenue: 450000, trend: 'up' },
    { name: 'Mike Chen', deals: 19, revenue: 380000, trend: 'up' },
    { name: 'Emily Davis', deals: 15, revenue: 290000, trend: 'neutral' },
    { name: 'James Wilson', deals: 12, revenue: 240000, trend: 'down' },
  ];

  const renderTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <ArrowUpRight className="h-4 w-4 text-green-500" />;
      case 'down': return <ArrowDownRight className="h-4 w-4 text-red-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  if (loading) {
    return <div className="p-6">Loading sales analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Sales Analytics & Intelligence</h2>
          <p className="text-muted-foreground">AI-powered insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          {['week', 'month', 'quarter', 'year'].map((period) => (
            <Button
              key={period}
              variant={timeframe === period ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTimeframe(period)}
              className="capitalize"
            >
              {period}
            </Button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {analyticsMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center justify-between">
                {metric.title}
                <metric.icon className={`h-4 w-4 ${metric.color}`} />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="text-2xl font-bold">{metric.value}</div>
                <Badge variant={metric.trend === 'up' ? 'default' : metric.trend === 'down' ? 'destructive' : 'secondary'}>
                  {renderTrendIcon(metric.trend)}
                  {metric.change}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="pipeline" className="space-y-4">
        <TabsList>
          <TabsTrigger value="pipeline">Pipeline Analysis</TabsTrigger>
          <TabsTrigger value="performance">Team Performance</TabsTrigger>
          <TabsTrigger value="forecast">AI Forecasting</TabsTrigger>
          <TabsTrigger value="automation">Sales Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="pipeline" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Pipeline by Stage
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pipelineStages.map((stage, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="font-medium">{stage.name}</div>
                        <div className="text-sm text-muted-foreground">{stage.count} deals</div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold">${stage.value.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">
                          {stage.count > 0 ? `$${Math.round(stage.value / stage.count).toLocaleString()} avg` : '$0 avg'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Pipeline Velocity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="text-sm text-green-700 mb-1">Fastest Moving Deals</div>
                    <div className="font-bold text-green-800">3 deals progressed this week</div>
                  </div>
                  <div className="p-4 bg-amber-50 rounded-lg">
                    <div className="text-sm text-amber-700 mb-1">Stalled Deals</div>
                    <div className="font-bold text-amber-800">5 deals need attention</div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-700 mb-1">Average Velocity</div>
                    <div className="font-bold text-blue-800">{calculateSalesCycle()} days per stage</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Top Performers This {timeframe}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topPerformers.map((performer, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium">{performer.name.split(' ').map(n => n[0]).join('')}</span>
                      </div>
                      <div>
                        <div className="font-medium">{performer.name}</div>
                        <div className="text-sm text-muted-foreground">{performer.deals} deals closed</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="font-bold">${performer.revenue.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Revenue</div>
                      </div>
                      {renderTrendIcon(performer.trend)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecast" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI Revenue Forecast
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="text-sm text-blue-700 mb-1">Next 30 Days</div>
                    <div className="font-bold text-blue-800 text-xl">$485,000</div>
                    <div className="text-sm text-blue-600">87% confidence</div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="text-sm text-purple-700 mb-1">Next Quarter</div>
                    <div className="font-bold text-purple-800 text-xl">$1.2M</div>
                    <div className="text-sm text-purple-600">79% confidence</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Goal Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Monthly Target</span>
                      <span>78% achieved</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Quarterly Target</span>
                      <span>65% achieved</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Active Automations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Lead Scoring</div>
                      <div className="text-sm text-muted-foreground">Auto-score new leads</div>
                    </div>
                    <Badge>Active</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Follow-up Reminders</div>
                      <div className="text-sm text-muted-foreground">Notify reps of overdue tasks</div>
                    </div>
                    <Badge>Active</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">Deal Alerts</div>
                      <div className="text-sm text-muted-foreground">Alert on stalled deals</div>
                    </div>
                    <Badge variant="secondary">Paused</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Communication Automation
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <div className="font-medium mb-2">This Week's Activity</div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Emails sent</span>
                        <span className="font-medium">124</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Follow-ups scheduled</span>
                        <span className="font-medium">38</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tasks created</span>
                        <span className="font-medium">67</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedSalesAnalytics;