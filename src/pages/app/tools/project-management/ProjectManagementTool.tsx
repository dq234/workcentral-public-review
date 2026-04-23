
import React, { useState, useMemo } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ClipboardList, 
  CheckCircle, 
  Clock, 
  Users, 
  Plus,
  AlertCircle 
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useProjects } from './hooks/useProjects';
import { useTasks } from './hooks/useTasks';
import CreateProjectDialog from './components/CreateProjectDialog';
import ProjectsList from './components/ProjectsList';
import ProjectDetailsView from './components/ProjectDetailsView';
import { toast } from 'sonner';
import TestProjectCreation from './components/TestProjectCreation';

const ProjectManagementTool: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<ProjectManagementMain />} />
      <Route path="/:projectId" element={<ProjectDetailsView />} />
    </Routes>
  );
};

const ProjectManagementMain: React.FC = () => {
  const { user } = useAuth();
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const { projects, isLoading, updateProject, deleteProject } = useProjects(user?.id || '');

  // Calculate statistics from real data
  const stats = useMemo(() => {
    const activeProjects = projects.filter(p => p.status === 'in_progress').length;
    const completedProjects = projects.filter(p => p.status === 'completed').length;
    const plannedProjects = projects.filter(p => p.status === 'planned').length;
    const onHoldProjects = projects.filter(p => p.status === 'on_hold').length;
    
    return {
      activeProjects,
      completedProjects,
      plannedProjects,
      onHoldProjects,
      totalProjects: projects.length
    };
  }, [projects]);

  const handleUpdateProject = (projectId: string, updates: any) => {
    updateProject({ projectId, project: updates });
    toast.success('Project updated successfully');
  };

  const handleDeleteProject = (projectId: string) => {
    deleteProject(projectId);
    toast.success('Project deleted successfully');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground mt-2">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Project Management</h2>
          <p className="text-muted-foreground">Plan, track, and manage your projects effectively</p>
        </div>
        <Button onClick={() => setCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <ClipboardList className="mr-2 h-5 w-5 text-primary" />
              Active Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.activeProjects}</p>
            <p className="text-xs text-muted-foreground">Currently in progress</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <CheckCircle className="mr-2 h-5 w-5 text-primary" />
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.completedProjects}</p>
            <p className="text-xs text-muted-foreground">Successfully finished</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <Clock className="mr-2 h-5 w-5 text-primary" />
              Planned
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.plannedProjects}</p>
            <p className="text-xs text-muted-foreground">Ready to start</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-medium flex items-center">
              <AlertCircle className="mr-2 h-5 w-5 text-primary" />
              On Hold
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.onHoldProjects}</p>
            <p className="text-xs text-muted-foreground">Temporarily paused</p>
          </CardContent>
        </Card>
      </div>
      
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Projects ({stats.totalProjects})</TabsTrigger>
          <TabsTrigger value="active">Active ({stats.activeProjects})</TabsTrigger>
          <TabsTrigger value="planned">Planned ({stats.plannedProjects})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({stats.completedProjects})</TabsTrigger>
          <TabsTrigger value="test">Test Creation</TabsTrigger>
        </TabsList>
        
        <TabsContent value="all">
          <ProjectsList 
            projects={projects}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        </TabsContent>
        
        <TabsContent value="active">
          <ProjectsList 
            projects={projects.filter(p => p.status === 'in_progress')}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        </TabsContent>
        
        <TabsContent value="planned">
          <ProjectsList 
            projects={projects.filter(p => p.status === 'planned')}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        </TabsContent>
        
        <TabsContent value="completed">
          <ProjectsList 
            projects={projects.filter(p => p.status === 'completed')}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
          />
        </TabsContent>
        
        <TabsContent value="test">
          <TestProjectCreation />
        </TabsContent>
      </Tabs>

      <CreateProjectDialog 
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />
    </div>
  );
};

export default ProjectManagementTool;
