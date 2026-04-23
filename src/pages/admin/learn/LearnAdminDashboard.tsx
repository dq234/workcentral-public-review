import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  BookOpen, Users, Building2, Award, TrendingUp, 
  DollarSign, BarChart3, Plus, Settings
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useTenant } from '@/contexts/TenantContext';
import { SITE_URL } from '@/config/urls';

const LearnAdminDashboard: React.FC = () => {
  const { tenantId } = useTenant();

  // NOTE: learn_* tables currently have no workspace_id column.
  // Queries are tenant-key-scoped so cache is per-workspace, but
  // actual row-level filtering requires a future schema migration
  // to add workspace_id to learn_organizations, learn_courses, etc.
  // RLS provides the defense-in-depth backstop.
  const { data: stats, isLoading } = useQuery({
    queryKey: ['learn-admin-stats', tenantId],
    queryFn: async () => {
      const [
        coursesResult,
        enrollmentsResult,
        orgsResult,
        certificatesResult,
        revenueResult
      ] = await Promise.all([
        (supabase as any).from('learn_courses').select('id', { count: 'exact', head: true }),
        (supabase as any).from('learn_enrollments').select('id', { count: 'exact', head: true }),
        (supabase as any).from('learn_organizations').select('id', { count: 'exact', head: true }),
        (supabase as any).from('learn_certificates').select('id', { count: 'exact', head: true }),
        (supabase as any).from('learn_invoices').select('total_amount').eq('status', 'paid')
      ]);

      const totalRevenue = revenueResult.data?.reduce((sum: number, inv: any) => sum + (inv.total_amount || 0), 0) || 0;

      return {
        totalCourses: coursesResult.count || 0,
        totalEnrollments: enrollmentsResult.count || 0,
        totalOrganizations: orgsResult.count || 0,
        totalCertificates: certificatesResult.count || 0,
        totalRevenue
      };
    },
    enabled: !!tenantId
  });

  const statCards = [
    {
      title: 'Total Courses',
      value: stats?.totalCourses || 0,
      icon: BookOpen,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      href: '/app/admin/learn/courses'
    },
    {
      title: 'Total Enrollments',
      value: stats?.totalEnrollments || 0,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      href: '/app/admin/learn/enrollments'
    },
    {
      title: 'Organizations',
      value: stats?.totalOrganizations || 0,
      icon: Building2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      href: '/app/admin/learn/orgs'
    },
    {
      title: 'Certificates Issued',
      value: stats?.totalCertificates || 0,
      icon: Award,
      color: 'text-amber-600',
      bgColor: 'bg-amber-100',
      href: '/app/admin/learn/certificates'
    }
  ];

  const formattedRevenue = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0
  }).format(stats?.totalRevenue || 0);

  return (
    <>
      <Helmet>
        <title>Learning Admin | WorkCentral</title>
        <meta name="robots" content="noindex" />
        <link rel="canonical" href={`${SITE_URL}/admin/learn`} />
      </Helmet>

      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Learning Management</h1>
            <p className="text-muted-foreground">Manage courses, enrollments, and organizations</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" asChild>
              <Link to="/app/admin/learn/settings">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </Button>
            <Button asChild>
              <Link to="/app/admin/learn/courses/new">
                <Plus className="mr-2 h-4 w-4" />
                New Course
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {isLoading ? (
            [1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <Skeleton className="h-4 w-24" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-16" />
                </CardContent>
              </Card>
            ))
          ) : (
            statCards.map((stat) => (
              <Link key={stat.title} to={stat.href}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </CardTitle>
                    <div className={`p-2 rounded-lg ${stat.bgColor}`}>
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                  </CardContent>
                </Card>
              </Link>
            ))
          )}
        </div>

        {/* Revenue Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Total Revenue</CardTitle>
                <CardDescription>All-time course sales</CardDescription>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-10 w-48" />
            ) : (
              <div className="text-4xl font-bold text-green-600">{formattedRevenue}</div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Course Management
              </CardTitle>
              <CardDescription>Create and manage courses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/app/admin/learn/courses">View All Courses</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/app/admin/learn/courses/new">Create New Course</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Enterprise Training
              </CardTitle>
              <CardDescription>Manage organizations and licenses</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/app/admin/learn/orgs">View Organizations</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/app/admin/learn/orgs/new">Add Organization</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Reports & Analytics
              </CardTitle>
              <CardDescription>View learning analytics</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/app/admin/learn/reports/enrollments">Enrollment Report</Link>
              </Button>
              <Button variant="outline" className="w-full justify-start" asChild>
                <Link to="/app/admin/learn/reports/completion">Completion Report</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default LearnAdminDashboard;
