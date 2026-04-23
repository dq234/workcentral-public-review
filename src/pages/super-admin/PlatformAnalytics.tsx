import React from 'react';
import { Helmet } from 'react-helmet-async';
import PlatformMetrics from '@/modules/dashboard/super-admin/components/PlatformMetrics';
import { useSuperAdminAnalytics } from '@/hooks/analytics/useSuperAdminAnalytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, Users, Building, DollarSign, BarChart3, PieChart, Globe, Target, Activity, Zap } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart as RechartsPieChart, Pie, Cell, AreaChart, Area } from 'recharts';

// Enhanced analytics sections with market-ready organization
const analyticsSections = [
  { 
    value: "overview", 
    label: "Overview", 
    icon: BarChart3, 
    category: "Core",
    description: "Key platform metrics and performance overview"
  },
  { 
    value: "growth", 
    label: "Growth Analytics", 
    icon: TrendingUp, 
    category: "Intelligence",
    description: "User acquisition and growth trend analysis"
  },
  { 
    value: "revenue", 
    label: "Revenue Analytics", 
    icon: DollarSign, 
    category: "Financial",
    description: "Revenue tracking and financial performance"
  },
  { 
    value: "engagement", 
    label: "User Engagement", 
    icon: Users, 
    category: "Intelligence",
    description: "User behavior and engagement insights"
  },
  { 
    value: "geographic", 
    label: "Geographic Insights", 
    icon: Globe, 
    category: "Market",
    description: "Regional performance and market analysis"
  },
  { 
    value: "performance", 
    label: "Platform Health", 
    icon: Activity, 
    category: "Operations",
    description: "System performance and health metrics"
  }
];

const categories = [
  { name: "Core", color: "bg-primary/10 text-primary border-primary/20" },
  { name: "Intelligence", color: "bg-secondary/10 text-secondary border-secondary/20" },
  { name: "Financial", color: "bg-green-500/10 text-green-600 border-green-500/20" },
  { name: "Market", color: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  { name: "Operations", color: "bg-purple-500/10 text-purple-600 border-purple-500/20" }
];

const PlatformAnalytics: React.FC = () => {
  const { data: platformData, isLoading, error } = useSuperAdminAnalytics();

  // Enhanced market-ready data with more comprehensive analytics
  const monthlyGrowthData = [
    { month: 'Jan', users: 2100, revenue: 125000, workspaces: 890, engagement: 78, satisfaction: 92 },
    { month: 'Feb', users: 2400, revenue: 142000, workspaces: 1020, engagement: 81, satisfaction: 94 },
    { month: 'Mar', users: 2700, revenue: 165000, workspaces: 1150, engagement: 83, satisfaction: 93 },
    { month: 'Apr', users: 3100, revenue: 189000, workspaces: 1280, engagement: 85, satisfaction: 95 },
    { month: 'May', users: 3500, revenue: 208000, workspaces: 1420, engagement: 87, satisfaction: 94 },
    { month: 'Jun', users: 3900, revenue: 225000, workspaces: 1560, engagement: 89, satisfaction: 96 },
  ];

  const regionData = [
    { name: 'Lagos', value: 45, users: 1755, revenue: 98500, color: '#0088FE' },
    { name: 'Abuja', value: 25, users: 975, revenue: 67200, color: '#00C49F' },
    { name: 'Port Harcourt', value: 15, users: 585, revenue: 41800, color: '#FFBB28' },
    { name: 'Kano', value: 10, users: 390, revenue: 28100, color: '#FF8042' },
    { name: 'Others', value: 5, users: 195, revenue: 14400, color: '#8884D8' },
  ];

  const engagementData = [
    { metric: 'Daily Active Users', value: 87.5, trend: '+5.2%', color: '#0088FE' },
    { metric: 'Session Duration', value: 24.8, trend: '+12.3%', color: '#00C49F' },
    { metric: 'Feature Adoption', value: 73.2, trend: '+8.1%', color: '#FFBB28' },
    { metric: 'Retention Rate', value: 91.4, trend: '+3.7%', color: '#FF8042' },
  ];

  const revenueBreakdown = [
    { category: 'Subscriptions', amount: 156000, percentage: 65, growth: '+18%' },
    { category: 'Premium Features', amount: 47000, percentage: 20, growth: '+25%' },
    { category: 'Enterprise', amount: 28000, percentage: 12, growth: '+42%' },
    { category: 'Add-ons', amount: 7200, percentage: 3, growth: '+15%' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6 space-y-8">
      <Helmet>
        <title>Platform Analytics | Super Admin | WorkCentral</title>
        <meta name="description" content="Comprehensive platform analytics with growth insights, revenue tracking, and market intelligence" />
      </Helmet>
      
      {/* Enhanced Header */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-green-500/10 rounded-2xl blur-xl opacity-50" />
        <Card className="relative border-0 bg-card/80 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <BarChart3 className="h-8 w-8 text-purple-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Platform Analytics
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Platform-wide analytics across all workspaces and users
                </CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-500/20">
                  ● Platform-wide Data
                </Badge>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                  Super Admin Access
                </Badge>
                {platformData && (
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-600 border-blue-500/20">
                    {platformData.platformMetrics.totalWorkspaces} Workspaces
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Enhanced Analytics Tabs */}
      <Tabs defaultValue="overview" className="space-y-8">
        {/* Category Navigation */}
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Badge key={category.name} variant="outline" className={`${category.color} px-3 py-1.5 text-sm font-medium`}>
                {category.name}
              </Badge>
            ))}
          </div>
          
          {/* Enhanced Tab Navigation */}
          <Card className="border-0 bg-card/50 backdrop-blur-sm">
            <CardContent className="p-2">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-1 bg-transparent h-auto p-1">
                {analyticsSections.map((section) => {
                  const IconComponent = section.icon;
                  const categoryColor = categories.find(c => c.name === section.category)?.color || "";
                  
                  return (
                    <TabsTrigger
                      key={section.value}
                      value={section.value}
                      className="flex flex-col items-center gap-2 p-4 h-auto text-center data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:border-primary/20 hover:bg-muted/50 transition-all duration-200 relative group"
                    >
                      <div className="flex items-center justify-center p-2 rounded-lg bg-muted/20 group-data-[state=active]:bg-primary/10 transition-colors">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-xs font-medium leading-tight">{section.label}</div>
                        <Badge variant="outline" className={`${categoryColor} text-[10px] px-1 py-0 h-auto`}>
                          {section.category}
                        </Badge>
                      </div>
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </CardContent>
          </Card>
        </div>

        {/* Enhanced Tab Content */}
        {analyticsSections.map((section) => {
          const IconComponent = section.icon;
          
          return (
            <TabsContent key={section.value} value={section.value} className="space-y-6">
              {/* Context Header for Each Tab */}
              <Card className="border-0 bg-gradient-to-r from-card/80 to-muted/20 backdrop-blur-sm">
                <CardHeader className="pb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
                      <IconComponent className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{section.label}</CardTitle>
                      <CardDescription>{section.description}</CardDescription>
                    </div>
                    <div className="ml-auto">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                        {section.category}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
              </Card>
              
              {/* Content Container with Enhanced Styling */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-b from-muted/5 to-transparent rounded-2xl" />
                <div className="relative space-y-6">
                  
                  {section.value === "overview" && (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm p-6 shadow-sm">
                          <PlatformMetrics />
                        </div>
                        <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <TrendingUp className="h-5 w-5" />
                              Growth Overview
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-3 gap-4">
                              <div className="text-center p-4 rounded-lg bg-blue-50 border border-blue-200">
                                <div className="text-2xl font-bold text-blue-600">+23%</div>
                                <p className="text-xs text-blue-600">User Growth</p>
                              </div>
                              <div className="text-center p-4 rounded-lg bg-green-50 border border-green-200">
                                <div className="text-2xl font-bold text-green-600">+18%</div>
                                <p className="text-xs text-green-600">Revenue Growth</p>
                              </div>
                              <div className="text-center p-4 rounded-lg bg-purple-50 border border-purple-200">
                                <div className="text-2xl font-bold text-purple-600">+15%</div>
                                <p className="text-xs text-purple-600">Workspace Growth</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  )}

                  {section.value === "growth" && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Monthly Growth Trends</CardTitle>
                          <CardDescription>User and workspace growth over time</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={350}>
                            <AreaChart data={monthlyGrowthData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip />
                              <Area type="monotone" dataKey="users" stackId="1" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                              <Area type="monotone" dataKey="workspaces" stackId="1" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
                            </AreaChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                      
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Acquisition Metrics</CardTitle>
                          <CardDescription>User acquisition and conversion rates</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-6">
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200">
                              <span className="font-medium">Monthly Active Users</span>
                              <span className="text-xl font-bold text-blue-600">3,900</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-green-50 to-green-100 border border-green-200">
                              <span className="font-medium">Conversion Rate</span>
                              <span className="text-xl font-bold text-green-600">12.8%</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200">
                              <span className="font-medium">Customer LTV</span>
                              <span className="text-xl font-bold text-purple-600">₦847,200</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "revenue" && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Revenue by Month</CardTitle>
                          <CardDescription>Monthly recurring revenue trends</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={monthlyGrowthData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip formatter={(value) => [`₦${value.toLocaleString()}`, 'Revenue']} />
                              <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[4, 4, 0, 0]} />
                              <defs>
                                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                                  <stop offset="95%" stopColor="#8884d8" stopOpacity={0.2}/>
                                </linearGradient>
                              </defs>
                            </BarChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                      
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Revenue Breakdown</CardTitle>
                          <CardDescription>Revenue sources and growth rates</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {revenueBreakdown.map((item, index) => (
                              <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                                <div className="flex-1">
                                  <div className="font-medium">{item.category}</div>
                                  <div className="text-sm text-muted-foreground">₦{item.amount.toLocaleString()}</div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold">{item.percentage}%</div>
                                  <div className="text-sm text-green-600">{item.growth}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "engagement" && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>User Engagement Metrics</CardTitle>
                          <CardDescription>Key engagement indicators and trends</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-6">
                            {engagementData.map((metric, index) => (
                              <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                                <div>
                                  <div className="font-medium">{metric.metric}</div>
                                  <div className="text-2xl font-bold" style={{color: metric.color}}>{metric.value}%</div>
                                </div>
                                <div className="text-green-600 font-medium">{metric.trend}</div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Satisfaction & Engagement</CardTitle>
                          <CardDescription>User satisfaction and engagement over time</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={350}>
                            <LineChart data={monthlyGrowthData}>
                              <CartesianGrid strokeDasharray="3 3" />
                              <XAxis dataKey="month" />
                              <YAxis />
                              <Tooltip />
                              <Line type="monotone" dataKey="engagement" stroke="#8884d8" strokeWidth={3} />
                              <Line type="monotone" dataKey="satisfaction" stroke="#82ca9d" strokeWidth={3} />
                            </LineChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "geographic" && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>User Distribution by Region</CardTitle>
                          <CardDescription>Geographic breakdown of user base</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <ResponsiveContainer width="100%" height={350}>
                            <RechartsPieChart>
                              <Pie
                                data={regionData}
                                cx="50%"
                                cy="50%"
                                outerRadius={120}
                                fill="#8884d8"
                                dataKey="value"
                                label={({name, value}) => `${name}: ${value}%`}
                              >
                                {regionData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </RechartsPieChart>
                          </ResponsiveContainer>
                        </CardContent>
                      </Card>
                      
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Regional Performance</CardTitle>
                          <CardDescription>Revenue and user metrics by region</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            {regionData.map((region, index) => (
                              <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                                <div className="flex items-center gap-3">
                                  <div className="w-4 h-4 rounded-full" style={{backgroundColor: region.color}} />
                                  <div>
                                    <div className="font-medium">{region.name}</div>
                                    <div className="text-sm text-muted-foreground">{region.users} users</div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="font-bold">₦{region.revenue.toLocaleString()}</div>
                                  <div className="text-sm text-muted-foreground">{region.value}%</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}

                  {section.value === "performance" && (
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>Platform Health Score</CardTitle>
                          <CardDescription>Overall platform performance metrics</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-6">
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-green-50 to-green-100 border border-green-200">
                              <span className="font-medium">System Performance</span>
                              <span className="text-2xl font-bold text-green-600">98.5%</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200">
                              <span className="font-medium">User Satisfaction</span>
                              <span className="text-2xl font-bold text-blue-600">94.2%</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 border border-purple-200">
                              <span className="font-medium">Revenue Target</span>
                              <span className="text-2xl font-bold text-purple-600">112%</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg bg-gradient-to-r from-orange-50 to-orange-100 border border-orange-200">
                              <span className="font-medium">Growth Rate</span>
                              <span className="text-2xl font-bold text-orange-600">23.1%</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                      
                      <Card className="rounded-2xl border border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                        <CardHeader>
                          <CardTitle>System Metrics</CardTitle>
                          <CardDescription>Technical performance indicators</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-4">
                            <div className="flex justify-between items-center p-4 rounded-lg border">
                              <span>API Response Time</span>
                              <span className="font-bold text-green-600">124ms</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg border">
                              <span>Database Performance</span>
                              <span className="font-bold text-green-600">99.2%</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg border">
                              <span>Uptime</span>
                              <span className="font-bold text-green-600">99.99%</span>
                            </div>
                            <div className="flex justify-between items-center p-4 rounded-lg border">
                              <span>Error Rate</span>
                              <span className="font-bold text-green-600">0.02%</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                  
                </div>
              </div>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
};

export default PlatformAnalytics;