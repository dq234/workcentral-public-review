import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { MessageSquare, Users, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ClientChatInterface } from '@/components/recruitment/ClientChatInterface';
import { AICandidateRecommendations } from '@/components/recruitment/AICandidateRecommendations';
import { ClientFeedbackSystem } from '@/components/recruitment/ClientFeedbackSystem';
import { toast } from 'sonner';

interface ClientProject {
  id: string;
  project_title: string;
  position_details: any;
  project_status: string;
  progress_percentage: number;
  created_at: string;
  timeline: any;
  budget_range: string;
  requirements: any;
  client_email: string;
  client_name: string;
  company_name: string;
}

export default function ClientDashboard() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [activeProject, setActiveProject] = useState<ClientProject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClientProjects();
  }, []);

  const loadClientProjects = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('client_projects')
        .select('*')
        .eq('client_email', user.email)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setProjects(data || []);
      if (data && data.length > 0) {
        setActiveProject(data[0]);
      }
    } catch (error: any) {
      console.error('Error loading projects:', error);
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'on_hold': return 'bg-yellow-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <Clock className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'on_hold': return <AlertCircle className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Client Dashboard</h1>
          <p className="text-muted-foreground">Manage your recruitment projects and communicate with our team</p>
        </div>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Projects Yet</h3>
              <p className="text-muted-foreground">Contact our team to start your first recruitment project.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Projects Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card 
                key={project.id} 
                className={`cursor-pointer transition-all hover:shadow-md ${
                  activeProject?.id === project.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setActiveProject(project)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                <CardTitle className="text-lg">{project.project_title}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {project.position_details?.description || 'No description available'}
                </CardDescription>
                    </div>
                    <Badge className={`${getStatusColor(project.project_status)} text-white`}>
                      <div className="flex items-center gap-1">
                        {getStatusIcon(project.project_status)}
                        {project.project_status}
                      </div>
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>{project.progress_percentage}%</span>
                      </div>
                      <Progress value={project.progress_percentage} className="h-2" />
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <div>Budget: {project.budget_range || 'Not specified'}</div>
                      <div>Timeline: {project.timeline?.duration || 'TBD'}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Active Project Details */}
          {activeProject && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {activeProject.project_title}
                </CardTitle>
                <CardDescription>{activeProject.position_details?.description || 'No description available'}</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="overview" className="w-full">
                  <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="candidates">Candidates</TabsTrigger>
                    <TabsTrigger value="chat">Communication</TabsTrigger>
                    <TabsTrigger value="feedback">Feedback</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Project Timeline</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex justify-between">
                            <span>Start Date:</span>
                            <span>{activeProject.timeline?.start_date ? new Date(activeProject.timeline.start_date).toLocaleDateString() : 'TBD'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Est. Completion:</span>
                            <span>{activeProject.timeline?.end_date ? new Date(activeProject.timeline.end_date).toLocaleDateString() : 'TBD'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Current Progress:</span>
                            <span>{activeProject.progress_percentage || 0}%</span>
                          </div>
                          <Progress value={activeProject.progress_percentage || 0} className="h-3" />
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader>
                          <CardTitle className="text-lg">Requirements</CardTitle>
                        </CardHeader>
                        <CardContent>
                          {activeProject.requirements ? (
                            <div className="space-y-2">
                              {Object.entries(activeProject.requirements).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                  <span className="capitalize">{key.replace('_', ' ')}:</span>
                                  <span className="text-right">{String(value)}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-muted-foreground">No specific requirements listed</p>
                          )}
                        </CardContent>
                      </Card>
                    </div>
                  </TabsContent>

                  <TabsContent value="candidates">
                    <AICandidateRecommendations clientProjectId={activeProject.id} />
                  </TabsContent>

                  <TabsContent value="chat">
                    <ClientChatInterface />
                  </TabsContent>

                  <TabsContent value="feedback">
                    <ClientFeedbackSystem projectId={activeProject.id} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}