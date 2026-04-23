import React, { useState, Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Users, 
  UserPlus, 
  TrendingUp, 
  Award, 
  Clock, 
  FileText, 
  BarChart3,
  Shield,
  Heart,
  GraduationCap,
  Building,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useComprehensiveHRM } from '@/hooks/hrm/useComprehensiveHRM';

// Lazy load heavy tab components to prevent import-chain crashes
const EmployeeEngagement = React.lazy(() => import('@/components/hr/enhanced/EmployeeEngagement'));
const PerformanceManagement = React.lazy(() => import('@/components/hr/enhanced/PerformanceManagement'));
const BiometricAttendance = React.lazy(() => import('@/components/hr/enhanced/BiometricAttendance'));
const ComplianceCenter = React.lazy(() => import('@/components/hr/enhanced/ComplianceCenter'));
const LearningManagement = React.lazy(() => import('@/components/hr/enhanced/LearningManagement'));
const RecruitmentPipeline = React.lazy(() => import('@/components/hr/enhanced/RecruitmentPipeline'));
const EnhancedInternalStaffDirectory = React.lazy(() => import('@/components/admin/EnhancedInternalStaffDirectory'));
const StaffOnboarding = React.lazy(() => import('@/components/admin/StaffOnboarding'));

// Simple error boundary for tab content
class TabErrorBoundary extends React.Component<
  { children: React.ReactNode; fallbackLabel?: string },
  { hasError: boolean; error?: Error }
> {
  state = { hasError: false, error: undefined as Error | undefined };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <Card className="border-destructive/30">
          <CardContent className="p-8 text-center space-y-2">
            <AlertCircle className="h-8 w-8 mx-auto text-destructive" />
            <p className="text-sm text-muted-foreground">
              Failed to load {this.props.fallbackLabel || 'this section'}. 
            </p>
            <p className="text-xs text-muted-foreground/60">{this.state.error?.message}</p>
          </CardContent>
        </Card>
      );
    }
    return this.props.children;
  }
}

const TabFallback = () => (
  <div className="space-y-4">
    <Skeleton className="h-8 w-48" />
    <Skeleton className="h-64 w-full" />
  </div>
);

const HRDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const location = useLocation();
  
  const { 
    metrics: hrMetrics = {
      total_employees: 0,
      active_employees: 0,
      pending_leave_requests: 0,
      attendance_rate: 0,
      performance_reviews_due: 0,
      average_performance_score: 0,
      payroll_processed: 0,
      turnover_rate: 0,
      new_hires_this_month: 0,
      departments: []
    }, 
    loading: isLoading,
  } = useComprehensiveHRM();

  const departmentBreakdown = [
    { name: 'Engineering', count: 45, percentage: 28.8 },
    { name: 'Sales', count: 32, percentage: 20.5 },
    { name: 'Marketing', count: 24, percentage: 15.4 },
    { name: 'Operations', count: 22, percentage: 14.1 },
    { name: 'Finance', count: 18, percentage: 11.5 },
    { name: 'HR', count: 15, percentage: 9.6 }
  ];

  const recentActivities = [
    { id: 1, type: 'new_hire', message: 'Sarah Johnson joined as Senior Product Manager', timestamp: '2 hours ago', department: 'Product' },
    { id: 2, type: 'performance_review', message: 'Q1 Performance reviews completed for Engineering team', timestamp: '4 hours ago', department: 'Engineering' },
    { id: 3, type: 'training', message: 'Leadership Development program launched', timestamp: '1 day ago', department: 'All' },
    { id: 4, type: 'policy_update', message: 'Remote work policy updated', timestamp: '2 days ago', department: 'All' }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'new_hire': return <UserPlus className="h-4 w-4 text-green-600" />;
      case 'performance_review': return <Award className="h-4 w-4 text-blue-600" />;
      case 'training': return <GraduationCap className="h-4 w-4 text-purple-600" />;
      case 'policy_update': return <FileText className="h-4 w-4 text-orange-600" />;
      default: return <AlertCircle className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const quickActions = [
    { label: 'New Hire', icon: UserPlus, tab: 'onboarding' },
    { label: 'Review', icon: Award, tab: 'performance' },
    { label: 'Attendance', icon: Clock, tab: 'attendance' },
    { label: 'Training', icon: GraduationCap, tab: 'learning' },
    { label: 'Hiring', icon: Building, tab: 'recruitment' },
    { label: 'Compliance', icon: Shield, tab: 'compliance' },
  ];

  const metricCards = [
    { title: 'Total Employees', value: hrMetrics?.total_employees || 0, sub: `+${hrMetrics?.new_hires_this_month || 0} new this month`, icon: Users },
    { title: 'Attendance Rate', value: `${hrMetrics?.attendance_rate?.toFixed?.(1) || '0'}%`, sub: 'Above industry average', icon: Clock },
    { title: 'Engagement Score', value: '85%', sub: '+5% from last quarter', icon: Heart },
    { title: 'Performance', value: `${hrMetrics?.average_performance_score?.toFixed?.(1) || '0'}/5`, sub: 'Average team score', icon: Award },
    { title: 'Pending Actions', value: hrMetrics?.pending_leave_requests || 0, sub: 'Require your attention', icon: AlertCircle },
  ];

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-3">
          <Skeleton className="h-12 w-96" />
          <Skeleton className="h-6 w-[500px]" />
        </div>
        <Skeleton className="h-40 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>People & Culture | WorkCentral</title>
        <meta name="description" content="Comprehensive human resources management dashboard with employee analytics, performance tracking, and HR tools." />
        <link rel="canonical" href={`${window.location.origin}${location.pathname}`} />
      </Helmet>

      {/* Gradient Header — matches DocumentationHub */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3">
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            People & Culture
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed max-w-2xl">
            Complete HR management system with AI-powered insights, employee analytics, and performance tracking
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {hrMetrics?.total_employees || 0} employees
            </span>
            <span className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4" />
              {hrMetrics?.active_employees || 0} active
            </span>
            <span className="flex items-center gap-1">
              <TrendingUp className="h-4 w-4" />
              {hrMetrics?.turnover_rate?.toFixed?.(1) || '0'}% turnover
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="lg"
            className="hover-scale transition-all duration-200"
          >
            <FileText className="h-5 w-5 mr-2" />
            HR Reports
          </Button>
          <Button 
            size="lg"
            className="hover-scale transition-all duration-200 shadow-lg hover:shadow-xl"
          >
            <UserPlus className="h-5 w-5 mr-2" />
            Add Employee
          </Button>
        </div>
      </div>

      {/* Glassmorphic Summary Card */}
      <Card className="bg-gradient-to-br from-card/50 to-card/80 backdrop-blur-sm border-muted-foreground/20">
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {metricCards.map((metric, index) => (
              <div 
                key={metric.title} 
                className="text-center space-y-2 animate-fade-in"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className="mx-auto w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <metric.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="text-2xl font-bold text-foreground">{metric.value}</div>
                <div className="text-xs text-muted-foreground font-medium">{metric.title}</div>
                <div className="text-xs text-muted-foreground/70">{metric.sub}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-9 bg-muted/50 backdrop-blur-sm">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="directory">Directory</TabsTrigger>
          <TabsTrigger value="onboarding">Onboarding</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="learning">Learning</TabsTrigger>
          <TabsTrigger value="recruitment">Recruitment</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Department Breakdown */}
            <Card className="lg:col-span-2 hover:shadow-xl transition-all duration-300 hover:border-primary/20 animate-fade-in" style={{ animationDelay: '100ms' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-primary" />
                  Department Breakdown
                </CardTitle>
                <CardDescription>Employee distribution across departments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {departmentBreakdown.map((dept, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: `hsl(${index * 60}, 70%, 50%)`}} />
                        <span className="font-medium text-foreground">{dept.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                          <div 
                            className="h-full rounded-full bg-primary/70 transition-all duration-500"
                            style={{ width: `${dept.percentage}%` }}
                          />
                        </div>
                        <span className="text-sm text-muted-foreground w-12 text-right">{dept.percentage}%</span>
                        <Badge variant="outline">{dept.count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activities */}
            <Card className="hover:shadow-xl transition-all duration-300 hover:border-primary/20 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Recent Activities
                </CardTitle>
                <CardDescription>Latest HR updates and activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-3 group">
                      <div className="mt-0.5 p-1.5 rounded-full bg-muted group-hover:bg-primary/10 transition-colors">
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium leading-tight text-foreground">{activity.message}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <p className="text-xs text-muted-foreground">{activity.timestamp}</p>
                          <Badge variant="secondary" className="text-xs">{activity.department}</Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-2xl font-semibold text-foreground mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {quickActions.map((action, index) => (
                <Card 
                  key={action.label}
                  className="group hover:shadow-xl transition-all duration-300 cursor-pointer hover:scale-105 hover:border-primary/20 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => setActiveTab(action.tab)}
                >
                  <CardContent className="p-6 text-center space-y-3">
                    <div className="relative inline-block">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/5 rounded-full scale-0 group-hover:scale-100 transition-transform duration-300" />
                      <action.icon className="h-8 w-8 mx-auto relative z-10 text-primary transition-all duration-200 group-hover:scale-110" />
                    </div>
                    <h3 className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors">
                      {action.label}
                    </h3>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="directory">
          <TabErrorBoundary fallbackLabel="Staff Directory">
            <Suspense fallback={<TabFallback />}>
              <EnhancedInternalStaffDirectory />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="onboarding">
          <TabErrorBoundary fallbackLabel="Staff Onboarding">
            <Suspense fallback={<TabFallback />}>
              <StaffOnboarding />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="attendance">
          <TabErrorBoundary fallbackLabel="Biometric Attendance">
            <Suspense fallback={<TabFallback />}>
              <BiometricAttendance />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="performance">
          <TabErrorBoundary fallbackLabel="Performance Management">
            <Suspense fallback={<TabFallback />}>
              <PerformanceManagement />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="engagement">
          <TabErrorBoundary fallbackLabel="Employee Engagement">
            <Suspense fallback={<TabFallback />}>
              <EmployeeEngagement />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="learning">
          <TabErrorBoundary fallbackLabel="Learning Management">
            <Suspense fallback={<TabFallback />}>
              <LearningManagement />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="recruitment">
          <TabErrorBoundary fallbackLabel="Recruitment Pipeline">
            <Suspense fallback={<TabFallback />}>
              <RecruitmentPipeline />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>

        <TabsContent value="compliance">
          <TabErrorBoundary fallbackLabel="Compliance Center">
            <Suspense fallback={<TabFallback />}>
              <ComplianceCenter />
            </Suspense>
          </TabErrorBoundary>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HRDashboard;
