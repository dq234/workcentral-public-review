import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useWidgetManagement } from "@/hooks/analytics/useWidgetManagement";
import { useReportGeneration } from "@/hooks/analytics/useReportGeneration";
import { useCustomerAnalytics } from "@/hooks/analytics/useCustomerAnalytics";
import { useUserAnalytics } from "@/hooks/analytics/useUserAnalytics";
import { usePerformanceAnalytics } from "@/hooks/analytics/usePerformanceAnalytics";
import { UserEngagementOverview } from "@/components/analytics/user/UserEngagementOverview";
import { UserActivityCharts } from "@/components/analytics/user/UserActivityCharts";
import { UserSegmentationAnalysis } from "@/components/analytics/user/UserSegmentationAnalysis";
import { UserJourneyAnalysis } from "@/components/analytics/user/UserJourneyAnalysis";
import { UserRetentionAnalysis } from "@/components/analytics/user/UserRetentionAnalysis";
import { SystemMetricsOverview } from "@/components/analytics/performance/SystemMetricsOverview";
import { ApiPerformanceCharts } from "@/components/analytics/performance/ApiPerformanceCharts";
import { UserExperienceMetrics } from "@/components/analytics/performance/UserExperienceMetrics";
import { ResourceUsageCharts } from "@/components/analytics/performance/ResourceUsageCharts";
import { RealtimeAnalyticsDashboard } from "@/components/analytics/realtime/RealtimeAnalyticsDashboard";
import { LiveVisitorTracking } from "@/components/analytics/realtime/LiveVisitorTracking";
import { ScheduleReportDialog, CustomFilterDialog, SupportAnalyticsDialog } from "@/components/analytics/actions";
import { useWorkspace } from "@/hooks/useWorkspace";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Eye, 
  Clock, 
  Target,
  Activity,
  Brain,
  Download,
  Calendar,
  Filter,
  RefreshCw,
  Zap,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  MessageSquare,
  FileText,
  UserCheck,
  Settings,
  TrendingDownIcon
} from 'lucide-react';

