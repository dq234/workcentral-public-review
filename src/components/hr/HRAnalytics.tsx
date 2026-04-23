import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Award,
  Building2,
  Calendar,
  Target
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

export const HRAnalytics: React.FC = () => {
  const {
    metrics,
    employees,
    departments,
    leaveRequests,
    performanceReviews,
    isLoading
  } = useComprehensiveHR();

  // Calculate analytics data
  const employeesByDepartment = departments.map(dept => ({
    ...dept,
    employeeCount: employees.filter(emp => emp.department === dept.id).length
  }));

  const employmentTypeDistribution = {
    full_time: employees.filter(emp => emp.employment_status === 'full_time').length,
    part_time: employees.filter(emp => emp.employment_status === 'part_time').length,
    contract: employees.filter(emp => emp.employment_status === 'contract').length,
    intern: employees.filter(emp => emp.employment_status === 'intern').length
  };

  const leaveTypeStats = {
    vacation: leaveRequests.filter(req => req.leave_type === 'vacation').length,
    sick: leaveRequests.filter(req => req.leave_type === 'sick').length,
    personal: leaveRequests.filter(req => req.leave_type === 'personal').length,
    maternity: leaveRequests.filter(req => req.leave_type === 'maternity').length,
    paternity: leaveRequests.filter(req => req.leave_type === 'paternity').length
  };

  const avgRating = performanceReviews.length > 0 
    ? performanceReviews
        .filter(r => r.overall_score)
        .reduce((sum, r) => sum + (r.overall_score || 0), 0) / 
       performanceReviews.filter(r => r.overall_score).length
    : 0;

  const totalEmployees = (metrics as any)?.total_employees || employees.length || 1;

  if (isLoading) {
    return <div>Loading HR analytics...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Employee Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12%</div>
            <p className="text-xs text-muted-foreground">Year over year</p>
            <Progress value={12} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
            <Award className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground">Above industry average</p>
            <Progress value={94.2} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Tenure</CardTitle>
            <Clock className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3.2 yrs</div>
            <p className="text-xs text-muted-foreground">Company average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Score</CardTitle>
            <Target className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgRating.toFixed(1)}/5</div>
            <p className="text-xs text-muted-foreground">Average rating</p>
            <Progress value={(avgRating / 5) * 100} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Department Distribution</CardTitle>
            <CardDescription>Employee count by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {employeesByDepartment.map((dept) => (
                <div key={dept.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{dept.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {dept.employeeCount} employees
                    </span>
                  </div>
                  <Progress 
                    value={totalEmployees > 0 ? (dept.employeeCount / totalEmployees) * 100 : 0} 
                    className="h-2"
                  />
                </div>
              ))}
              {employeesByDepartment.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No departments found
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Employment Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Employment Types</CardTitle>
            <CardDescription>Distribution of employment types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(employmentTypeDistribution).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-primary"></div>
                    <span className="capitalize">{type.replace('_', ' ')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{count}</span>
                    <Badge variant="secondary">
                      {totalEmployees > 0 ? ((count / totalEmployees) * 100).toFixed(1) : 0}%
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Leave Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Leave Patterns</CardTitle>
            <CardDescription>Leave requests by type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(leaveTypeStats).map(([type, count]) => (
                <div key={type} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="capitalize">{type}</span>
                    <span className="text-sm text-muted-foreground">
                      {count} requests
                    </span>
                  </div>
                  <Progress 
                    value={leaveRequests.length > 0 ? (count / leaveRequests.length) * 100 : 0} 
                    className="h-2"
                  />
                </div>
              ))}
              {leaveRequests.length === 0 && (
                <p className="text-center text-muted-foreground py-4">
                  No leave requests found
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Performance Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Performance Trends</CardTitle>
            <CardDescription>Employee performance insights</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
                <div>
                  <p className="font-medium text-green-900 dark:text-green-100">
                    High Performers
                  </p>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    Rating 4-5
                  </p>
                </div>
                <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                  {performanceReviews.filter(r => (r.overall_score || 0) >= 4).length}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950/20">
                <div>
                  <p className="font-medium text-yellow-900 dark:text-yellow-100">
                    Average Performers
                  </p>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Rating 2-3
                  </p>
                </div>
                <div className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                  {performanceReviews.filter(r => (r.overall_score || 0) >= 2 && (r.overall_score || 0) < 4).length}
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
                <div>
                  <p className="font-medium text-red-900 dark:text-red-100">
                    Needs Improvement
                  </p>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    Rating 1
                  </p>
                </div>
                <div className="text-2xl font-bold text-red-900 dark:text-red-100">
                  {performanceReviews.filter(r => (r.overall_score || 0) === 1).length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Key Insights</CardTitle>
          <CardDescription>AI-powered HR insights and recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium">Strengths</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-green-500" />
                  <span className="text-sm">High employee satisfaction rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award className="h-4 w-4 text-blue-500" />
                  <span className="text-sm">Strong performance review completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-purple-500" />
                  <span className="text-sm">Balanced team distribution</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="font-medium">Recommendations</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-orange-500" />
                  <span className="text-sm">Schedule overdue performance reviews</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-red-500" />
                  <span className="text-sm">Focus on employee development programs</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-500" />
                  <span className="text-sm">Consider department restructuring</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};