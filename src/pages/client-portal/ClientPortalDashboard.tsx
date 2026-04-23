import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Users, 
  FileText, 
  MessageSquare, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ClientProject {
  id: string;
  survey_id: string;
  client_name: string;
  client_email: string;
  position_title: string;
  status: string;
  progress_percentage: number;
  estimated_completion_date: string;
  candidate_submissions: number;
  interviews_scheduled: number;
  offers_made: number;
  job_description: string;
  survey_data: any;
  created_at: string;
}

const ClientPortalDashboard: React.FC = () => {
  const [project, setProject] = useState<ClientProject | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('clientPortalToken');
    const email = localStorage.getItem('clientEmail');

    if (!token || !email) {
      navigate('/client-portal');
      return;
    }

    fetchProjectData(email, token);
  }, [navigate]);

  const fetchProjectData = async (email: string, token: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('get-client-project', {
        body: { email, accessToken: token }
      });

      if (error) throw error;

      if (data.success) {
        setProject(data.project);
      } else {
        toast.error('Failed to load project data');
        navigate('/client-portal');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      toast.error('Failed to load project data');
      navigate('/client-portal');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('clientPortalToken');
    localStorage.removeItem('clientEmail');
    navigate('/client-portal');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'on_hold': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p>Loading your recruitment portal...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md text-center">
          <CardContent className="pt-6">
            <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
            <h2 className="text-lg font-semibold mb-2">Project Not Found</h2>
            <p className="text-muted-foreground mb-4">
              We couldn't find your recruitment project. Please contact your recruitment specialist.
            </p>
            <Button onClick={handleLogout}>Return to Login</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{project.position_title} - Client Portal | WorkCentral</title>
        <meta name="description" content="Track your recruitment project progress in real-time" />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card sticky top-0 z-50">
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-foreground">Recruitment Portal</h1>
                <p className="text-sm text-muted-foreground">Welcome back, {project.client_name}</p>
              </div>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-6 py-8">
          {/* Project Overview */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-3xl font-bold">{project.position_title}</h2>
                <p className="text-muted-foreground">Project started {formatDate(project.created_at)}</p>
              </div>
              <Badge className={getStatusColor(project.status)}>
                {project.status.replace('_', ' ').toUpperCase()}
              </Badge>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Project Progress</span>
                <span>{project.progress_percentage}%</span>
              </div>
              <Progress value={project.progress_percentage} className="h-2" />
              {project.estimated_completion_date && (
                <p className="text-sm text-muted-foreground">
                  Estimated completion: {formatDate(project.estimated_completion_date)}
                </p>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Users className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{project.candidate_submissions}</p>
                    <p className="text-sm text-muted-foreground">Candidates Submitted</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{project.interviews_scheduled}</p>
                    <p className="text-sm text-muted-foreground">Interviews Scheduled</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{project.offers_made}</p>
                    <p className="text-sm text-muted-foreground">Offers Extended</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Information Tabs */}
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="candidates">Candidates</TabsTrigger>
              <TabsTrigger value="communication">Communication</TabsTrigger>
              <TabsTrigger value="requirements">Requirements</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Job Description</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    {project.job_description ? (
                      <div dangerouslySetInnerHTML={{ __html: project.job_description }} />
                    ) : (
                      <p className="text-muted-foreground">Job description is being prepared...</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="candidates" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>Candidate Pipeline</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-blue-600">{project.candidate_submissions}</p>
                        <p className="text-sm text-muted-foreground">Submitted</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-yellow-600">{project.interviews_scheduled}</p>
                        <p className="text-sm text-muted-foreground">In Interview</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-2xl font-bold text-green-600">{project.offers_made}</p>
                        <p className="text-sm text-muted-foreground">Offers Made</p>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Detailed candidate profiles and interview feedback will appear here as the process progresses.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="communication" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MessageSquare className="h-5 w-5" />
                    <span>Project Updates</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="border-l-4 border-primary pl-4">
                      <p className="font-medium">Project Initiated</p>
                      <p className="text-sm text-muted-foreground">
                        Your recruitment project has been created and our team is actively working on it.
                      </p>
                      <p className="text-xs text-muted-foreground">{formatDate(project.created_at)}</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Additional updates and communications will appear here as your project progresses.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="requirements" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <FileText className="h-5 w-5" />
                    <span>Original Requirements</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {project.survey_data && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium mb-2">Company Information</h4>
                          <p><strong>Company:</strong> {project.survey_data.companyName}</p>
                          <p><strong>Industry:</strong> {project.survey_data.industry}</p>
                          <p><strong>Size:</strong> {project.survey_data.companySize}</p>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Position Details</h4>
                          <p><strong>Department:</strong> {project.survey_data.department}</p>
                          <p><strong>Seniority:</strong> {project.survey_data.seniority}</p>
                          <p><strong>Location:</strong> {project.survey_data.location}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </>
  );
};

export default ClientPortalDashboard;