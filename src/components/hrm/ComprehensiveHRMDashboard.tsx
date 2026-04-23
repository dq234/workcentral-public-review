import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  Calendar, 
  Clock, 
  TrendingUp, 
  Award, 
  DollarSign,
  UserPlus,
  BarChart3
} from 'lucide-react';
import { useComprehensiveHRM } from '@/hooks/hrm/useComprehensiveHRM';

export const ComprehensiveHRMDashboard: React.FC = () => {
  const { metrics, loading, error } = useComprehensiveHRM();

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading HRM data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-destructive">
            <p>Failed to load HRM data: {error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!metrics) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            <p>No HRM data available</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const quickStats = [
    {
      title: "Total Employees",
      value: metrics.total_employees,
      icon: Users,
      description: `${metrics.active_employees} active`,
      color: "bg-blue-500"
    },
    {
      title: "Attendance Rate",
      value: `${metrics.attendance_rate}%`,
      icon: Clock,
      description: "This month",
      color: "bg-green-500"
    },
    {
      title: "Pending Leave",
      value: metrics.pending_leave_requests,
      icon: Calendar,
      description: "Requests awaiting approval",
      color: "bg-orange-500"
    },
    {
      title: "Avg Performance",
      value: metrics.average_performance_score,
      icon: Award,
      description: "Out of 5.0",
      color: "bg-purple-500"
    },
    {
      title: "New Hires",
      value: metrics.new_hires_this_month,
      icon: UserPlus,
      description: "This month",
      color: "bg-cyan-500"
    },
    {
      title: "Payroll Processed",
      value: metrics.payroll_processed,
      icon: DollarSign,
      description: "This month",
      color: "bg-emerald-500"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </p>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">
                    {stat.description}
                  </p>
                </div>
                <div className={`p-2 rounded-lg ${stat.color} bg-opacity-10`}>
                  <stat.icon className={`h-6 w-6 ${stat.color.replace('bg-', 'text-')}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Analytics */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Employee Growth
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span>Total Employees</span>
                    <span className="font-medium">{metrics.total_employees}</span>
                  </div>
                  <Progress value={(metrics.active_employees / metrics.total_employees) * 100} />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Active: {metrics.active_employees}</span>
                    <span>Inactive: {metrics.total_employees - metrics.active_employees}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Key Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Attendance Rate</span>
                    <Badge variant={metrics.attendance_rate >= 80 ? "default" : "destructive"}>
                      {metrics.attendance_rate}%
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Turnover Rate</span>
                    <Badge variant={metrics.turnover_rate <= 10 ? "default" : "destructive"}>
                      {metrics.turnover_rate}%
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Performance Score</span>
                    <Badge variant={metrics.average_performance_score >= 4 ? "default" : "secondary"}>
                      {metrics.average_performance_score}/5.0
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Department Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.departments.map((dept, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium">{dept.name}</span>
                        <span className="text-sm text-muted-foreground">{dept.count} employees</span>
                      </div>
                      <Progress 
                        value={(dept.count / metrics.total_employees) * 100} 
                        className="h-2"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {metrics.average_performance_score}
                  </div>
                  <div className="text-sm text-muted-foreground">Average Score</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    {metrics.performance_reviews_due}
                  </div>
                  <div className="text-sm text-muted-foreground">Reviews Due</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    85%
                  </div>
                  <div className="text-sm text-muted-foreground">Completion Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="attendance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Attendance Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-medium mb-2">Monthly Attendance</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Present Days</span>
                      <span className="font-medium">{Math.round(metrics.attendance_rate * 22 / 100)}</span>
                    </div>
                    <Progress value={metrics.attendance_rate} />
                    <div className="text-xs text-muted-foreground">
                      {metrics.attendance_rate}% attendance rate this month
                    </div>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-medium mb-2">Leave Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Pending Requests</span>
                      <Badge variant="outline">{metrics.pending_leave_requests}</Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Approved This Month</span>
                      <Badge variant="outline">12</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">Add Employee</Button>
            <Button size="sm" variant="outline">Process Payroll</Button>
            <Button size="sm" variant="outline">Schedule Review</Button>
            <Button size="sm" variant="outline">Generate Report</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};