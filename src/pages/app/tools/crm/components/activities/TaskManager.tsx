import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { 
  CheckSquare, 
  Clock, 
  Search, 
  Plus,
  Star,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  Target,
  Flag,
  Square,
  Inbox
} from 'lucide-react';
import { useCRMActivities, CRMActivity } from '@/hooks/crm/useCRMActivities';
import { format } from 'date-fns';

const TaskManager: React.FC = () => {
  const { activities, isLoading, createActivity, completeActivity, isCreating } = useCRMActivities();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('active');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [isNewTaskOpen, setIsNewTaskOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', due_date: '', client_id: '' });

  // Filter to task-like activity types
  const taskActivities = useMemo(() => {
    return activities.filter(a => 
      ['task', 'follow_up', 'admin', 'research', 'support'].includes(a.activity_type) || 
      !['call', 'meeting', 'email', 'note'].includes(a.activity_type)
    );
  }, [activities]);

  const filteredTasks = useMemo(() => {
    let filtered = taskActivities;

    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter === 'active') {
      filtered = filtered.filter(t => !t.completed_at);
    } else if (statusFilter === 'completed') {
      filtered = filtered.filter(t => !!t.completed_at);
    }

    if (priorityFilter !== 'all') {
      filtered = filtered.filter(t => t.priority === priorityFilter);
    }

    return filtered.sort((a, b) => {
      const priorityOrder: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
      const pa = priorityOrder[a.priority || 'medium'] ?? 2;
      const pb = priorityOrder[b.priority || 'medium'] ?? 2;
      if (pa !== pb) return pa - pb;
      return new Date(a.due_date || 0).getTime() - new Date(b.due_date || 0).getTime();
    });
  }, [taskActivities, searchQuery, statusFilter, priorityFilter]);

  const totalTasks = taskActivities.length;
  const completedTasks = taskActivities.filter(t => t.completed_at).length;
  const activeTasks = taskActivities.filter(t => !t.completed_at).length;
  const overdueTasks = taskActivities.filter(t => 
    !t.completed_at && t.due_date && new Date(t.due_date) < new Date()
  ).length;
  const completionRate = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const getPriorityColor = (priority: string | null) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const handleCreateTask = async () => {
    if (!newTask.title || !newTask.client_id) return;
    await createActivity({
      title: newTask.title,
      description: newTask.description || null,
      activity_type: 'task',
      priority: newTask.priority,
      due_date: newTask.due_date || null,
      client_id: newTask.client_id,
      assigned_to: null,
      completed_at: null,
      created_by: null,
    });
    setNewTask({ title: '', description: '', priority: 'medium', due_date: '', client_id: '' });
    setIsNewTaskOpen(false);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col lg:flex-row gap-4 justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search tasks..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-10" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setIsNewTaskOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Task
        </Button>
      </div>

      {/* Task Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Total Tasks</p><p className="text-2xl font-bold">{totalTasks}</p></div><CheckSquare className="h-8 w-8 text-primary" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Active</p><p className="text-2xl font-bold">{activeTasks}</p></div><Clock className="h-8 w-8 text-blue-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completed</p><p className="text-2xl font-bold">{completedTasks}</p></div><Star className="h-8 w-8 text-green-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Overdue</p><p className="text-2xl font-bold">{overdueTasks}</p></div><AlertTriangle className="h-8 w-8 text-red-600" /></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="flex items-center justify-between"><div><p className="text-sm font-medium text-muted-foreground">Completion Rate</p><p className="text-2xl font-bold">{Math.round(completionRate)}%</p></div><TrendingUp className="h-8 w-8 text-primary" /></div></CardContent></Card>
      </div>

      {/* Task List */}
      <Card>
        <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
        <CardContent>
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <Inbox className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No tasks found</h3>
              <p className="text-muted-foreground mb-4">Create your first task to start tracking work</p>
              <Button onClick={() => setIsNewTaskOpen(true)}><Plus className="h-4 w-4 mr-2" />New Task</Button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTasks.map(task => (
                <div key={task.id} className={`flex items-start gap-3 p-4 border rounded-lg hover:bg-accent/50 transition-colors ${task.completed_at ? 'opacity-60' : ''}`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className={`font-medium ${task.completed_at ? 'line-through' : ''}`}>{task.title}</span>
                      <Badge variant="outline" className="text-xs capitalize">{task.activity_type}</Badge>
                      {task.priority && <Badge className={`text-xs ${getPriorityColor(task.priority)}`}>{task.priority}</Badge>}
                    </div>
                    {task.description && <p className="text-sm text-muted-foreground mt-1">{task.description}</p>}
                    <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                      {task.due_date && (
                        <span className={!task.completed_at && new Date(task.due_date) < new Date() ? 'text-red-600 font-medium' : ''}>
                          Due: {format(new Date(task.due_date), 'MMM d, yyyy')}
                        </span>
                      )}
                      {task.completed_at && <span className="text-green-600">Completed: {format(new Date(task.completed_at), 'MMM d')}</span>}
                    </div>
                  </div>
                  {!task.completed_at && (
                    <Button size="sm" variant="outline" onClick={() => completeActivity(task.id)}>
                      <CheckSquare className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* New Task Dialog */}
      <Dialog open={isNewTaskOpen} onOpenChange={setIsNewTaskOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create New Task</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <Input placeholder="Task title" value={newTask.title} onChange={e => setNewTask(p => ({ ...p, title: e.target.value }))} />
            <Textarea placeholder="Description" value={newTask.description} onChange={e => setNewTask(p => ({ ...p, description: e.target.value }))} />
            <Input placeholder="Client ID" value={newTask.client_id} onChange={e => setNewTask(p => ({ ...p, client_id: e.target.value }))} />
            <div className="grid grid-cols-2 gap-4">
              <Select value={newTask.priority} onValueChange={v => setNewTask(p => ({ ...p, priority: v }))}>
                <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
              <Input type="date" value={newTask.due_date} onChange={e => setNewTask(p => ({ ...p, due_date: e.target.value }))} />
            </div>
            <Button onClick={handleCreateTask} disabled={isCreating || !newTask.title} className="w-full">
              {isCreating ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default TaskManager;
