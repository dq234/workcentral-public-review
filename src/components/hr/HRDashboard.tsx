import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  Award,
  Clock,
  UserCheck,
  Building2,
  Target
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { EmployeeManagement } from './EmployeeManagement';
import { LeaveManagement } from './LeaveManagement';
import { PerformanceManagement } from './PerformanceManagement';
import { HRAnalytics } from './HRAnalytics';
import { MetricCard } from '@/components/shared/MetricCard';

export const HRDashboard: React.FC = () => {
  const {
    metrics,
    employees,
    departments,
    leaveRequests,
    performanceReviews,
    isLoading,
    getPendingLeaveRequests,
    getOverdueReviews
  } = useComprehensiveHR();

  const pendingLeaves = getPendingLeaveRequests();
  const overdueReviews = getOverdueReviews();

  const metricCards = [
    {
      title: 'Total Employees',
      value: (metrics as any)?.total_employees || 0,
      change: 5,
      trend: 'up' as const,
      status: 'neutral' as const,
      icon: Users
    },
    {
      title: 'Active Employees',
      value: (metrics as any)?.active_employees || 0,
      change: 2,
      trend: 'up' as const,
      status: 'success' as const,
      icon: UserCheck
    },
    {
      title: 'Pending Leave Requests',
      value: (metrics as any)?.pending_leave_requests || 0,
      change: -10,
      trend: 'down' as const,
      status: 'success' as const,
      icon: Calendar
    },
    {
      title: 'Employee Satisfaction',
      value: `${((metrics as any)?.avg_satisfaction || 0).toFixed(1)}/5`,
      change: 8,
      trend: 'up' as const,
      status: 'success' as const,
      icon: Award
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Human Resources</h1>
          <p className="text-muted-foreground">
            Comprehensive HR management for your workforce
          </p>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metricCards.map((metric, index) => (
          <MetricCard
            key={index}
            title={metric.title}
            value={metric.value}
            change={metric.change}
            trend={metric.trend}
            status={metric.status}
            isLoading={isLoading}
          />
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Turnover Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{((metrics as any)?.turnover_rate || 0).toFixed(1)}%</div>
            <Progress value={(metrics as any)?.turnover_rate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Training Completion</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{((metrics as any)?.training_completion_rate || 0).toFixed(1)}%</div>
            <Progress value={(metrics as any)?.training_completion_rate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Departments</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(metrics as any)?.department_count || 0}</div>
            <p className="text-xs text-muted-foreground">Active departments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Reviews</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(metrics as any)?.overdue_reviews || 0}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employees</TabsTrigger>
          <TabsTrigger value="leave">Leave Management</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest HR activities and updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingLeaves.slice(0, 5).map((leave) => (
                    <div key={leave.id} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Leave Request</p>
                        <p className="text-sm text-muted-foreground">
                          {leave.leave_type} • {Math.ceil((new Date(leave.end_date).getTime() - new Date(leave.start_date).getTime()) / (1000 * 60 * 60 * 24))} days
                        </p>
                      </div>
                      <Badge variant="secondary">Pending</Badge>
                    </div>
                  ))}
                  {pendingLeaves.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">
                      No pending activities
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Department Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Department Overview</CardTitle>
                <CardDescription>Employee distribution by department</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departments.slice(0, 5).map((dept) => {
                    const deptEmployees = employees.filter(emp => emp.department === dept.id);
                    return (
                      <div key={dept.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{dept.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {deptEmployees.length} employees
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">
                            ${(0).toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">Budget</p>
                        </div>
                      </div>
                    );
                  })}
                  {departments.length === 0 && (
                    <p className="text-center text-muted-foreground py-4">
                      No departments found
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Upcoming Reviews */}
          <Card>
            <CardHeader>
              <CardTitle>Performance Reviews</CardTitle>
              <CardDescription>Upcoming and overdue performance reviews</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {overdueReviews.slice(0, 5).map((review) => (
                  <div key={review.id} className="flex items-center justify-between p-3 rounded-lg border">
                    <div>
                      <p className="font-medium">Performance Review</p>
                      <p className="text-sm text-muted-foreground">
                        Due: {new Date(review.period_end).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant="destructive">Overdue</Badge>
                  </div>
                ))}
                {overdueReviews.length === 0 && (
                  <p className="text-center text-muted-foreground py-4">
                    No overdue reviews
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employees">
          <EmployeeManagement />
        </TabsContent>

        <TabsContent value="leave">
          <LeaveManagement />
        </TabsContent>

        <TabsContent value="performance">
          <PerformanceManagement />
        </TabsContent>

        <TabsContent value="analytics">
          <HRAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};