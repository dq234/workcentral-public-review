
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Calendar, Users, Briefcase, TrendingUp } from 'lucide-react';
import { toJobPosting, toInterview, parseJsonField, type JobPosting, type Interview } from '../types/enhanced';
import BulkResumeUpload from './BulkResumeUpload';
import CandidateKanbanBoard from './CandidateKanbanBoard';
import InterviewScheduler from './InterviewScheduler';
import JobDescriptionGenerator from './JobDescriptionGenerator';

const EnhancedRecruitmentDashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalCandidates: 0,
    activeJobs: 0,
    interviewsScheduled: 0,
    hiredThisMonth: 0
  });
  
  const [recentJobs, setRecentJobs] = useState<JobPosting[]>([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load statistics using canonical tables
      const [candidatesResult, jobsResult, interviewsResult] = await Promise.all([
        supabase.from('candidates').select('id').limit(1000),
        supabase.from('jobs').select('id').eq('status', 'open').limit(1000),
        supabase.from('interviews').select('id').gte('scheduled_at', new Date().toISOString()).limit(1000)
      ]);

      setStats({
        totalCandidates: candidatesResult.data?.length || 0,
        activeJobs: jobsResult.data?.length || 0,
        interviewsScheduled: interviewsResult.data?.length || 0,
        hiredThisMonth: 0 // Placeholder
      });

      // Load recent jobs using v_job_postings compatibility view
      const { data: jobsData } = await supabase
        .from('v_job_postings')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (jobsData) {
        const convertedJobs = jobsData.map(job => toJobPosting(job));
        setRecentJobs(convertedJobs);
      }

      // Load upcoming interviews with candidates and jobs
      const { data: interviewsData } = await supabase
        .from('interviews')
        .select(`
          *,
          candidates (*),
          jobs (*)
        `)
        .gte('scheduled_at', new Date().toISOString())
        .order('scheduled_at', { ascending: true })
        .limit(5);

      if (interviewsData) {
        const convertedInterviews = interviewsData.map(interview => ({
          ...interview,
          interview_type: interview.interview_type as 'phone' | 'video' | 'in-person',
          feedback: parseJsonField(interview.feedback, {}),
          candidates: interview.candidates ? {
            ...interview.candidates,
            parsed_resume_data: parseJsonField(interview.candidates.parsed_resume_data, {}),
            stage_history: parseJsonField(interview.candidates.stage_history, [])
          } : undefined,
          // Map jobs to job_postings for UI compatibility
          job_postings: interview.jobs ? toJobPosting(interview.jobs) : undefined
        })) as Interview[];
        
        setUpcomingInterviews(convertedInterviews);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Recruitment Dashboard</h1>
        <Button onClick={loadDashboardData} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Candidates</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCandidates}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeJobs}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Interviews Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.interviewsScheduled}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hired This Month</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.hiredThisMonth}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="candidates">Candidates</TabsTrigger>
          <TabsTrigger value="jobs">Jobs</TabsTrigger>
          <TabsTrigger value="interviews">Interviews</TabsTrigger>
          <TabsTrigger value="tools">Tools</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Job Postings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{job.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {job.organizations?.name || 'Unknown Company'} • {job.location}
                        </p>
                      </div>
                      <Badge variant={job.status === 'published' || job.status === 'open' ? 'default' : 'secondary'}>
                        {job.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upcoming Interviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {upcomingInterviews.map((interview) => (
                    <div key={interview.id} className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">
                          {interview.candidates?.first_name} {interview.candidates?.last_name}
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          {interview.job_postings?.title} • {interview.interview_type}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {new Date(interview.scheduled_at).toLocaleDateString()}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="candidates">
          <CandidateKanbanBoard />
        </TabsContent>

        <TabsContent value="jobs">
          <Card>
            <CardHeader>
              <CardTitle>Job Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p>Job posting management features will be implemented here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="interviews">
          <InterviewScheduler />
        </TabsContent>

        <TabsContent value="tools" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BulkResumeUpload />
            <JobDescriptionGenerator />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedRecruitmentDashboard;
