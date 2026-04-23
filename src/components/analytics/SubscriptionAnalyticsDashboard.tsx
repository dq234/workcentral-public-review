import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  DollarSign, 
  Calendar,
  Target,
  BarChart3,
  PieChart
} from "lucide-react";
import { subscriptionAnalytics, SubscriptionMetrics, TrialAnalytics } from "@/services/analytics/subscriptionAnalyticsService";
import { useAuth } from "@/hooks/useAuth";

export const SubscriptionAnalyticsDashboard = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<SubscriptionMetrics | null>(null);
  const [trialAnalytics, setTrialAnalytics] = useState<TrialAnalytics | null>(null);
  const [mrrTrend, setMrrTrend] = useState<Array<{ date: string; mrr: number; arr: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user?.id) return;

      try {
        setLoading(true);
        // In a real implementation, get workspace_id from user profile
        const workspaceId = user.id; // Temporary - should be actual workspace ID

        const [metricsData, trialsData, trendData] = await Promise.all([
          subscriptionAnalytics.getSubscriptionMetrics(workspaceId),
          subscriptionAnalytics.getTrialAnalytics(workspaceId),
          subscriptionAnalytics.calculateMRRTrend(workspaceId, 6),
        ]);

        setMetrics(metricsData);
        setTrialAnalytics(trialsData);
        setMrrTrend(trendData);
      } catch (error) {
        console.error("Failed to fetch analytics:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user]);

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader className="pb-2">
                <div className="h-4 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 bg-muted rounded w-3/4"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => 
    new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(amount);

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Subscription Analytics</h1>
          <p className="text-muted-foreground">Track your subscription metrics and revenue performance</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trials">Trial Analytics</TabsTrigger>
          <TabsTrigger value="revenue">Revenue Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Monthly Recurring Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(metrics?.mrr || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  ARR: {formatCurrency(metrics?.arr || 0)}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{metrics?.customerCount || 0}</div>
                <p className="text-xs text-muted-foreground">
                  {metrics?.paidCustomers || 0} paid • {metrics?.trialCustomers || 0} trial
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Trial Conversion Rate</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPercentage(metrics?.trialConversionRate || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  Last 30 days
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
                {(metrics?.churnRate || 0) > 5 ? (
                  <TrendingUp className="h-4 w-4 text-destructive" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-success" />
                )}
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPercentage(metrics?.churnRate || 0)}</div>
                <p className="text-xs text-muted-foreground">
                  Monthly churn rate
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Customer Metrics */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Customer Lifetime Value</CardTitle>
                <CardDescription>Average revenue per customer</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{formatCurrency(metrics?.ltv || 0)}</div>
                <div className="mt-4 text-sm text-muted-foreground">
                  CAC: {formatCurrency(metrics?.cac || 0)}
                </div>
                <div className="mt-2">
                  <Badge variant={((metrics?.ltv || 0) / (metrics?.cac || 1)) > 3 ? "default" : "destructive"}>
                    LTV/CAC: {((metrics?.ltv || 0) / (metrics?.cac || 1)).toFixed(1)}x
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Customer Distribution</CardTitle>
                <CardDescription>Breakdown by subscription status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Paid Customers</span>
                    <span>{metrics?.paidCustomers || 0}</span>
                  </div>
                  <Progress 
                    value={((metrics?.paidCustomers || 0) / Math.max(metrics?.customerCount || 1, 1)) * 100} 
                    className="h-2" 
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Trial Customers</span>
                    <span>{metrics?.trialCustomers || 0}</span>
                  </div>
                  <Progress 
                    value={((metrics?.trialCustomers || 0) / Math.max(metrics?.customerCount || 1, 1)) * 100} 
                    className="h-2" 
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trials" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Trials</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{trialAnalytics?.totalTrials || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Trials</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{trialAnalytics?.activeTrials || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversions</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{trialAnalytics?.conversions || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatPercentage(trialAnalytics?.conversionRate || 0)}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Drop-off Analysis</CardTitle>
                <CardDescription>Where trials are dropping off</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(trialAnalytics?.dropOffStages || {}).map(([stage, count]) => (
                  <div key={stage} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="capitalize">{stage.replace('_', ' ')}</span>
                      <span>{count}</span>
                    </div>
                    <Progress 
                      value={(count / Math.max(trialAnalytics?.totalTrials || 1, 1)) * 100} 
                      className="h-2" 
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Time to Conversion</CardTitle>
                <CardDescription>Average time from trial start to conversion</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {(trialAnalytics?.averageTimeToConversion || 0).toFixed(1)} days
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Optimal range: 7-14 days
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="revenue" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trend</CardTitle>
              <CardDescription>MRR and ARR over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mrrTrend.map((data, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                    <span className="font-medium">{new Date(data.date).toLocaleDateString()}</span>
                    <div className="text-right">
                      <div className="font-bold">{formatCurrency(data.mrr)}</div>
                      <div className="text-sm text-muted-foreground">MRR</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};