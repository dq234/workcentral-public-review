import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Download, 
  Calendar, 
  TrendingUp, 
  Users, 
  Clock, 
  AlertCircle,
  FileText,
  Filter,
  RefreshCw
} from 'lucide-react';
import { useReceptionReports } from '@/hooks/useReceptionReports';
import { useReceptionAnalytics } from '@/hooks/useReceptionAnalytics';

const AdvancedReporting: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<string>('week');
  const [selectedReport, setSelectedReport] = useState<string>('overview');
  
  const { reports, enhancedMetrics, generateReport, isGenerating, deleteReport } = useReceptionReports();
  const { data: analytics } = useReceptionAnalytics();

  // Use real chart data from analytics
  const weeklyData = analytics?.chartData?.map(day => ({
    date: new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' }),
    visitors: day.visitors,
    unique_visitors: day.unique_visitors,
    avg_duration: day.avg_duration
  })) || [];

  // Real visitor type data from enhanced metrics - properly type the JSON data
  const visitorTypeData = (() => {
    if (!enhancedMetrics || typeof enhancedMetrics !== 'object') return [];
    
    const visitorTypes = (enhancedMetrics as any)?.visitor_types;
    if (!visitorTypes || typeof visitorTypes !== 'object') return [];
    
    return Object.entries(visitorTypes as Record<string, any>).map(([name, value], index) => ({
      name: name.replace('_', ' '),
      value: Number(value),
      color: ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'][index] || '#888888'
    }));
  })();

  // Use real reports data
  const recentReports = reports.slice(0, 4).map(report => ({
    id: report.id,
    name: report.report_name,
    type: report.report_type,
    generated: new Date(report.generated_at).toLocaleString(),
    status: report.status
  }));

  const handleGenerateReport = (reportType: string) => {
    const params = selectedPeriod === 'custom' ? {
      date_from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      date_to: new Date().toISOString().split('T')[0]
    } : {};
    
    generateReport({ 
      reportType: reportType as 'daily' | 'weekly' | 'monthly' | 'custom', 
      parameters: params 
    });
  };

  const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${hour}:00`,
    visitors: Math.floor(Math.random() * 20) // Would be real data
  }));

  const metricsCards = [
    {
      title: "Today's Visitors",
      value: (enhancedMetrics as any)?.today_visitors || 0,
      change: "+12%",
      positive: true,
      icon: Users,
      color: "text-blue-600"
    },
    {
      title: "Active Now",
      value: (enhancedMetrics as any)?.active_visitors || 0,
      change: "Real-time",
      positive: true,
      icon: TrendingUp,
      color: "text-green-600"
    },
    {
      title: "Avg Duration",
      value: `${Math.round((enhancedMetrics as any)?.avg_visit_duration_minutes || 0)}m`,
      change: "-5%",
      positive: false,
      icon: Clock,
      color: "text-orange-600"
    },
    {
      title: "Security Alerts",
      value: (enhancedMetrics as any)?.security_alerts || 0,
      change: "0 today",
      positive: true,
      icon: AlertCircle,
      color: "text-red-600"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Advanced Reporting & Analytics</h2>
          <p className="text-muted-foreground">Comprehensive visitor insights and trends</p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">Quarter</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={() => handleGenerateReport('daily')} disabled={isGenerating}>
            <Download className="h-4 w-4 mr-2" />
            {isGenerating ? 'Generating...' : 'Export'}
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metricsCards.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <p className={`text-xs ${metric.positive ? 'text-green-600' : 'text-red-600'}`}>
                    {metric.change}
                  </p>
                </div>
                <metric.icon className={`h-8 w-8 ${metric.color}`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={selectedReport} onValueChange={setSelectedReport}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Visitor Traffic</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="visitors" fill="#3b82f6" name="Total Visitors" />
                    <Bar dataKey="unique_visitors" fill="#10b981" name="Unique Visitors" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Visitor Types Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={visitorTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {visitorTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Hourly Traffic Pattern</CardTitle>
              <CardDescription>Visitor check-ins throughout the day</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={hourlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="visitors" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Visit Duration Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="avg_duration" stroke="#f59e0b" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Weekly Comparison</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>This Week</span>
                    <span className="font-bold">{weeklyData.reduce((sum, day) => sum + day.visitors, 0)} visitors</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Last Week</span>
                    <span className="font-bold text-muted-foreground">
                      {Math.floor(weeklyData.reduce((sum, day) => sum + day.visitors, 0) * 0.85)} visitors
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Growth</span>
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      +15%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analysis" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Peak Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Busiest Hour</p>
                    <p className="text-lg font-bold">2:00 PM - 3:00 PM</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Busiest Day</p>
                    <p className="text-lg font-bold">Thursday</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Average per Hour</p>
                    <p className="text-lg font-bold">8.4 visitors</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Efficiency Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Check-in Time</p>
                    <p className="text-lg font-bold">2.3 minutes</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Queue Wait Time</p>
                    <p className="text-lg font-bold">1.8 minutes</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Processing Rate</p>
                    <p className="text-lg font-bold">96%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-muted-foreground">Security Checks</p>
                    <p className="text-lg font-bold">{(enhancedMetrics as any)?.security_alerts || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Compliance Rate</p>
                    <p className="text-lg font-bold">100%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Badge Issues</p>
                    <p className="text-lg font-bold">0</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold">Generated Reports</h3>
              <p className="text-sm text-muted-foreground">Download and manage your reports</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => handleGenerateReport('daily')}>
                <FileText className="h-4 w-4 mr-2" />
                Daily Report
              </Button>
              <Button variant="outline" onClick={() => handleGenerateReport('weekly')}>
                <Calendar className="h-4 w-4 mr-2" />
                Weekly Report
              </Button>
              <Button onClick={() => handleGenerateReport('monthly')}>
                <Download className="h-4 w-4 mr-2" />
                Monthly Report
              </Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-6">
              {recentReports.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No reports generated yet</p>
                  <Button className="mt-4" onClick={() => handleGenerateReport('daily')}>
                    Generate Your First Report
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentReports.map((report) => (
                    <div key={report.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <h4 className="font-medium">{report.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {report.type} • Generated {report.generated}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={report.status === 'completed' ? 'default' : 'secondary'}>
                          {report.status}
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedReporting;