import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { 
  CheckCircle2, 
  Clock, 
  User, 
  FileText, 
  BookOpen, 
  Users, 
  Calendar,
  Plus,
  MoreHorizontal,
  Laptop,
  Shield,
  GraduationCap,
  Coffee,
  MessageSquare,
  AlertCircle,
  ChevronRight,
  Edit,
  Eye
} from 'lucide-react';
import { useComprehensiveHR } from '@/hooks/useComprehensiveHR';

interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  category: 'documentation' | 'equipment' | 'training' | 'social' | 'compliance';
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  assignee?: string;
  dueDate: string;
  estimatedHours: number;
  dependencies?: string[];
  attachments?: string[];
  completionNotes?: string;
}

interface OnboardingWorkflow {
  id: string;
  name: string;
  description: string;
  templateId: string;
  newHire: {
    id: string;
    name: string;
    email: string;
    position: string;
    department: string;
    manager: string;
    startDate: string;
    avatar?: string;
  };
  status: 'scheduled' | 'active' | 'completed' | 'on_hold';
  progress: number;
  tasks: OnboardingTask[];
  milestones: {
    id: string;
    name: string;
    dueDate: string;
    completed: boolean;
    tasks: string[];
  }[];
  buddy?: {
    name: string;
    email: string;
    position: string;
  };
}

const AdvancedOnboardingWorkflow: React.FC = () => {
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>('1');
  const [viewMode, setViewMode] = useState<'overview' | 'details'>('overview');

  const { employees, onboardingWorkflows, isLoading } = useComprehensiveHR();

  // Transform onboarding workflows data
  const workflows: OnboardingWorkflow[] = onboardingWorkflows ? onboardingWorkflows.map((workflow: any) => {
    // Get employee info
    const employee = employees?.find((emp: any) => emp.id === workflow.employee_id);
    const buddy = workflow.buddy_id ? employees?.find((emp: any) => emp.id === workflow.buddy_id) : null;
    
    // Transform tasks
    const tasks: OnboardingTask[] = workflow.hr_onboarding_tasks?.map((task: any) => ({
      id: task.id,
      title: task.title,
      description: task.description || '',
      category: task.category,
      status: task.status,
      assignee: task.assigned_to ? 'Team Member' : 'HR Team',
      dueDate: task.due_date,
      estimatedHours: task.estimated_hours || 1,
      dependencies: task.dependencies || [],
      completionNotes: task.completion_notes
    })) || [];

    // Calculate milestones based on task categories
    const milestones = [
      {
        id: '1',
        name: 'Documentation Complete',
        dueDate: workflow.start_date || new Date().toISOString().split('T')[0],
        completed: tasks.filter(t => t.category === 'documentation').every(t => t.status === 'completed'),
        tasks: tasks.filter(t => t.category === 'documentation').map(t => t.id)
      },
      {
        id: '2',
        name: 'Equipment Setup',
        dueDate: workflow.start_date || new Date().toISOString().split('T')[0],
        completed: tasks.filter(t => t.category === 'equipment').every(t => t.status === 'completed'),
        tasks: tasks.filter(t => t.category === 'equipment').map(t => t.id)
      },
      {
        id: '3',
        name: 'Training & Social Integration',
        dueDate: workflow.target_completion_date || new Date().toISOString().split('T')[0],
        completed: tasks.filter(t => ['training', 'social'].includes(t.category)).every(t => t.status === 'completed'),
        tasks: tasks.filter(t => ['training', 'social'].includes(t.category)).map(t => t.id)
      }
    ];

    return {
      id: workflow.id,
      name: workflow.name,
      description: workflow.description || '',
      templateId: workflow.template_id || '',
      newHire: {
        id: workflow.employee_id,
        name: employee ? `${employee.first_name} ${employee.last_name}` : 'Unknown Employee',
        email: employee?.email || '',
        position: employee?.position || 'Unknown Position',
        department: employee?.department || 'Unknown Department',
        manager: 'Manager', // Would need manager relationship
        startDate: workflow.start_date || new Date().toISOString().split('T')[0]
      },
      status: workflow.status,
      progress: workflow.progress || 0,
      tasks,
      milestones,
      buddy: buddy ? {
        name: `${buddy.first_name} ${buddy.last_name}`,
        email: buddy.email,
        position: buddy.position
      } : undefined
    };
  }) : [];

  const currentWorkflow = workflows.find(w => w.id === selectedWorkflow) || workflows[0];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'blocked':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'blocked':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'documentation':
        return <FileText className="h-4 w-4" />;
      case 'equipment':
        return <Laptop className="h-4 w-4" />;
      case 'training':
        return <GraduationCap className="h-4 w-4" />;
      case 'social':
        return <Coffee className="h-4 w-4" />;
      case 'compliance':
        return <Shield className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'documentation':
        return 'bg-blue-100 text-blue-800';
      case 'equipment':
        return 'bg-purple-100 text-purple-800';
      case 'training':
        return 'bg-green-100 text-green-800';
      case 'social':
        return 'bg-orange-100 text-orange-800';
      case 'compliance':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getWorkflowStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'active':
        return 'bg-blue-100 text-blue-800';
      case 'on_hold':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Advanced Onboarding Workflow</h2>
          <p className="text-muted-foreground">Intelligent onboarding with automated workflows and progress tracking</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setViewMode(viewMode === 'overview' ? 'details' : 'overview')}>
            {viewMode === 'overview' ? <Eye className="h-4 w-4 mr-2" /> : <Edit className="h-4 w-4 mr-2" />}
            {viewMode === 'overview' ? 'Detailed View' : 'Overview'}
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Workflow
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* New Hire Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              New Hire Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="font-medium">{currentWorkflow.newHire.name}</div>
                <div className="text-sm text-muted-foreground">{currentWorkflow.newHire.position}</div>
                <div className="text-xs text-muted-foreground">{currentWorkflow.newHire.department}</div>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Start Date:</span>
                <span className="text-sm font-medium">
                  {new Date(currentWorkflow.newHire.startDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Manager:</span>
                <span className="text-sm font-medium">{currentWorkflow.newHire.manager}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Status:</span>
                <Badge className={getWorkflowStatusColor(currentWorkflow.status)}>
                  {currentWorkflow.status.replace('_', ' ')}
                </Badge>
              </div>
            </div>

            <Separator />

            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{currentWorkflow.progress}%</div>
              <div className="text-sm text-muted-foreground mb-2">Overall Progress</div>
              <Progress value={currentWorkflow.progress} className="h-2" />
            </div>

            {currentWorkflow.buddy && (
              <>
                <Separator />
                <div>
                  <div className="text-sm font-medium mb-2">Onboarding Buddy</div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-secondary/10 flex items-center justify-center">
                      <Users className="h-4 w-4 text-secondary" />
                    </div>
                    <div>
                      <div className="text-sm font-medium">{currentWorkflow.buddy.name}</div>
                      <div className="text-xs text-muted-foreground">{currentWorkflow.buddy.position}</div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Milestones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Milestones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentWorkflow.milestones.map((milestone, index) => (
              <div key={milestone.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {milestone.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <Clock className="h-4 w-4 text-gray-400" />
                    )}
                    <div className="text-sm font-medium">{milestone.name}</div>
                  </div>
                  <Badge className={milestone.completed ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                    {milestone.completed ? 'Complete' : 'Pending'}
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground ml-6">
                  Due: {new Date(milestone.dueDate).toLocaleDateString()}
                </div>
                {index < currentWorkflow.milestones.length - 1 && <Separator />}
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {currentWorkflow.tasks.filter(t => t.status === 'completed').length}
                </div>
                <div className="text-xs text-muted-foreground">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {currentWorkflow.tasks.filter(t => t.status === 'in_progress').length}
                </div>
                <div className="text-xs text-muted-foreground">In Progress</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600">
                  {currentWorkflow.tasks.filter(t => t.status === 'pending').length}
                </div>
                <div className="text-xs text-muted-foreground">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  {currentWorkflow.tasks.filter(t => t.status === 'blocked').length}
                </div>
                <div className="text-xs text-muted-foreground">Blocked</div>
              </div>
            </div>

            <Separator />

            <div>
              <div className="text-sm font-medium mb-2">Estimated Time</div>
              <div className="text-2xl font-bold">
                {currentWorkflow.tasks.reduce((sum, task) => sum + task.estimatedHours, 0)}h
              </div>
              <div className="text-xs text-muted-foreground">Total estimated hours</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tasks" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle>Onboarding Tasks</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {currentWorkflow.tasks.map((task) => (
                <div key={task.id} className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      {getStatusIcon(task.status)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="font-medium">{task.title}</div>
                          <Badge className={getCategoryColor(task.category)}>
                            {getCategoryIcon(task.category)}
                            <span className="ml-1 capitalize">{task.category}</span>
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mb-2">
                          {task.description}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                          <span>Est: {task.estimatedHours}h</span>
                          {task.assignee && <span>Assignee: {task.assignee}</span>}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(task.status)}>
                        {task.status.replace('_', ' ')}
                      </Badge>
                      <Button variant="ghost" size="sm">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {task.dependencies && task.dependencies.length > 0 && (
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Depends on:</span>
                      {task.dependencies.map((dep, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          Task {dep}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {task.completionNotes && (
                    <div className="bg-green-50 p-2 rounded text-sm">
                      <div className="font-medium text-green-800 mb-1">Completion Notes:</div>
                      <div className="text-green-700">{task.completionNotes}</div>
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Onboarding Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {currentWorkflow.tasks
                  .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                  .map((task, index) => (
                  <div key={task.id} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      {getStatusIcon(task.status)}
                      {index < currentWorkflow.tasks.length - 1 && (
                        <div className="w-px h-8 bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium">{task.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground">{task.description}</div>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getCategoryColor(task.category)}>
                          {task.category}
                        </Badge>
                        <Badge className={getStatusColor(task.status)}>
                          {task.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card>
            <CardHeader>
              <CardTitle>Required Documents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Document Management</h3>
                <p className="text-muted-foreground">
                  Document tracking and management features will be available here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback">
          <Card>
            <CardHeader>
              <CardTitle>Feedback & Check-ins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Feedback System</h3>
                <p className="text-muted-foreground">
                  Regular check-ins and feedback collection will be available here
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdvancedOnboardingWorkflow;