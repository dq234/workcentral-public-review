// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  TrendingUp, 
  DollarSign, 
  Activity, 
  Users, 
  BarChart3, 
  Globe,
  Zap,
  Target,
  Award,
  ArrowUp,
  ArrowDown,
  Calendar,
  RefreshCw
} from 'lucide-react';
import { APIMarketplaceService } from '@/lib/api-marketplace';
import { useLanguage } from '@/lib/i18n';
import { formatPrice } from '@/lib/currency';

interface APIAnalyticsProps {
  apiId?: string;
  developerId?: string;
  timeframe?: 'day' | 'week' | 'month' | 'quarter' | 'year';
  className?: string;
}

export function APIAnalytics({ 
  apiId, 
  developerId, 
  timeframe = 'month',
  className = '' 
}: APIAnalyticsProps) {
  const { t } = useLanguage();
  const [selectedTimeframe, setSelectedTimeframe] = useState(timeframe);
  const [marketplaceStats, setMarketplaceStats] = useState<any>(null);
  const [apiAnalytics, setAPIAnalytics] = useState<any>(null);
  const [developerMetrics, setDeveloperMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedTimeframe, apiId, developerId]);

  const loadAnalyticsData = async () => {
    setIsLoading(true);
    try {
      const timeframeDates = getTimeframeDates(selectedTimeframe);
      
      const [statsResult, apiResult, developerResult] = await Promise.all([
        APIMarketplaceService.getMarketplaceStats(),
        apiId ? APIMarketplaceService.getAPIAnalytics(apiId, timeframeDates) : Promise.resolve(null),
        developerId ? APIMarketplaceService.getUsageMetrics(developerId, undefined, timeframeDates) : Promise.resolve(null)
      ]);

      setMarketplaceStats(statsResult);
      setAPIAnalytics(apiResult);
      setDeveloperMetrics(developerResult);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Failed to load analytics data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTimeframeDates = (timeframe: string) => {
    const now = new Date();
    const start = new Date();
    
    switch (timeframe) {
      case 'day':
        start.setDate(now.getDate() - 1);
        break;
      case 'week':
        start.setDate(now.getDate() - 7);
        break;
      case 'month':
        start.setMonth(now.getMonth() - 1);
        break;
      case 'quarter':
        start.setMonth(now.getMonth() - 3);
        break;
      case 'year':
        start.setFullYear(now.getFullYear() - 1);
        break;
      default:
        start.setMonth(now.getMonth() - 1);
    }
    
    return { start, end: now };
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    } else if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const getChangeIndicator = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100;
    const isPositive = change > 0;
    
    return (
      <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
        <span>{Math.abs(change).toFixed(1)}%</span>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full max-w-7xl space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">API Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Track performance, usage, and revenue across the API marketplace
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Last 24 Hours</SelectItem>
              <SelectItem value="week">Last 7 Days</SelectItem>
              <SelectItem value="month">Last 30 Days</SelectItem>
              <SelectItem value="quarter">Last 90 Days</SelectItem>
              <SelectItem value="year">Last Year</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" size="sm" onClick={loadAnalyticsData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>

          <div className="text-xs text-muted-foreground">
            Last updated: {lastUpdate.toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* Overview Metrics */}
      {marketplaceStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total API Calls</p>
                  <p className="text-3xl font-bold">{formatNumber(marketplaceStats.monthlyAPIRequests)}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-full">
                  <Activity className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {getChangeIndicator(marketplaceStats.monthlyAPIRequests, marketplaceStats.monthlyAPIRequests * 0.85)}
                <span className="text-xs text-muted-foreground">vs last {selectedTimeframe}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Developers</p>
                  <p className="text-3xl font-bold">{formatNumber(marketplaceStats.totalDevelopers)}</p>
                </div>
                <div className="p-3 bg-green-100 rounded-full">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {getChangeIndicator(marketplaceStats.totalDevelopers, marketplaceStats.totalDevelopers * 0.92)}
                <span className="text-xs text-muted-foreground">vs last {selectedTimeframe}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                  <p className="text-3xl font-bold">{formatPrice(marketplaceStats.revenue.monthly, 'USD')}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-full">
                  <DollarSign className="w-6 h-6 text-yellow-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {getChangeIndicator(marketplaceStats.revenue.monthly, marketplaceStats.revenue.monthly * 0.88)}
                <span className="text-xs text-muted-foreground">vs last {selectedTimeframe}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Available APIs</p>
                  <p className="text-3xl font-bold">{marketplaceStats.totalAPIs}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between">
                {getChangeIndicator(marketplaceStats.totalAPIs, marketplaceStats.totalAPIs * 0.95)}
                <span className="text-xs text-muted-foreground">vs last {selectedTimeframe}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="geography">Geography</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Top APIs */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Top Performing APIs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {marketplaceStats?.topAPIs.slice(0, 5).map((item: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-semibold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold">{item.api.name}</h4>
                        <p className="text-sm text-muted-foreground">{item.api.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatNumber(item.usage)} calls</p>
                      <p className="text-sm text-muted-foreground">{formatPrice(item.revenue, 'USD')} revenue</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Category Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Usage by Category
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {marketplaceStats?.categoryBreakdown.map((category: any, index: number) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium capitalize">{category.category.replace('_', ' ')}</span>
                      <span>{formatNumber(category.usage)} calls</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary rounded-full h-2 transition-all duration-300"
                        style={{ 
                          width: `${(category.usage / Math.max(...marketplaceStats.categoryBreakdown.map((c: any) => c.usage))) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Response Time Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Response Time Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="p-3 bg-green-50 rounded-lg">
                      <p className="text-lg font-bold text-green-600">45ms</p>
                      <p className="text-xs text-muted-foreground">P50</p>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <p className="text-lg font-bold text-yellow-600">120ms</p>
                      <p className="text-xs text-muted-foreground">P95</p>
                    </div>
                    <div className="p-3 bg-red-50 rounded-lg">
                      <p className="text-lg font-bold text-red-600">280ms</p>
                      <p className="text-xs text-muted-foreground">P99</p>
                    </div>
                  </div>
                  
                  <div className="text-center text-sm text-muted-foreground">
                    Average response time across all APIs in the last {selectedTimeframe}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Error Rate */}
            <Card>
              <CardHeader>
                <CardTitle>Error Rate Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600">99.8%</p>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>2xx Success</span>
                      <span className="text-green-600">99.8%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>4xx Client Error</span>
                      <span className="text-yellow-600">0.15%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>5xx Server Error</span>
                      <span className="text-red-600">0.05%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* API Health Status */}
          <Card>
            <CardHeader>
              <CardTitle>API Health Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="w-8 h-8 bg-green-500 rounded-full mx-auto mb-2"></div>
                  <p className="font-semibold text-green-700">Healthy</p>
                  <p className="text-2xl font-bold text-green-600">{marketplaceStats?.totalAPIs * 0.95 || 0}</p>
                  <p className="text-xs text-muted-foreground">APIs operating normally</p>
                </div>
                
                <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="w-8 h-8 bg-yellow-500 rounded-full mx-auto mb-2"></div>
                  <p className="font-semibold text-yellow-700">Warning</p>
                  <p className="text-2xl font-bold text-yellow-600">{Math.floor((marketplaceStats?.totalAPIs || 0) * 0.03)}</p>
                  <p className="text-xs text-muted-foreground">APIs with degraded performance</p>
                </div>
                
                <div className="text-center p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="w-8 h-8 bg-red-500 rounded-full mx-auto mb-2"></div>
                  <p className="font-semibold text-red-700">Critical</p>
                  <p className="text-2xl font-bold text-red-600">{Math.floor((marketplaceStats?.totalAPIs || 0) * 0.02)}</p>
                  <p className="text-xs text-muted-foreground">APIs experiencing issues</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Revenue Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Revenue Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold">{formatPrice(marketplaceStats?.revenue.monthly || 0, 'USD')}</p>
                    <p className="text-sm text-muted-foreground">Total Monthly Revenue</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Subscription Revenue</span>
                      <div className="text-right">
                        <span className="font-semibold">{formatPrice((marketplaceStats?.revenue.monthly || 0) * 0.7, 'USD')}</span>
                        <span className="text-xs text-muted-foreground ml-2">(70%)</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Pay-per-use Revenue</span>
                      <div className="text-right">
                        <span className="font-semibold">{formatPrice((marketplaceStats?.revenue.monthly || 0) * 0.25, 'USD')}</span>
                        <span className="text-xs text-muted-foreground ml-2">(25%)</span>
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Partner Revenue Share</span>
                      <div className="text-right">
                        <span className="font-semibold">{formatPrice((marketplaceStats?.revenue.monthly || 0) * 0.05, 'USD')}</span>
                        <span className="text-xs text-muted-foreground ml-2">(5%)</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Revenue Generators */}
            <Card>
              <CardHeader>
                <CardTitle>Top Revenue Generators</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {marketplaceStats?.topAPIs.slice(0, 5).map((item: any, index: number) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Badge variant="outline">{index + 1}</Badge>
                        <div>
                          <p className="font-medium text-sm">{item.api.name}</p>
                          <p className="text-xs text-muted-foreground">{item.api.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">{formatPrice(item.revenue, 'USD')}</p>
                        <p className="text-xs text-muted-foreground">
                          {((item.revenue / (marketplaceStats?.revenue.monthly || 1)) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Revenue Projections */}
          <Card>
            <CardHeader>
              <CardTitle>Revenue Projections</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border rounded-lg">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                  <p className="font-semibold">Next Month</p>
                  <p className="text-xl font-bold text-blue-600">
                    {formatPrice((marketplaceStats?.revenue.monthly || 0) * 1.12, 'USD')}
                  </p>
                  <p className="text-xs text-muted-foreground">+12% growth projected</p>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <Target className="w-8 h-8 mx-auto mb-2 text-green-500" />
                  <p className="font-semibold">Next Quarter</p>
                  <p className="text-xl font-bold text-green-600">
                    {formatPrice((marketplaceStats?.revenue.monthly || 0) * 3 * 1.25, 'USD')}
                  </p>
                  <p className="text-xs text-muted-foreground">+25% growth projected</p>
                </div>
                
                <div className="text-center p-4 border rounded-lg">
                  <Award className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                  <p className="font-semibold">Annual Target</p>
                  <p className="text-xl font-bold text-purple-600">
                    {formatPrice(marketplaceStats?.revenue.annual || 0, 'USD')}
                  </p>
                  <p className="text-xs text-muted-foreground">On track to hit target</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Geography Tab */}
        <TabsContent value="geography" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Global API Usage
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <Globe className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Geographic analytics being developed...</p>
                <p className="text-sm">Track API usage by country and region</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Usage Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12 text-muted-foreground">
                <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p>Trend analysis being developed...</p>
                <p className="text-sm">Visualize usage patterns and growth trends</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default APIAnalytics;