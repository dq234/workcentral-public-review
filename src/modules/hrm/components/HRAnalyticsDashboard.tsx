
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { 
  Users, 
  TrendingUp, 
  Clock, 
  Calendar,
  Award,
  AlertTriangle,
  Brain,
  Target
} from 'lucide-react';
import { useHRData } from '../hooks/useHRData';
import { useAIInsights } from '../hooks/useAIInsights';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

const HRAnalyticsDashboard: React.FC = () => {
  const { employees, attendanceRecords, leaveRequests, performanceReviews, isLoading } = useHRData();
  const { insights, isLoading: insightsLoading } = useAIInsights();
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');

  // Get real analytics data
  const { data: analyticsData, isLoading: analyticsLoading } = useQuery({
    queryKey: ['hr-analytics', selectedPeriod],
    queryFn: async () => {
      // Get internal employees from canonical view (reads from employees table with scope filter)
      const { data: internalEmployees, error: empError } = await supabase
        .from('internal_employees')
        .select('*');
      
      if (empError) throw empError;

      // Get pending reviews
      const { data: pendingReviews, error: reviewError } = await supabase
        .from('performance_reviews')
        .select('*')
        .in('status', ['scheduled', 'in_progress']);
      
      if (reviewError) throw reviewError;

      // Get pending leaves from canonical view (reads from leave_requests table)
      const { data: pendingLeaves, error: leaveError } = await supabase
        .from('internal_leave_requests')
        .select('*')
        .eq('status', 'pending');
      
      if (leaveError) throw leaveError;

      // Calculate department breakdown
      const deptBreakdown = internalEmployees?.reduce((acc: { [key: string]: number }, emp: any) => {
        const dept = emp.department || 'Unassigned';
        acc[dept] = (acc[dept] || 0) + 1;
        return acc;
      }, {});

      const departmentData = Object.entries(deptBreakdown || {}).map(([name, value], index) => ({
        name,
        value: value as number,
        color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'][index % 6]
      }));

      return {
        totalEmployees: internalEmployees?.length || 0,
        activeEmployees: internalEmployees?.filter((e: any) => e.status === 'active').length || 0,
        pendingReviews: pendingReviews?.length || 0,
        pendingLeaves: pendingLeaves?.length || 0,
        departmentData,
        internalEmployees
      };
    }
  });

  const departmentData = analyticsData?.departmentData || [];

  const attendanceData = [
    { month: 'Jan', attendance: 95, leave: 5 },
    { month: 'Feb', attendance: 92, leave: 8 },
    { month: 'Mar', attendance: 97, leave: 3 },
    { month: 'Apr', attendance: 94, leave: 6 },
    { month: 'May', attendance: 96, leave: 4 },
    { month: 'Jun', attendance: 93, leave: 7 }
  ];

  const performanceData = [
    { quarter: 'Q1', average: 4.2 },
    { quarter: 'Q2', average: 4.4 },
    { quarter: 'Q3', average: 4.1 },
    { quarter: 'Q4', average: 4.6 }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>HR Analytics Dashboard | WorkCentral</title>
        <meta name="description" content="Comprehensive HR analytics and insights dashboard." />
      </Helmet>

      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">HR Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive insights into your workforce and HR metrics
          </p>
        </div>
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="weekly">Weekly</SelectItem>
            <SelectItem value="monthly">Monthly</SelectItem>
            <SelectItem value="quarterly">Quarterly</SelectItem>
            <SelectItem value="yearly">Yearly</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData?.totalEmployees || 0}</div>
            <p className="text-xs text-muted-foreground">
              {analyticsData?.activeEmployees || 0} active employees
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.5%</div>
            <p className="text-xs text-muted-foreground">+2.1% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData?.pendingReviews || 0}</div>
            <p className="text-xs text-muted-foreground">
              {analyticsData?.pendingReviews === 0 ? 'All caught up!' : 'Need attention'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Leaves</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analyticsData?.pendingLeaves || 0}</div>
            <p className="text-xs text-muted-foreground">
              {analyticsData?.pendingLeaves === 0 ? 'All processed' : 'Awaiting approval'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Department Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={departmentData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Monthly Attendance vs Leave</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={attendanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="attendance" fill="#3B82F6" />
                    <Bar dataKey="leave" fill="#EF4444" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="attendance">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="attendance" stroke="#3B82F6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <Card>
            <CardHeader>
              <CardTitle>Quarterly Performance Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="quarter" />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="average" stroke="#10B981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5" />
                  AI-Powered Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                {insightsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {insights.map((insight, index) => (
                      <div key={index} className="flex items-start gap-3 p-4 border rounded-lg">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          insight.severity === 'high' ? 'bg-red-500' :
                          insight.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`} />
                        <div className="flex-1">
                          <h4 className="font-medium">{insight.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Target className="h-4 w-4 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">
                              Confidence: {insight.confidence_score}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HRAnalyticsDashboard;
