import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useNavigate } from 'react-router-dom';
import { useEnsureStaffProfile } from '@/hooks/useEnsureStaffProfile';
import { useWorkspace } from '@/hooks/useWorkspace';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, UserPlus, Clock, CalendarDays, Award, BookOpen, 
  Shield, BarChart3, Target, TrendingUp, Heart, FileText,
  DollarSign, Layers, LogOut, Ticket, Umbrella, FolderOpen,
  ClipboardList, GraduationCap, Cake, PartyPopper
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

const UnifiedHROperationsHQ: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const navigate = useNavigate();
  useEnsureStaffProfile(activeWorkspace?.id ?? null);
  const { employees, isLoading } = useComprehensiveHR();

  // Live metrics from DB
  const { data: pendingLeaves = 0 } = useQuery({
    queryKey: ['hr-pending-leaves'],
    queryFn: async () => {
      const { count } = await supabase
        .from('leave_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');
      return count || 0;
    },
  });

  const { data: todayAttendance = 0 } = useQuery({
    queryKey: ['hr-today-attendance'],
    queryFn: async () => {
      const today = format(new Date(), 'yyyy-MM-dd');
      const { count } = await supabase
        .from('attendance_records')
        .select('*', { count: 'exact', head: true })
        .gte('check_in', today);
      return count || 0;
    },
  });

  const totalEmployees = employees?.length || 0;
  const fullTimeCount = employees?.filter(e => e.employment_status === 'full_time').length || 0;
  const attendanceRate = totalEmployees > 0 ? Math.round((todayAttendance / totalEmployees) * 100) : 0;

  // New hires in last 15 days
  const recentHires = employees?.filter(e => {
    if (!e.hire_date) return false;
    const hireDate = new Date(e.hire_date);
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(fifteenDaysAgo.getDate() - 15);
    return hireDate >= fifteenDaysAgo;
  }) || [];

  // Today's birthdays (month + day match)
  const todayBirthdays = employees?.filter(e => {
    const dob = (e as any).date_of_birth;
    if (!dob) return false;
    const dobDate = new Date(dob);
    const today = new Date();
    return dobDate.getMonth() === today.getMonth() && dobDate.getDate() === today.getDate();
  }) || [];

  // Work anniversaries today
  const todayAnniversaries = employees?.filter(e => {
    if (!e.hire_date) return false;
    const hire = new Date(e.hire_date);
    const today = new Date();
    return hire.getMonth() === today.getMonth() && hire.getDate() === today.getDate() && hire.getFullYear() !== today.getFullYear();
  }) || [];

  const metrics = [
    { title: 'Total Employees', value: totalEmployees.toString(), sub: `${fullTimeCount} full-time`, icon: Users },
    { title: 'Today\'s Attendance', value: todayAttendance.toString(), sub: `${attendanceRate}% rate`, icon: Clock },
    { title: 'Pending Leaves', value: pendingLeaves.toString(), sub: 'awaiting approval', icon: CalendarDays },
    { title: 'New Hires', value: recentHires.length.toString(), sub: 'last 15 days', icon: UserPlus },
  ];

  const quickLinks = [
    { title: 'Employee Directory', icon: Users, href: '/internal/hr/employees' },
    { title: 'Attendance', icon: Clock, href: '/internal/hr/attendance' },
    { title: 'Leave Management', icon: CalendarDays, href: '/internal/hr/leave' },
    { title: 'Approvals Hub', icon: ClipboardList, href: '/internal/hr/approvals' },
    { title: 'Performance Reviews', icon: Award, href: '/internal/hr/performance' },
    { title: 'Goals & OKRs', icon: Target, href: '/internal/hr/goals' },
    { title: 'Training', icon: GraduationCap, href: '/internal/hr/training' },
    { title: 'Benefits', icon: Umbrella, href: '/internal/hr/benefits' },
    { title: 'HR Cases', icon: Ticket, href: '/internal/hr/cases' },
    { title: 'Documents', icon: FolderOpen, href: '/internal/hr/documents' },
    { title: 'Payroll', icon: DollarSign, href: '/internal/hr/payroll' },
    { title: 'Org Chart', icon: Layers, href: '/internal/hr/org-chart' },
    { title: 'Onboarding', icon: UserPlus, href: '/internal/hr/onboarding' },
    { title: 'Offboarding', icon: LogOut, href: '/internal/hr/offboarding' },
    { title: 'Analytics', icon: TrendingUp, href: '/internal/hr/analytics' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading HR data...</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>HR People Home | WorkCentral Internal</title>
        <meta name="description" content="Zoho People-style HR dashboard with live workforce metrics" />
      </Helmet>

      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">People Home</h1>
          <p className="text-muted-foreground">Your workforce at a glance</p>
        </div>

        {/* KPI Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((m, i) => (
            <Card key={i}>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground">{m.title}</CardTitle>
                <m.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{m.value}</div>
                <p className="text-xs text-muted-foreground">{m.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Celebrations & Activity Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Birthdays */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Cake className="h-5 w-5 text-pink-500" />
                <CardTitle className="text-base">Today's Birthdays</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {todayBirthdays.length === 0 ? (
                <p className="text-sm text-muted-foreground">No birthdays today</p>
              ) : (
                <div className="space-y-2">
                  {todayBirthdays.map((e: any) => (
                    <div key={e.id} className="flex items-center gap-2">
                      <Badge variant="outline" className="text-pink-600 border-pink-200">🎂</Badge>
                      <span className="text-sm">{e.first_name} {e.last_name}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Work Anniversaries */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <PartyPopper className="h-5 w-5 text-amber-500" />
                <CardTitle className="text-base">Work Anniversaries</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {todayAnniversaries.length === 0 ? (
                <p className="text-sm text-muted-foreground">No anniversaries today</p>
              ) : (
                <div className="space-y-2">
                  {todayAnniversaries.map((e: any) => {
                    const years = new Date().getFullYear() - new Date(e.hire_date).getFullYear();
                    return (
                      <div key={e.id} className="flex items-center justify-between">
                        <span className="text-sm">{e.first_name} {e.last_name}</span>
                        <Badge variant="secondary">{years} year{years > 1 ? 's' : ''}</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* New Hires */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-emerald-500" />
                <CardTitle className="text-base">Recent New Hires</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {recentHires.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent hires</p>
              ) : (
                <div className="space-y-2">
                  {recentHires.slice(0, 5).map((e: any) => (
                    <div key={e.id} className="flex items-center justify-between">
                      <span className="text-sm">{e.first_name} {e.last_name}</span>
                      <span className="text-xs text-muted-foreground">{e.department || 'N/A'}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Services Grid (Zoho People style) */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Services</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {quickLinks.map((link) => (
              <Card 
                key={link.href}
                className="cursor-pointer hover:shadow-md hover:border-primary/30 transition-all"
                onClick={() => navigate(link.href)}
              >
                <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <link.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{link.title}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default UnifiedHROperationsHQ;