const ComprehensiveAnalyticsPage: React.FC = () => {
  const [dateRange, setDateRange] = useState('last_30_days');
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [selectedView, setSelectedView] = useState('overview');
  const { toast } = useToast();
  const { widgets, saveWidget, deleteWidget } = useWidgetManagement();
  const { reports, createReport, exportReport } = useReportGeneration();
  const { activeWorkspace } = useWorkspace();
  const { data: analyticsData, isLoading, error } = useCustomerAnalytics();
  const { data: userAnalyticsData, isLoading: userLoading } = useUserAnalytics(dateRange);
  const { data: performanceData, isLoading: performanceLoading } = usePerformanceAnalytics(dateRange);

  // Real workspace analytics data
  const weeklyActivityData = analyticsData?.usageData.dailyActiveUsers.map((users, index) => ({
    day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
    users,
    pageViews: users * 3.2, // Estimated page views per user
    conversions: Math.floor(users * 0.12) // Estimated conversion rate
  })) || [];

  const moduleUsageData = Object.entries(analyticsData?.usageData.moduleAdoption || {}).map(([name, usage], index) => ({
    name,
    usage: Math.min(usage * 10, 100), // Scale usage to percentage
    color: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'][index] || '#6b7280'
  }));

  const usageTrendsData = [
    { month: 'Jan', mobile: 320, desktop: 480, tablet: 120 },
    { month: 'Feb', mobile: 340, desktop: 520, tablet: 140 },
    { month: 'Mar', mobile: 380, desktop: 580, tablet: 160 },
    { month: 'Apr', mobile: 420, desktop: 620, tablet: 180 },
    { month: 'May', mobile: 450, desktop: 680, tablet: 200 },
    { month: 'Jun', mobile: 480, desktop: 720, tablet: 220 }
  ];

  const featureUsageData = [
    { feature: 'Real-time Chat', usage: 94, trend: 'up', change: '+12%' },
    { feature: 'Document Sharing', usage: 87, trend: 'up', change: '+8%' },
    { feature: 'Video Calls', usage: 76, trend: 'down', change: '-3%' },
    { feature: 'Task Management', usage: 82, trend: 'up', change: '+15%' },
    { feature: 'File Storage', usage: 91, trend: 'up', change: '+5%' }
  ];

  const smartRecommendations = [
    {
      title: 'Optimize Mobile Experience',
      description: 'Mobile usage increased 23% this month. Consider mobile-first improvements.',
      priority: 'high',
      impact: 'High Revenue Impact'
    },
    {
      title: 'Feature Adoption Campaign',
      description: 'Video calls feature has low adoption. User education could help.',
      priority: 'medium',
      impact: 'Medium User Engagement'
    },
    {
      title: 'Performance Enhancement',
      description: 'Page load times increased by 15%. Consider optimization.',
      priority: 'high',
      impact: 'High User Experience'
    }
  ];

  const keyMetrics = [
    { 
      label: 'Total Users', 
      value: analyticsData?.workspaceMetrics.totalUsers.toString() || '0', 
      change: '+12.5%', 
      trend: 'up' 
    },
    { 
      label: 'Active Users', 
      value: analyticsData?.workspaceMetrics.activeUsers.toString() || '0', 
      change: '+8.2%', 
      trend: 'up' 
    },
    { 
      label: 'Total Projects', 
      value: analyticsData?.workspaceMetrics.totalProjects.toString() || '0', 
      change: '+15.3%', 
      trend: 'up' 
    },
    { 
      label: 'Completed Tasks', 
      value: analyticsData?.workspaceMetrics.completedTasks.toString() || '0', 
      change: '+18.7%', 
      trend: 'up' 
    },
    { 
      label: 'Storage Used', 
      value: `${analyticsData?.workspaceMetrics.storageUsed.toFixed(1) || '0'}GB`, 
      change: '+6.8%', 
      trend: 'up' 
    },
    { 
      label: 'Uptime', 
      value: `${analyticsData?.performanceMetrics.uptime.toFixed(1) || '99.9'}%`, 
      change: '+0.1%', 
      trend: 'up' 
    }
  ];

  // Button handlers
  const handleExportReport = () => {
    toast({
      title: "Exporting Report",
      description: "Your analytics report is being generated and will be downloaded shortly.",
    });
    
    // Create a sample report
    const newReport = createReport({
      name: `Analytics Report - ${new Date().toLocaleDateString()}`,
      type: 'summary',
      reportType: 'daily',
      data: { dateRange, keyMetrics, featureUsageData }
    });
    
    // Export the report
    const exportResult = exportReport(newReport.id);
    
    if (exportResult.success) {
      setTimeout(() => {
        toast({
          title: "Report Ready",
          description: "Your analytics report has been exported successfully.",
        });
      }, 2000);
    }
  };

  const handleFiltersApply = (filters: any[]) => {
    toast({
      title: "Filters Applied",
      description: `Applied ${filters.length} custom filter(s) to analytics data.`,
    });
  };

  const handleViewUsageDetails = () => {
    setSelectedView('features');
    toast({
      title: "Usage Details",
      description: "Switched to detailed feature usage view.",
    });
  };

  const handleViewSupportAnalytics = () => {
    toast({
      title: "Support Analytics",
      description: "Support analytics dashboard is being enhanced.",
    });
  };

  const handleExploreUpgrade = () => {
    toast({
      title: "Explore Upgrade",
      description: "Premium analytics features available with upgrade.",
    });
  };

  const handleAIInsight = () => {
    toast({
      title: "AI Insights",
      description: "AI-powered recommendations based on your data patterns.",
    });
  };

  return (
    <>
      <Helmet>
        <title>Workspace Analytics | WorkCentral</title>
        <meta name="description" content="Comprehensive analytics and insights for your workspace - track usage, performance, and team activity" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin h-8 w-8 border-b-2 border-primary rounded-full"></div>
            <span className="ml-2 text-muted-foreground">Loading workspace analytics...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="p-6">
              <p className="text-destructive">Failed to load analytics data. Please try again later.</p>
            </CardContent>
          </Card>
        )}

        {/* Analytics Content */}
        {!isLoading && !error && (
          <div>
            {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
                <Brain className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Workspace Analytics
                </h1>
                <p className="text-muted-foreground text-lg">
                  Analytics and insights for {activeWorkspace?.name || 'your workspace'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                  <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                  <SelectItem value="last_90_days">Last 90 Days</SelectItem>
                  <SelectItem value="last_year">Last Year</SelectItem>
                </SelectContent>
              </Select>
              
              <Button 
                variant={isLiveMode ? "default" : "outline"} 
                onClick={() => setIsLiveMode(!isLiveMode)}
                className="flex items-center gap-2"
              >
                {isLiveMode ? <Zap className="h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
                {isLiveMode ? 'Live Mode' : 'Enable Live'}
              </Button>
              
              <ScheduleReportDialog>
                <Button variant="outline" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Schedule
                </Button>
              </ScheduleReportDialog>
              
              <CustomFilterDialog onFiltersApply={handleFiltersApply}>
                <Button variant="outline" className="flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filter
                </Button>
              </CustomFilterDialog>
              
              <SupportAnalyticsDialog>
                <Button variant="outline" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Support
                </Button>
              </SupportAnalyticsDialog>
              
              <Button onClick={handleExportReport} className="flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </div>
          </div>
          
          {/* Status Badges */}
          <div className="flex items-center gap-2 mt-4">
            <Badge variant="secondary" className="flex items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${isLiveMode ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              {isLiveMode ? 'Live Data' : 'Static Data'}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Brain className="h-3 w-3" />
              Workspace Data
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Award className="h-3 w-3" />
              Real-time Analytics
            </Badge>
          </div>
        </div>

        {/* AI Insights Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {smartRecommendations.map((rec, index) => (
            <Card key={index} className="relative overflow-hidden cursor-pointer hover:shadow-lg transition-shadow" onClick={handleAIInsight}>
              <div className={`absolute top-0 left-0 w-1 h-full ${
                rec.priority === 'high' ? 'bg-red-500' : 'bg-yellow-500'
              }`}></div>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">{rec.title}</CardTitle>
                  <Badge variant={rec.priority === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                    {rec.priority}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
                <Badge variant="outline" className="text-xs">{rec.impact}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          {keyMetrics.map((metric, index) => (
            <Card key={index}>
              <CardContent className="p-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">{metric.label}</p>
                  <div className="flex items-center justify-between">
                    <p className="text-2xl font-bold">{metric.value}</p>
                    <div className={`flex items-center gap-1 ${
                      metric.trend === 'up' ? 'text-green-600' : 'text-red-500'
                    }`}>
                      {metric.trend === 'up' ? 
                        <ArrowUpRight className="h-4 w-4" /> : 
                        <ArrowDownRight className="h-4 w-4" />
                      }
                      <span className="text-sm">{metric.change}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Analytics Tabs */}
        <Tabs value={selectedView} onValueChange={setSelectedView} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              User Analytics
            </TabsTrigger>
            <TabsTrigger value="performance" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Performance
            </TabsTrigger>
            <TabsTrigger value="features" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              Features
            </TabsTrigger>
            <TabsTrigger value="realtime" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Real-time
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly Activity Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Weekly Activity Trends
                  </CardTitle>
                  <CardDescription>User engagement and conversion patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={weeklyActivityData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="users" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                      <Area type="monotone" dataKey="conversions" stackId="2" stroke="#10b981" fill="#10b981" fillOpacity={0.8} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Module Usage */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Module Usage Distribution
                  </CardTitle>
                  <CardDescription>Feature adoption across platform modules</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={moduleUsageData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="usage"
                        label={({ name, usage }) => `${name}: ${usage}%`}
                      >
                        {moduleUsageData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Usage Trends */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Platform Usage Trends
                </CardTitle>
                <CardDescription>Cross-platform usage patterns over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={usageTrendsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="desktop" stroke="#3b82f6" strokeWidth={3} />
                    <Line type="monotone" dataKey="mobile" stroke="#10b981" strokeWidth={3} />
                    <Line type="monotone" dataKey="tablet" stroke="#f59e0b" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Feature Usage Analysis
                  <Button variant="ghost" size="sm" onClick={handleViewUsageDetails} className="ml-auto">
                    View Details
                  </Button>
                </CardTitle>
                <CardDescription>Adoption rates and performance metrics for platform features</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {featureUsageData.map((feature, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-medium">{feature.feature}</span>
                          <div className={`flex items-center gap-1 ${
                            feature.trend === 'up' ? 'text-green-600' : 'text-red-500'
                          }`}>
                            {feature.trend === 'up' ? 
                              <TrendingUp className="h-4 w-4" /> : 
                              <TrendingDown className="h-4 w-4" />
                            }
                            <span className="text-sm">{feature.change}</span>
                          </div>
                        </div>
                        <span className="text-sm font-medium">{feature.usage}%</span>
                      </div>
                      <Progress value={feature.usage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="realtime" className="space-y-6">
            <RealtimeAnalyticsDashboard />
            <LiveVisitorTracking />
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <UserEngagementOverview data={userAnalyticsData?.userEngagement || {
              totalUsers: 0,
              activeUsers: 0,
              newUsers: 0,
              returningUsers: 0,
              averageSessionDuration: 0,
              sessionsPerUser: 0,
              bounceRate: 0,
            }} />
            <UserActivityCharts data={userAnalyticsData?.userActivity || {
              dailyActiveUsers: [],
              hourlyActivity: [],
              featureUsage: [],
              pageViews: [],
            }} />
            <UserSegmentationAnalysis data={userAnalyticsData?.userSegmentation || {
              byRole: [],
              byActivity: [],
              byTenure: [],
            }} />
            <UserJourneyAnalysis data={userAnalyticsData?.userJourneys || {
              topPaths: [],
              dropOffPoints: [],
              commonActions: [],
            }} />
            <UserRetentionAnalysis data={userAnalyticsData?.retentionAnalysis || {
              dailyRetention: [],
              weeklyRetention: [],
              monthlyRetention: [],
              cohortData: [],
            }} />

            {/* Additional Action Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={handleViewSupportAnalytics}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Support Analytics
                  </CardTitle>
                  <CardDescription>Customer support performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" className="w-full">
                    View Support Analytics
                  </Button>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={handleExploreUpgrade}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5" />
                    Premium Features
                  </CardTitle>
                  <CardDescription>Unlock advanced analytics capabilities</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button className="w-full">
                    Explore Upgrade
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <SystemMetricsOverview data={performanceData?.systemMetrics || {
              avgResponseTime: 0,
              uptime: 0,
              errorRate: 0,
              throughput: 0,
              cpuUsage: 0,
              memoryUsage: 0,
              diskUsage: 0,
              networkLatency: 0,
            }} />
            <ApiPerformanceCharts data={performanceData?.apiPerformance || {
              endpointMetrics: [],
              statusCodes: [],
              slowestQueries: [],
            }} />
            <UserExperienceMetrics data={performanceData?.userExperience || {
              pageLoadTimes: [],
              coreWebVitals: {
                lcp: 0,
                fid: 0,
                cls: 0,
                fcp: 0,
                ttfb: 0,
              },
              bounceRateBySpeed: [],
            }} />
            <ResourceUsageCharts data={performanceData?.resourceUsage || {
              storageMetrics: {
                totalUsed: 0,
                totalAvailable: 0,
                usageByType: [],
                growthTrend: [],
              },
              bandwidthUsage: [],
              cdnMetrics: {
                hitRate: 0,
                avgResponseTime: 0,
                totalRequests: 0,
                dataTransferred: 0,
              },
            }} />
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <div className="mt-8 flex items-center justify-between p-6 bg-muted/50 rounded-lg">
          <div>
            <h3 className="font-semibold">Quick Actions</h3>
            <p className="text-sm text-muted-foreground">Manage your analytics and reports</p>
          </div>
          <div className="flex items-center gap-3">
            <ScheduleReportDialog>
              <Button variant="outline" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Schedule Report
              </Button>
            </ScheduleReportDialog>
            <CustomFilterDialog onFiltersApply={handleFiltersApply}>
              <Button variant="outline" className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Custom Filter
              </Button>
            </CustomFilterDialog>
            <Button className="flex items-center gap-2" onClick={handleExportReport}>
              <Download className="h-4 w-4" />
              Export All
            </Button>
          </div>
        </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ComprehensiveAnalyticsPage;