import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCollaboration } from '../hooks/useCollaboration';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { ChatView } from './chat/ChatView';
import { DriveView } from './drive/DriveView';
import { DocsView } from './docs/DocsView';
import { CollabSearchDrawer } from './search/CollabSearchDrawer';
import { Link } from 'react-router-dom';
import { 
  Users, 
  TrendingUp, 
  CheckSquare, 
  Clock,
  Plus,
  Search,
  Filter,
  FolderOpen,
  MessageSquare,
  Target,
  Calendar,
  Settings,
  ArrowLeft,
  Eye,
  Edit,
  Play,
  Pause,
  Activity,
  Zap,
  Globe,
  FileText,
  Video,
  BarChart3,
  Shield
} from 'lucide-react';

const ProductivityCollaborationHQ: React.FC = () => {
  const [activeView, setActiveView] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showSearchDrawer, setShowSearchDrawer] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
    priority: 'medium',
    budget: 0,
    start_date: '',
    end_date: ''
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as const,
    assigned_to: '',
    due_date: ''
  });

  // Get active workspace from canonical tenant isolation hook
  const { activeWorkspaceId } = useTenantIsolation();

  const { 
    projects, 
    tasks, 
    sessions, 
    loading, 
    createProject, 
    createTask, 
    updateTaskStatus,
    getProductivityMetrics 
  } = useCollaboration();

  const metrics = getProductivityMetrics();

  // Check if workspace is available for collaboration features
  const hasWorkspace = !!activeWorkspaceId;

  const handleCreateProject = async () => {
    await createProject(newProject);
    setShowCreateProject(false);
    setNewProject({
      name: '',
      description: '',
      priority: 'medium',
      budget: 0,
      start_date: '',
      end_date: ''
    });
  };

  const handleCreateTask = async () => {
    await createTask(newTask);
    setShowCreateTask(false);
    setNewTask({
      title: '',
      description: '',
      priority: 'medium' as const,
      assigned_to: '',
      due_date: ''
    });
  };

  const kpiData = [
    {
      title: 'Active Projects',
      value: metrics.activeProjects.toString(),
      change: '+2 this month',
      trend: 'up',
      icon: <FolderOpen className="h-5 w-5 text-primary" />
    },
    {
      title: 'Task Completion',
      value: `${metrics.completionRate}%`,
      change: '+8% this week',
      trend: 'up',
      icon: <CheckSquare className="h-5 w-5 text-success" />
    },
    {
      title: 'Team Productivity',
      value: `${metrics.productivity}%`,
      change: '+12% improvement',
      trend: 'up',
      icon: <Zap className="h-5 w-5 text-warning" />
    },
    {
      title: 'Active Sessions',
      value: metrics.activeSessions.toString(),
      change: `${metrics.activeSessions} ongoing`,
      trend: 'up',
      icon: <Video className="h-5 w-5 text-primary" />
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planned': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'in_progress': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'completed': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'on_hold': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'cancelled': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'pending': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'urgent': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-background">
        <div className="w-80 border-r border-border bg-card">
          <div className="h-16 border-b border-border flex items-center px-6">
            <ArrowLeft className="h-5 w-5 mr-3 text-muted-foreground" />
            <div>
              <h1 className="text-lg font-semibold">Productivity & Collaboration HQ</h1>
              <p className="text-sm text-muted-foreground">Unified workspace platform</p>
            </div>
          </div>
          <div className="p-4">
            <div className="animate-pulse space-y-2">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="h-8 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading collaboration data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-80 border-r border-border bg-card">
        <div className="h-16 border-b border-border flex items-center px-6">
          <Button variant="ghost" size="sm" className="mr-3">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold">Productivity & Collaboration HQ</h1>
            <p className="text-sm text-muted-foreground">Unified workspace platform</p>
          </div>
        </div>
        
        <div className="p-4 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              CORE PRODUCTIVITY
            </h3>
            <div className="space-y-1">
              {[
                { icon: BarChart3, label: 'Productivity Dashboard', view: 'overview' },
                { icon: FolderOpen, label: 'Project Management', view: 'projects' },
                { icon: CheckSquare, label: 'Task Tracker', view: 'tasks' },
                { icon: Target, label: 'Goal Tracking', view: 'goals' }
              ].map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.view ? "default" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => setActiveView(item.view)}
                >
                  <item.icon className="h-4 w-4 mr-3" />
                  <span className="text-sm">{item.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              TEAM COLLABORATION
            </h3>
            <div className="space-y-1">
              {[
                { icon: Video, label: 'Live Sessions', view: 'sessions' },
                { icon: MessageSquare, label: 'Team Chat', view: 'chat' },
                { icon: Users, label: 'Team Directory', view: 'team' },
                { icon: FileText, label: 'Shared Documents', view: 'documents' }
              ].map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.view ? "default" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => setActiveView(item.view)}
                >
                  <item.icon className="h-4 w-4 mr-3" />
                  <span className="text-sm">{item.label}</span>
                </Button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              ANALYTICS & INSIGHTS
            </h3>
            <div className="space-y-1">
              {[
                { icon: TrendingUp, label: 'Performance Analytics', view: 'analytics' },
                { icon: Activity, label: 'Productivity Reports', view: 'reports' },
                { icon: Clock, label: 'Time Tracking', view: 'time' },
                { icon: Settings, label: 'Workspace Settings', view: 'settings' }
              ].map((item) => (
                <Button
                  key={item.label}
                  variant={activeView === item.view ? "default" : "ghost"}
                  className="w-full justify-start h-auto p-3"
                  onClick={() => setActiveView(item.view)}
                >
                  <item.icon className="h-4 w-4 mr-3" />
                  <span className="text-sm">{item.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="outline" 
              className="w-64 justify-start text-muted-foreground"
              onClick={() => setShowSearchDrawer(true)}
            >
              <Search className="h-4 w-4 mr-2" />
              Search everything...
            </Button>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/internal/collaboration/admin">
              <Button variant="ghost" size="sm">
                <Shield className="h-4 w-4 mr-2" />
                Admin
              </Button>
            </Link>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
            <Dialog open={showCreateProject} onOpenChange={setShowCreateProject}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  New Project
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Project</DialogTitle>
                  <DialogDescription>Start a new project with your team</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Project Name</Label>
                    <Input
                      id="name"
                      value={newProject.name}
                      onChange={(e) => setNewProject(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter project name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newProject.description}
                      onChange={(e) => setNewProject(prev => ({ ...prev, description: e.target.value }))}
                      placeholder="Project description"
                    />
                  </div>
                  <div>
                    <Label htmlFor="budget">Budget (₦)</Label>
                    <Input
                      id="budget"
                      type="number"
                      value={newProject.budget}
                      onChange={(e) => setNewProject(prev => ({ ...prev, budget: Number(e.target.value) }))}
                      placeholder="0"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowCreateProject(false)}>Cancel</Button>
                    <Button onClick={handleCreateProject} disabled={!newProject.name}>Create Project</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-6 bg-muted/30">
          {activeView === 'overview' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-3xl font-bold">Productivity & Collaboration Overview</h1>
                <p className="text-muted-foreground">Comprehensive workspace management and AI-powered insights</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {kpiData.map((kpi, index) => (
                  <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                      {kpi.icon}
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{kpi.value}</div>
                      <p className={`text-xs mt-1 flex items-center ${kpi.trend === 'up' ? 'text-success' : 'text-destructive'}`}>
                        <TrendingUp className="h-3 w-3 mr-1" />
                        {kpi.change}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Recent Projects */}
              <Card>
                <CardHeader>
                  <CardTitle>Active Projects</CardTitle>
                  <CardDescription>Current projects and their progress</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {projects.filter(p => p.status === 'in_progress').slice(0, 3).map((project) => (
                      <div key={project.id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold text-lg">{project.name}</h3>
                            <p className="text-muted-foreground">{project.description}</p>
                          </div>
                          <div className="flex gap-2">
                            <Badge className={getStatusColor(project.status)}>
                              {project.status}
                            </Badge>
                            <Badge className={getPriorityColor(project.priority || 'medium')}>
                              {project.priority}
                            </Badge>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Budget:</span>
                            <p className="font-medium">₦{(project.budget || 0).toLocaleString()}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Spent:</span>
                            <p className="font-medium">₦{(project.spent_amount || 0).toLocaleString()}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Team Size:</span>
                            <p className="font-medium">{project.team_size || 'N/A'}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Manager:</span>
                            <p className="font-medium">{project.project_manager || 'Unassigned'}</p>
                          </div>
                        </div>
                        {project.budget && project.spent_amount && (
                          <div className="mt-3">
                            <div className="flex justify-between text-sm mb-1">
                              <span>Budget Usage</span>
                              <span>{Math.round((project.spent_amount / project.budget) * 100)}%</span>
                            </div>
                            <Progress value={(project.spent_amount / project.budget) * 100} className="h-2" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Task Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Task Summary</CardTitle>
                    <CardDescription>Current task distribution and progress</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span>Total Tasks</span>
                        <span className="font-semibold">{metrics.totalTasks}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Completed</span>
                        <span className="font-semibold text-success">{metrics.completedTasks}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>In Progress</span>
                        <span className="font-semibold text-primary">{metrics.inProgressTasks}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>Overdue</span>
                        <span className="font-semibold text-destructive">{metrics.overdueTasks}</span>
                      </div>
                      <div className="mt-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Completion Rate</span>
                          <span>{metrics.completionRate}%</span>
                        </div>
                        <Progress value={metrics.completionRate} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Active Collaboration</CardTitle>
                    <CardDescription>Live sessions and team activities</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {sessions.filter(s => s.is_active).slice(0, 3).map((session) => (
                        <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <h4 className="font-medium">{session.session_name}</h4>
                            <p className="text-sm text-muted-foreground capitalize">{session.session_type}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary">
                              {Array.isArray(session.participants) ? session.participants.length : 0} participants
                            </Badge>
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                          </div>
                        </div>
                      ))}
                      {sessions.filter(s => s.is_active).length === 0 && (
                        <p className="text-muted-foreground text-center py-4">No active sessions</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeView === 'projects' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Project Management</h2>
                <Button onClick={() => setShowCreateProject(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Project
                </Button>
              </div>
              
              <div className="grid gap-4">
                {projects.map((project) => (
                  <Card key={project.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{project.name}</h3>
                            <Badge className={getStatusColor(project.status)}>
                              {project.status}
                            </Badge>
                            <Badge className={getPriorityColor(project.priority || 'medium')}>
                              {project.priority}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">{project.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-muted-foreground">Budget:</span>
                          <p className="font-medium">₦{(project.budget || 0).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Spent:</span>
                          <p className="font-medium">₦{(project.spent_amount || 0).toLocaleString()}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Start Date:</span>
                          <p className="font-medium">{project.start_date || 'TBD'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">End Date:</span>
                          <p className="font-medium">{project.end_date || 'TBD'}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Team:</span>
                          <p className="font-medium">{project.team_size || 'N/A'} members</p>
                        </div>
                      </div>

                      {project.budget && project.spent_amount && (
                        <div className="mt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span>Budget Usage</span>
                            <span>{Math.round((project.spent_amount / project.budget) * 100)}%</span>
                          </div>
                          <Progress value={(project.spent_amount / project.budget) * 100} className="h-2" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeView === 'tasks' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Task Management</h2>
                <Dialog open={showCreateTask} onOpenChange={setShowCreateTask}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      New Task
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Task</DialogTitle>
                      <DialogDescription>Add a new task to track progress</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="title">Task Title</Label>
                        <Input
                          id="title"
                          value={newTask.title}
                          onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter task title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="task-description">Description</Label>
                        <Textarea
                          id="task-description"
                          value={newTask.description}
                          onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Task description"
                        />
                      </div>
                      <div>
                        <Label htmlFor="due_date">Due Date</Label>
                        <Input
                          id="due_date"
                          type="date"
                          value={newTask.due_date}
                          onChange={(e) => setNewTask(prev => ({ ...prev, due_date: e.target.value }))}
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowCreateTask(false)}>Cancel</Button>
                        <Button onClick={handleCreateTask} disabled={!newTask.title}>Create Task</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              
              <div className="grid gap-4">
                {tasks.map((task) => (
                  <Card key={task.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold">{task.title}</h3>
                            <Badge className={getStatusColor(task.status)}>
                              {task.status.replace('_', ' ')}
                            </Badge>
                            <Badge className={getPriorityColor(task.priority)}>
                              {task.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{task.description}</p>
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            {task.due_date && (
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                Due: {new Date(task.due_date).toLocaleDateString()}
                              </span>
                            )}
                            {task.assigned_to && (
                              <span>Assigned: {task.assigned_to}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {task.status !== 'completed' && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => updateTaskStatus(task.id, 'completed')}
                            >
                              <CheckSquare className="h-4 w-4" />
                            </Button>
                          )}
                          <Button variant="outline" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeView === 'sessions' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Collaboration Sessions</h2>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Start Session
                </Button>
              </div>
              
              <div className="grid gap-4">
                {sessions.map((session) => (
                  <Card key={session.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold">{session.session_name}</h3>
                            <Badge variant={session.is_active ? "default" : "secondary"}>
                              {session.is_active ? 'Active' : 'Ended'}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                              {session.session_type}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {Array.isArray(session.participants) ? session.participants.length : 0} participants
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Started: {new Date(session.started_at).toLocaleString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {session.is_active ? (
                            <Button variant="outline" size="sm">
                              <Pause className="h-4 w-4 mr-1" />
                              End
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm">
                              <Play className="h-4 w-4 mr-1" />
                              Restart
                            </Button>
                          )}
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeView === 'chat' && (
            <div className="h-[calc(100vh-10rem)]">
              {hasWorkspace ? (
                <ChatView workspaceId={activeWorkspaceId} />
              ) : (
                <Alert>
                  <AlertDescription>
                    Select a workspace to access Team Chat.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {activeView === 'documents' && (
            <div className="space-y-4">
              {hasWorkspace ? (
                <Tabs defaultValue="drive">
                  <TabsList>
                    <TabsTrigger value="drive">
                      <FolderOpen className="h-4 w-4 mr-2" />
                      Drive
                    </TabsTrigger>
                    <TabsTrigger value="docs">
                      <FileText className="h-4 w-4 mr-2" />
                      Docs
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="drive" className="mt-4">
                    <DriveView workspaceId={activeWorkspaceId} />
                  </TabsContent>
                  <TabsContent value="docs" className="mt-4">
                    <DocsView workspaceId={activeWorkspaceId} />
                  </TabsContent>
                </Tabs>
              ) : (
                <Alert>
                  <AlertDescription>
                    Select a workspace to access Shared Documents.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Search Drawer */}
      <CollabSearchDrawer
        open={showSearchDrawer}
        onOpenChange={setShowSearchDrawer}
        workspaceId={activeWorkspaceId}
        onResultClick={(result) => {
          // Navigate based on result type
          if (result.type === 'message') setActiveView('chat');
          else if (result.type === 'doc') setActiveView('documents');
          else if (result.type === 'file') setActiveView('documents');
          else if (result.type === 'person') setActiveView('team');
        }}
      />
    </div>
  );
};

export default ProductivityCollaborationHQ;