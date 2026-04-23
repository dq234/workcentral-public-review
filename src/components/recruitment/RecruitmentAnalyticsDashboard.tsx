import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Area, AreaChart
} from 'recharts';
import { 
  Users, Briefcase, TrendingUp, Target, Calendar, 
  Filter, Download, RefreshCw, Eye
} from 'lucide-react';
import { useRecruitmentAnalytics } from '@/hooks/useRecruitmentAnalytics';
import { useWorkspace } from '@/hooks/useWorkspace';
import { formatDistanceToNow } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

interface RecruitmentAnalyticsDashboardProps {
  className?: string;
}

export default function RecruitmentAnalyticsDashboard({ className }: RecruitmentAnalyticsDashboardProps) {
  const { activeWorkspace } = useWorkspace();
  const [dateRange, setDateRange] = useState(30);
  const [selectedMetric, setSelectedMetric] = useState('all');
  
  const { 
    analyticsData, 
    loading, 
    error, 
    loadAnalyticsData,
    getKPIs 
  } = useRecruitmentAnalytics(activeWorkspace?.id, dateRange);

  const [kpiData, setKpiData] = useState<any[]>([]);

  useEffect(() => {
    if (activeWorkspace?.id) {
      loadKPIData();
    }
  }, [activeWorkspace?.id, dateRange]);

  const loadKPIData = async () => {
    if (!activeWorkspace?.id) return;
    const kpis = await getKPIs(activeWorkspace.id, 'daily');
    setKpiData(kpis);
  };

  const getConversionColor = (rate: number) => {
    if (rate >= 20) return 'text-green-600';
    if (rate >= 10) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMetricIcon = (metricType: string) => {
    switch (metricType) {
      case 'candidate_sourced': return <Users className="h-4 w-4" />;
      case 'project_created': return <Briefcase className="h-4 w-4" />;
      case 'hire_completed': return <Target className="h-4 w-4" />;
      default: return <TrendingUp className="h-4 w-4" />;
    }
  };

  const getMetricLabel = (metricType: string) => {
    switch (metricType) {
      case 'candidate_sourced': return 'Candidate Sourced';
      case 'interview_scheduled': return 'Interview Scheduled';
      case 'offer_made': return 'Offer Made';
      case 'hire_completed': return 'Hire Completed';
      case 'project_created': return 'Project Created';
      case 'project_completed': return 'Project Completed';
      default: return metricType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const pieChartData = [
    { name: 'Sourced', value: analyticsData.totalCandidates },
    { name: 'In Pipeline', value: Math.max(0, analyticsData.totalCandidates - analyticsData.totalHires) },
    { name: 'Hired', value: analyticsData.totalHires },
  ].filter(item => item.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Recruitment Analytics</h2>
          <p className="text-muted-foreground">Track your recruitment performance and KPIs</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange.toString()} onValueChange={(value) => setDateRange(parseInt(value))}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={loadAnalyticsData}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-600">Error loading analytics: {error}</p>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Candidates</p>
                <div className="text-2xl font-bold">{analyticsData.totalCandidates}</div>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Projects</p>
                <div className="text-2xl font-bold">{analyticsData.totalProjects}</div>
              </div>
              <Briefcase className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Successful Hires</p>
                <div className="text-2xl font-bold">{analyticsData.totalHires}</div>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Conversion Rate</p>
                <div className={`text-2xl font-bold ${getConversionColor(analyticsData.conversionRate)}`}>
                  {analyticsData.conversionRate}%
                </div>
              </div>
              <TrendingUp className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recruitment Pipeline Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Recruitment Pipeline</CardTitle>
            <CardDescription>Daily recruitment activities over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={analyticsData.chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="candidates" 
                  stackId="1"
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  name="Candidates"
                />
                <Area 
                  type="monotone" 
                  dataKey="interviews" 
                  stackId="1"
                  stroke="#82ca9d" 
                  fill="#82ca9d" 
                  name="Interviews"
                />
                <Area 
                  type="monotone" 
                  dataKey="offers" 
                  stackId="1"
                  stroke="#ffc658" 
                  fill="#ffc658" 
                  name="Offers"
                />
                <Area 
                  type="monotone" 
                  dataKey="hires" 
                  stackId="1"
                  stroke="#ff7c7c" 
                  fill="#ff7c7c" 
                  name="Hires"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Candidate Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Candidate Status Distribution</CardTitle>
            <CardDescription>Overview of candidate pipeline status</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5" />
            Recent Activity
          </CardTitle>
          <CardDescription>Latest recruitment metrics and events</CardDescription>
        </CardHeader>
        <CardContent>
          {analyticsData.recentMetrics.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No recent activity to display</p>
            </div>
          ) : (
            <div className="space-y-3">
              {analyticsData.recentMetrics.map((metric) => (
                <div key={metric.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {getMetricIcon(metric.metric_type)}
                    <div>
                      <p className="font-medium">{getMetricLabel(metric.metric_type)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDistanceToNow(new Date(metric.created_at), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline">
                    +{metric.metric_value}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}