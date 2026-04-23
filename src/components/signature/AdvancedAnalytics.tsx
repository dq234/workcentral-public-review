import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Clock, 
  Target,
  Globe,
  Smartphone,
  AlertTriangle,
  Download,
  Filter,
  Calendar,
  Zap,
  Shield,
  Brain,
  Eye
} from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const AdvancedAnalytics: React.FC = () => {
  const [dateRange, setDateRange] = useState('30d');
  const [metric, setMetric] = useState('completion_rate');
  const [isLive, setIsLive] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Real-time analytics data with live updates
  const [liveData, setLiveData] = useState({
    totalDocuments: 15847,
    completionRate: 94.2,
    averageSigningTime: 1.4,
    costSavings: 2.4,
    co2Reduction: 847,
    complianceScore: 99.8,
    threatsBlocked: 247,
    activeUsers: 1234
  });

  // Enhanced mock analytics data with live data integration
  const analyticsData = useMemo(() => ({
    overview: {
      totalDocuments: liveData.totalDocuments,
      completionRate: liveData.completionRate,
      averageSigningTime: `${liveData.averageSigningTime} days`,
      costSavings: `$${liveData.costSavings}M`,
      co2Reduction: `${liveData.co2Reduction} tons`,
      complianceScore: liveData.complianceScore
    },
    trends: [
      { date: '2024-01-01', completions: 45, sent: 52, avgTime: 2.1 },
      { date: '2024-01-02', completions: 52, sent: 58, avgTime: 1.9 },
      { date: '2024-01-03', completions: 48, sent: 53, avgTime: 2.0 },
      { date: '2024-01-04', completions: 61, sent: 67, avgTime: 1.6 },
      { date: '2024-01-05', completions: 58, sent: 62, avgTime: 1.4 },
      { date: '2024-01-06', completions: 67, sent: 71, avgTime: 1.3 },
      { date: '2024-01-07', completions: 72, sent: 76, avgTime: 1.2 }
    ],
    geographicData: [
      { region: 'North America', documents: 6234, completion: 95.1 },
      { region: 'Europe', documents: 4521, completion: 93.8 },
      { region: 'Asia Pacific', documents: 3892, completion: 91.2 },
      { region: 'Latin America', documents: 1200, completion: 88.9 }
    ],
    deviceData: [
      { device: 'Desktop', count: 8947, percentage: 56.5 },
      { device: 'Mobile', count: 4523, percentage: 28.5 },
      { device: 'Tablet', count: 2377, percentage: 15.0 }
    ],
    industryComparison: [
      { industry: 'Healthcare', avgTime: 2.8, ourTime: 1.4, savings: 50 },
      { industry: 'Legal', avgTime: 4.2, ourTime: 1.8, savings: 57 },
      { industry: 'Real Estate', avgTime: 3.1, ourTime: 1.2, savings: 61 },
      { industry: 'Finance', avgTime: 2.4, ourTime: 1.1, savings: 54 }
    ],
    securityMetrics: {
      threatsBlocked: liveData.threatsBlocked,
      complianceChecks: liveData.totalDocuments,
      auditTrailEvents: Math.floor(liveData.totalDocuments * 5.6),
      encryptionStrength: '256-bit AES'
    },
    aiInsights: [
      {
        type: 'optimization',
        title: 'Peak Signing Hours Identified',
        description: 'Documents sent between 9-11 AM have 23% higher completion rates',
        impact: 'high',
        action: 'Schedule bulk sends during optimal hours'
      },
      {
        type: 'prediction',
        title: 'Completion Rate Forecast',
        description: 'Based on current trends, expect 96.1% completion rate next month',
        impact: 'medium',
        action: 'Maintain current reminder schedule'
      },
      {
        type: 'anomaly',
        title: 'Unusual Delay Pattern',
        description: 'Legal documents taking 40% longer than usual this week',
        impact: 'medium',
        action: 'Review document complexity'
      }
    ]
  }), [liveData]);

  // Real-time data updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setLiveData(prev => ({
        ...prev,
        totalDocuments: prev.totalDocuments + Math.floor(Math.random() * 3),
        completionRate: Math.min(99.9, prev.completionRate + (Math.random() - 0.5) * 0.1),
        averageSigningTime: Math.max(0.8, prev.averageSigningTime + (Math.random() - 0.5) * 0.02),
        costSavings: prev.costSavings + Math.random() * 0.001,
        co2Reduction: prev.co2Reduction + Math.floor(Math.random() * 2),
        complianceScore: Math.min(100, prev.complianceScore + (Math.random() - 0.4) * 0.01),
        threatsBlocked: prev.threatsBlocked + Math.floor(Math.random() * 2),
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 5) - 2
      }));
      setLastUpdate(new Date());
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive]);

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      {/* Enhanced Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Advanced Analytics
            </h2>
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-xs font-medium text-muted-foreground">
                {isLive ? 'LIVE' : 'STATIC'}
              </span>
            </div>
          </div>
          <p className="text-muted-foreground">
            Enterprise-grade insights and performance metrics • Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button 
            variant={isLive ? "default" : "outline"} 
            size="sm"
            onClick={() => setIsLive(!isLive)}
          >
            <div className={`w-2 h-2 rounded-full mr-2 ${isLive ? 'bg-white animate-pulse' : 'bg-current'}`}></div>
            {isLive ? 'Live Mode' : 'Static Mode'}
          </Button>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Advanced Filters
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="geographic">Geographic</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="benchmarks">Benchmarks</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <Card className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Documents</p>
                    <p className="text-2xl font-bold">{analyticsData.overview.totalDocuments.toLocaleString()}</p>
                    <p className="text-xs text-green-600">+12% vs last month</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Completion Rate</p>
                    <p className="text-2xl font-bold">{analyticsData.overview.completionRate}%</p>
                    <Progress value={analyticsData.overview.completionRate} className="mt-2" />
                  </div>
                  <Target className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg. Signing Time</p>
                    <p className="text-2xl font-bold">{analyticsData.overview.averageSigningTime}</p>
                    <p className="text-xs text-green-600">-0.3 days vs industry</p>
                  </div>
                  <Clock className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Cost Savings</p>
                    <p className="text-2xl font-bold">{analyticsData.overview.costSavings}</p>
                    <p className="text-xs text-green-600">vs paper processes</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">CO₂ Reduced</p>
                    <p className="text-2xl font-bold">{analyticsData.overview.co2Reduction}</p>
                    <p className="text-xs text-green-600">Environmental impact</p>
                  </div>
                  <Globe className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Compliance Score</p>
                    <p className="text-2xl font-bold">{analyticsData.overview.complianceScore}%</p>
                    <p className="text-xs text-green-600">SOC 2 Type II</p>
                  </div>
                  <Shield className="h-8 w-8 text-indigo-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Trend Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Document Completion Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analyticsData.trends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="completions" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                    <Area type="monotone" dataKey="sent" stackId="2" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Device Usage Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData.deviceData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ device, percentage }) => `${device} (${percentage}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {analyticsData.deviceData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={analyticsData.trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="avgTime" stroke="#8b5cf6" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Geographic Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyticsData.geographicData.map((region, index) => (
                  <div key={region.region} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{region.region}</span>
                      <span className="text-sm text-muted-foreground">{region.completion}%</span>
                    </div>
                    <Progress value={region.completion} className="h-2" />
                    <p className="text-xs text-muted-foreground">{region.documents.toLocaleString()} documents</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mobile Optimization</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Smartphone className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="font-medium">Mobile Completion Rate</p>
                      <p className="text-2xl font-bold text-green-600">89.3%</p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">+5.2%</Badge>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">iOS Devices</span>
                    <span className="font-medium">91.2%</span>
                  </div>
                  <Progress value={91.2} className="h-2" />
                  
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Android Devices</span>
                    <span className="font-medium">87.8%</span>
                  </div>
                  <Progress value={87.8} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {analyticsData.aiInsights.map((insight, index) => (
              <Card key={index} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Brain className="h-5 w-5 text-primary" />
                      <Badge className={getImpactColor(insight.impact)}>
                        {insight.impact} impact
                      </Badge>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                  <CardTitle className="text-lg">{insight.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{insight.description}</p>
                  <div className="p-3 bg-muted/50 rounded-lg">
                    <p className="text-xs font-medium text-primary">Recommended Action:</p>
                    <p className="text-sm">{insight.action}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                AI-Powered Optimizations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Smart Field Detection</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    AI automatically detects and places signature fields with 94.7% accuracy
                  </p>
                  <Progress value={94.7} className="h-2" />
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h4 className="font-medium mb-2">Fraud Detection</h4>
                  <p className="text-sm text-muted-foreground mb-3">
                    Machine learning models prevent fraudulent signatures
                  </p>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-red-500" />
                    <span className="text-sm font-medium">247 threats blocked</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="geographic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Global Performance Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 bg-muted/50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <Globe className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-medium">Interactive World Map</p>
                  <p className="text-sm text-muted-foreground">Global signing activity visualization</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Regional Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData.geographicData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="region" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="completion" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Compliance by Region</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">EU (eIDAS)</p>
                      <p className="text-sm text-muted-foreground">European qualified signatures</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">US (ESIGN Act)</p>
                      <p className="text-sm text-muted-foreground">Federal electronic signature law</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Canada (PIPEDA)</p>
                      <p className="text-sm text-muted-foreground">Privacy and data protection</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Security Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-red-600">{analyticsData.securityMetrics.threatsBlocked}</p>
                    <p className="text-sm text-muted-foreground">Threats Blocked</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{analyticsData.securityMetrics.complianceChecks.toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Compliance Checks</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Encryption Strength</span>
                    <Badge>{analyticsData.securityMetrics.encryptionStrength}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Audit Trail Events</span>
                    <span className="font-medium">{analyticsData.securityMetrics.auditTrailEvents.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Uptime</span>
                    <span className="font-medium text-green-600">99.99%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Certifications & Compliance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: 'SOC 2 Type II', status: 'Certified', color: 'green' },
                  { name: 'ISO 27001', status: 'Certified', color: 'green' },
                  { name: 'GDPR', status: 'Compliant', color: 'green' },
                  { name: 'HIPAA', status: 'Compliant', color: 'green' },
                  { name: 'FedRAMP', status: 'In Progress', color: 'yellow' }
                ].map((cert, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                    <span className="font-medium">{cert.name}</span>
                    <Badge className={
                      cert.color === 'green' ? 'bg-green-100 text-green-800' :
                      cert.color === 'yellow' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }>
                      {cert.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="benchmarks" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Industry Benchmarks</CardTitle>
              <p className="text-sm text-muted-foreground">
                See how your performance compares to industry standards
              </p>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={analyticsData.industryComparison}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="industry" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="avgTime" fill="#94a3b8" name="Industry Average" />
                  <Bar dataKey="ourTime" fill="#8b5cf6" name="Your Performance" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Competitive Advantage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {analyticsData.industryComparison.map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{item.industry}</span>
                      <span className="text-green-600 font-medium">{item.savings}% faster</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="text-muted-foreground">Industry: {item.avgTime} days</div>
                      <div className="text-primary font-medium">Ours: {item.ourTime} days</div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>ROI Calculator</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <h4 className="font-medium text-green-900 dark:text-green-100 mb-2">Estimated Annual Savings</h4>
                  <p className="text-3xl font-bold text-green-600">{analyticsData.overview.costSavings}</p>
                  <p className="text-sm text-green-700 dark:text-green-300">Based on {analyticsData.overview.totalDocuments.toLocaleString()} documents</p>
                </div>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span>Paper & Printing</span>
                    <span className="font-medium">$420K saved</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping & Courier</span>
                    <span className="font-medium">$680K saved</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Staff Time</span>
                    <span className="font-medium">$1.3M saved</span>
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

export default AdvancedAnalytics;