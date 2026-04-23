
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useRecruitmentAuth } from '@/hooks/recruitment/useRecruitmentAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  Users, 
  Briefcase, 
  Clock 
} from 'lucide-react';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

const RecruitmentAnalytics: React.FC = () => {
  const { profile, loading: authLoading } = useRecruitmentAuth();

  // Fetch analytics data using canonical tables
  const { data: analyticsData, isLoading } = useQuery({
    queryKey: ['recruitment-analytics', profile?.workspace_id],
    queryFn: async () => {
      if (!profile?.workspace_id) return null;

      // Use canonical tables: jobs, candidates, applications
      const [jobsResult, candidatesResult, applicationsResult] = await Promise.all([
        supabase
          .from('jobs')
          .select('*')
          .eq('tenant_id', profile.workspace_id),
        supabase
          .from('candidates')
          .select('*')
          .eq('tenant_id', profile.workspace_id),
        supabase
          .from('applications')
          .select(`
            *,
            jobs!inner(tenant_id, department)
          `)
          .eq('jobs.tenant_id', profile.workspace_id)
      ]);

      const jobs = jobsResult.data || [];
      const candidates = candidatesResult.data || [];
      const applications = applicationsResult.data || [];

      // Process data for charts
      const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (29 - i));
        return date.toISOString().split('T')[0];
      });

      const applicationsOverTime = last30Days.map(date => {
        const count = applications.filter(app => 
          app.created_at?.startsWith(date)
        ).length;
        return {
          date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          applications: count
        };
      });

      const statusDistribution = applications.reduce((acc: any, app) => {
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
      }, {});

      const statusChartData = Object.entries(statusDistribution).map(([status, count]) => ({
        name: status,
        value: count as number
      }));

      const departmentData = jobs.reduce((acc: any, job) => {
        const dept = job.department || 'Other';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {});

      const departmentChartData = Object.entries(departmentData).map(([department, count]) => ({
        department,
        jobs: count as number
      }));

      return {
        totalJobs: jobs.length,
        activeJobs: jobs.filter(job => job.status === 'open').length,
        totalCandidates: candidates.length,
        totalApplications: applications.length,
        applicationsOverTime,
        statusChartData,
        departmentChartData
      };
    },
    enabled: !!profile?.workspace_id,
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const metrics = [
    {
      title: 'Total Jobs',
      value: analyticsData?.totalJobs || 0,
      icon: Briefcase,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Jobs',
      value: analyticsData?.activeJobs || 0,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Candidates',
      value: analyticsData?.totalCandidates || 0,
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Total Applications',
      value: analyticsData?.totalApplications || 0,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Recruitment Analytics</h1>
        <p className="text-muted-foreground mt-2">
          Insights and metrics for your recruitment process
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {metric.title}
                  </p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${metric.bgColor}`}>
                  <metric.icon className={`h-6 w-6 ${metric.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Applications Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>Applications Over Time</CardTitle>
            <CardDescription>
              Daily application submissions for the last 30 days
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={analyticsData?.applicationsOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line 
                  type="monotone" 
                  dataKey="applications" 
                  stroke="#8884d8" 
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Application Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Application Status Distribution</CardTitle>
            <CardDescription>
              Breakdown of application statuses
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={analyticsData?.statusChartData || []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {(analyticsData?.statusChartData || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Jobs by Department */}
        <Card>
          <CardHeader>
            <CardTitle>Jobs by Department</CardTitle>
            <CardDescription>
              Distribution of job postings across departments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={analyticsData?.departmentChartData || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="jobs" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Metrics</CardTitle>
            <CardDescription>
              Key recruitment performance indicators
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center p-3 border rounded-lg">
              <span className="font-medium">Applications per Job</span>
              <Badge variant="outline">
                {analyticsData?.totalJobs > 0 
                  ? Math.round((analyticsData.totalApplications / analyticsData.totalJobs) * 10) / 10
                  : 0
                }
              </Badge>
            </div>
            <div className="flex justify-between items-center p-3 border rounded-lg">
              <span className="font-medium">Active Job Rate</span>
              <Badge variant="outline">
                {analyticsData?.totalJobs > 0 
                  ? Math.round((analyticsData.activeJobs / analyticsData.totalJobs) * 100)
                  : 0
                }%
              </Badge>
            </div>
            <div className="flex justify-between items-center p-3 border rounded-lg">
              <span className="font-medium">Total Candidates</span>
              <Badge variant="outline">
                {analyticsData?.totalCandidates || 0}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecruitmentAnalytics;
