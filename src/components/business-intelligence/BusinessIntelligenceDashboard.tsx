import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  Target, 
  Database,
  Brain,
  Download,
  RefreshCw,
  Settings
} from 'lucide-react';
import { businessIntelligenceService, ChartData, KpiMetric } from '@/services/businessIntelligenceService';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface BiDashboardProps {
  workspaceId: string;
}

export const BusinessIntelligenceDashboard: React.FC<BiDashboardProps> = ({
  workspaceId
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [insights, setInsights] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any[]>([]);
  const [datasets, setDatasets] = useState<any[]>([]);
  const [widgets, setWidgets] = useState<any[]>([]);

  const [mockMetrics] = useState<KpiMetric[]>([
    {
      name: 'Total Revenue',
      value: 125340,
      target: 150000,
      change: 12.5,
      changeType: 'increase',
      format: 'currency'
    },
    {
      name: 'Active Users',
      value: 2847,
      target: 3000,
      change: 8.2,
      changeType: 'increase',
      format: 'number'
    },
    {
      name: 'Conversion Rate',
      value: 3.8,
      target: 4.5,
      change: 2.1,
      changeType: 'decrease',
      format: 'percentage'
    },
    {
      name: 'Customer Satisfaction',
      value: 4.6,
      target: 4.8,
      change: 5.2,
      changeType: 'increase',
      format: 'number'
    }
  ]);

  const [mockChartData] = useState<ChartData>({
    type: 'line',
    data: [],
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{
      label: 'Revenue',
      data: [12000, 19000, 15000, 25000, 22000, 30000],
      borderColor: 'hsl(var(--primary))',
      backgroundColor: 'hsl(var(--primary) / 0.1)'
    }]
  });

  useEffect(() => {
    loadDashboardData();
  }, [workspaceId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [insightsData, alertsData, kpisData, datasetsData, widgetsData] = await Promise.all([
        businessIntelligenceService.getInsights(workspaceId),
        businessIntelligenceService.getAlerts(workspaceId),
        businessIntelligenceService.getKpis(workspaceId),
        businessIntelligenceService.getDatasets(workspaceId),
        businessIntelligenceService.getDashboardWidgets(workspaceId)
      ]);

      setInsights(insightsData);
      setAlerts(alertsData);
      setKpis(kpisData);
      setDatasets(datasetsData);
      setWidgets(widgetsData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
    toast.success('Dashboard refreshed');
  };

  const formatValue = (value: number, format: string) => {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD'
        }).format(value);
      case 'percentage':
        return `${value.toFixed(1)}%`;
      default:
        return new Intl.NumberFormat('en-US').format(value);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="space-y-2">
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-8 bg-muted rounded w-1/2"></div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Business Intelligence</h1>
          <p className="text-muted-foreground">
            Advanced analytics and insights for data-driven decisions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {mockMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {metric.name}
              </CardTitle>
              <div className="h-4 w-4 text-muted-foreground">
                {metric.changeType === 'increase' ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatValue(metric.value, metric.format)}
              </div>
              <div className="flex items-center justify-between mt-2">
                <p className={`text-xs ${
                  metric.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {metric.changeType === 'increase' ? '+' : '-'}{metric.change}% from last period
                </p>
                {metric.target && (
                  <span className="text-xs text-muted-foreground">
                    Target: {formatValue(metric.target, metric.format)}
                  </span>
                )}
              </div>
              {metric.target && (
                <Progress 
                  value={(metric.value / metric.target) * 100} 
                  className="mt-2"
                />
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="datasets">Data Sources</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Revenue Trend
                </CardTitle>
                <CardDescription>
                  Monthly revenue performance over the last 6 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px] flex items-center justify-center border rounded-lg">
                  <div className="text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">
                      Chart visualization would be rendered here
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Performance Metrics
                </CardTitle>
                <CardDescription>
                  Key performance indicators and targets
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {mockMetrics.slice(0, 3).map((metric, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{metric.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {formatValue(metric.value, metric.format)} / {formatValue(metric.target || 0, metric.format)}
                      </span>
                    </div>
                    <Progress value={metric.target ? (metric.value / metric.target) * 100 : 0} />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Analytics Activity</CardTitle>
              <CardDescription>
                Latest data processing and insight generation activities
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    title: 'Sales data refreshed',
                    description: 'Q4 sales metrics updated with latest transaction data',
                    time: '2 minutes ago',
                    type: 'data'
                  },
                  {
                    title: 'Anomaly detected',
                    description: 'Unusual spike in customer acquisition costs',
                    time: '15 minutes ago',
                    type: 'alert'
                  },
                  {
                    title: 'Report generated',
                    description: 'Monthly performance report for executive team',
                    time: '1 hour ago',
                    type: 'report'
                  }
                ].map((activity, index) => (
                  <div key={index} className="flex items-start space-x-4 p-4 border rounded-lg">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                      {activity.type === 'data' && <Database className="h-4 w-4 text-primary" />}
                      {activity.type === 'alert' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                      {activity.type === 'report' && <BarChart3 className="h-4 w-4 text-blue-500" />}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium">{activity.title}</h4>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2" />
                AI-Powered Insights
              </CardTitle>
              <CardDescription>
                Automated insights and recommendations based on your data
              </CardDescription>
            </CardHeader>
            <CardContent>
              {insights.length === 0 ? (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">
                    No insights available yet. AI insights will appear as your data is analyzed.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {insights.map((insight, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{insight.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {insight.description}
                          </p>
                        </div>
                        <Badge variant={
                          insight.impact_level === 'critical' ? 'destructive' :
                          insight.impact_level === 'high' ? 'default' :
                          'secondary'
                        }>
                          {insight.impact_level}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs text-muted-foreground">
                          Confidence: {Math.round(insight.confidence_score * 100)}%
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {insight.insight_type}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Data Alerts & Notifications
              </CardTitle>
              <CardDescription>
                Real-time alerts for important data events and thresholds
              </CardDescription>
            </CardHeader>
            <CardContent>
              {alerts.length === 0 ? (
                <div className="text-center py-8">
                  <AlertTriangle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">
                    No active alerts. Configure alert rules to monitor your key metrics.
                  </p>
                  <Button className="mt-4">Configure Alerts</Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {alerts.map((alert, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-medium">{alert.alert_name}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            {alert.description}
                          </p>
                        </div>
                        <Badge variant="destructive">
                          Active
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="datasets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="h-5 w-5 mr-2" />
                Data Sources
              </CardTitle>
              <CardDescription>
                Connected data sources and datasets for analytics
              </CardDescription>
            </CardHeader>
            <CardContent>
              {datasets.length === 0 ? (
                <div className="text-center py-8">
                  <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm text-muted-foreground">
                    No data sources configured yet. Connect your data sources to start analyzing.
                  </p>
                  <Button className="mt-4">Add Data Source</Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {datasets.map((dataset, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <CardTitle className="text-lg">{dataset.name}</CardTitle>
                        <CardDescription>{dataset.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <Badge>{dataset.data_source_type}</Badge>
                          <span className="text-xs text-muted-foreground">
                            {dataset.last_refresh ? `Updated ${new Date(dataset.last_refresh).toLocaleDateString()}` : 'Never updated'}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Scheduled Reports</CardTitle>
              <CardDescription>
                Automated reports and data exports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground">
                  No scheduled reports configured yet.
                </p>
                <Button className="mt-4">Create Report</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};