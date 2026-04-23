
import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  CheckCircle, 
  Clock, 
  User, 
  FileText, 
  BookOpen, 
  Users, 
  Calendar,
  Plus,
  MoreHorizontal,
  AlertCircle
} from 'lucide-react';
import { useOnboarding, useOnboardingWorkflow } from '../hooks/useOnboarding';
import { useWorkspace } from '@/hooks/useWorkspace';

const OnboardingWorkflow: React.FC = () => {
  const { activeWorkspace } = useWorkspace();
  const workspaceId = activeWorkspace?.id;
  const { workflows, activeWorkflows, scheduledWorkflows, avgProgress, workflowsLoading } = useOnboarding(workspaceId);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState<string | null>(null);

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Helmet>
        <title>Onboarding Workflow | WorkCentral</title>
        <meta name="description" content="Manage new employee onboarding processes and workflows." />
      </Helmet>

      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Onboarding Workflow</h1>
        <p className="text-muted-foreground">
          Streamline new employee onboarding with structured workflows and tracking
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Onboarding</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {workflowsLoading ? <Skeleton className="h-8 w-16" /> : (
              <>
                <div className="text-2xl font-bold">{activeWorkflows.length}</div>
                <p className="text-xs text-muted-foreground">New hires in progress</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {workflowsLoading ? <Skeleton className="h-8 w-16" /> : (
              <>
                <div className="text-2xl font-bold">{avgProgress}%</div>
                <p className="text-xs text-muted-foreground">Average completion rate</p>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {workflowsLoading ? <Skeleton className="h-8 w-16" /> : (
              <>
                <div className="text-2xl font-bold">{scheduledWorkflows.length}</div>
                <p className="text-xs text-muted-foreground">Upcoming onboarding</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active Onboarding</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>New Hires</CardTitle>
                  <Button size="sm" disabled>
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Hire
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {workflowsLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full" />)}
                  </div>
                ) : workflows.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Onboarding Workflows</h3>
                    <p className="text-muted-foreground text-sm">
                      No active onboarding workflows found. Create one to get started.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {workflows.map((workflow) => {
                      const name = workflow.name;
                      const isActive = workflow.status === 'active' || workflow.status === 'in_progress';

                      return (
                        <div
                          key={workflow.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedWorkflowId === workflow.id ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                          }`}
                          onClick={() => setSelectedWorkflowId(workflow.id)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <div className="font-medium">{name}</div>
                              <div className="text-sm text-muted-foreground">{workflow.description || 'Onboarding'}</div>
                            </div>
                            <Badge variant={isActive ? 'default' : 'secondary'}>
                              {workflow.status}
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span>Progress</span>
                              <span>{workflow.progress || 0}%</span>
                            </div>
                            <Progress value={workflow.progress || 0} className="h-2" />
                          </div>
                          {workflow.start_date && (
                            <div className="text-xs text-muted-foreground mt-2">
                              Start Date: {new Date(workflow.start_date).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <TasksPanel workflowId={selectedWorkflowId} />
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <CardTitle>Onboarding Templates</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Template Management</h3>
                <p className="text-muted-foreground">
                  Onboarding templates can be managed from the HR Admin panel.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Onboarding Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Analytics Being Enhanced</h3>
                <p className="text-muted-foreground">
                  Detailed onboarding analytics and insights will be available here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const TasksPanel: React.FC<{ workflowId: string | null }> = ({ workflowId }) => {
  if (!workflowId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Onboarding Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Select a workflow to view tasks</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return <TasksList workflowId={workflowId} />;
};

const TasksList: React.FC<{ workflowId: string }> = ({ workflowId }) => {
  const { tasks, tasksLoading, updateTask, isUpdating } = useOnboardingWorkflow(workflowId);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'done':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-yellow-500" />;
      default:
        return <Clock className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
      case 'done':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'documentation':
        return <FileText className="h-4 w-4" />;
      case 'equipment':
        return <User className="h-4 w-4" />;
      case 'training':
        return <BookOpen className="h-4 w-4" />;
      case 'social':
        return <Users className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const handleToggleStatus = (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'completed' || currentStatus === 'done'
      ? 'pending'
      : currentStatus === 'in_progress'
      ? 'completed'
      : 'in_progress';
    updateTask({ taskId, status: nextStatus });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Onboarding Tasks</CardTitle>
      </CardHeader>
      <CardContent>
        {tasksLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No tasks for this workflow yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-start gap-3 p-3 border rounded-lg">
                <button
                  onClick={() => handleToggleStatus(task.id, task.status)}
                  disabled={isUpdating}
                  className="mt-0.5"
                >
                  {getStatusIcon(task.status)}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div className="font-medium">{task.title}</div>
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(task.category)}
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {task.description && (
                    <div className="text-sm text-muted-foreground mt-1">
                      {task.description}
                    </div>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <Badge className={getStatusColor(task.status)}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    {task.due_date && (
                      <span className="text-xs text-muted-foreground">
                        Due: {new Date(task.due_date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default OnboardingWorkflow;
