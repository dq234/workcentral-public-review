
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Clock, 
  Plus,
  ExternalLink,
  Building2,
  FileText,
  Calendar,
  BarChart3
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useRecruitmentAuth } from '@/hooks/recruitment/useRecruitmentAuth';

const RecruitmentService = () => {
  const navigate = useNavigate();
  const { profile, organization } = useRecruitmentAuth();

  // Fetch recent job applications using canonical 'applications' table
  const { data: recentApplications } = useQuery({
    queryKey: ['recent-applications', organization?.id],
    queryFn: async () => {
      if (!organization?.id) return [];
      
      const { data, error } = await supabase
        .from('applications')
        .select(`
          id,
          status,
          created_at,
          job_id,
          jobs!inner(
            title,
            department,
            tenant_id
          )
        `)
        .eq('jobs.tenant_id', organization.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) {
        console.error('Error fetching applications:', error);
        return [];
      }
      
      return data || [];
    },
    enabled: !!organization?.id,
  });

  // Fetch recruitment metrics using canonical tables
  const { data: metrics } = useQuery({
    queryKey: ['recruitment-metrics', organization?.id],
    queryFn: async () => {
      if (!organization?.id) return null;
      
      const { data: jobsData } = await supabase
        .from('jobs')
        .select('id, status')
        .eq('tenant_id', organization.id);

      const { data: applicationsData } = await supabase
        .from('applications')
        .select('id, status, job_id, jobs!inner(tenant_id)')
        .eq('jobs.tenant_id', organization.id);

      const activeJobs = jobsData?.filter(job => job.status === 'open').length || 0;
      const totalApplications = applicationsData?.length || 0;
      const pendingApplications = applicationsData?.filter(app => app.status === 'applied' || app.status === 'submitted').length || 0;

      return {
        activeJobs,
        totalApplications,
        pendingApplications,
        placementRate: 68 // This would be calculated based on actual data
      };
    },
    enabled: !!organization?.id,
  });

  const handleLaunchDashboard = () => {
    navigate('/recruitment');
  };

  const handleCreateJob = () => {
    navigate('/recruitment/jobs/new');
  };

  const quickActions = [
    {
      title: 'Post New Job',
      description: 'Create and publish a new job posting',
      icon: Plus,
      action: handleCreateJob,
      color: 'bg-blue-500'
    },
    {
      title: 'View Applications',
      description: 'Review candidate applications',
      icon: FileText,
      action: () => navigate('/recruitment/candidates'),
      color: 'bg-green-500'
    },
    {
      title: 'Schedule Interviews',
      description: 'Manage interview calendar',
      icon: Calendar,
      action: () => navigate('/recruitment/pipeline'),
      color: 'bg-purple-500'
    },
    {
      title: 'View Analytics',
      description: 'Track recruitment performance',
      icon: BarChart3,
      action: () => navigate('/recruitment/reports'),
      color: 'bg-orange-500'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Recruitment Management</h1>
          <p className="text-gray-600 mt-2">
            Streamline your hiring process with our comprehensive recruitment platform
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleCreateJob} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Post Job
          </Button>
          <Button onClick={handleLaunchDashboard} variant="outline" className="flex items-center gap-2">
            <ExternalLink className="h-4 w-4" />
            Full Dashboard
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.activeJobs || 0}</div>
            <p className="text-xs text-muted-foreground">Currently hiring</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalApplications || 0}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.pendingApplications || 0}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.placementRate || 0}%</div>
            <p className="text-xs text-muted-foreground">Hire rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-auto p-4 flex flex-col items-center gap-3 hover:shadow-md transition-shadow"
                onClick={action.action}
              >
                <div className={`p-2 rounded-lg ${action.color}`}>
                  <action.icon className="h-5 w-5 text-white" />
                </div>
                <div className="text-center">
                  <div className="font-medium">{action.title}</div>
                  <div className="text-xs text-muted-foreground">{action.description}</div>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Applications */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Applications</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/recruitment/candidates')}>
            View All
          </Button>
        </CardHeader>
        <CardContent>
          {recentApplications && recentApplications.length > 0 ? (
            <div className="space-y-4">
              {recentApplications.map((application: any) => (
                <div key={application.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                      <Users className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium">New Application</p>
                      <p className="text-sm text-gray-600">
                        {application.jobs?.title} • {application.jobs?.department}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(application.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant={
                    application.status === 'applied' || application.status === 'submitted' ? 'secondary' :
                    application.status === 'under_review' ? 'default' :
                    application.status === 'shortlisted' ? 'default' : 'secondary'
                  }>
                    {(application.status || 'applied').replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <Users className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No recent applications</p>
              <p className="text-sm">New applications will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Career Page Integration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Public Career Page
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-gray-600">
            Share your branded career page with potential candidates
          </p>
          <div className="flex items-center gap-3">
            <div className="flex-1 p-3 bg-gray-50 rounded-lg font-mono text-sm">
              {organization?.slug ? 
                `https://workcentral.ng/careers/${organization.slug}` : 
                'Configure organization to get career page URL'
              }
            </div>
            <Button 
              variant="outline" 
              onClick={() => window.open(`/careers/${organization?.slug}`, '_blank')}
              disabled={!organization?.slug}
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RecruitmentService;
