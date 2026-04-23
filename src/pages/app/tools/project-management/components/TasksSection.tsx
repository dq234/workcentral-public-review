import React, { useState } from 'react';
import { Plus, Users, Calendar, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Task, TaskStatus } from '../types';
import { useTasks } from '../hooks/useTasks';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import CreateTaskDialog from './CreateTaskDialog';
import EditTaskDialog from './EditTaskDialog';
import TaskCard from './TaskCard';
import { toast } from 'sonner';

interface TasksSectionProps {
  project: { id: string; name: string };
}

const TasksSection: React.FC<TasksSectionProps> = ({ project }) => {
  const { hasRoleOrHigher } = useUnifiedRoleAccess();
  const { tasks, isLoading, deleteTask } = useTasks(project.id);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus>('todo');

  const handleCreateTask = (status: TaskStatus) => {
    if (!hasRoleOrHigher('member')) {
      toast.error('You don\'t have permission to create tasks');
      return;
    }
    setSelectedStatus(status);
    setCreateDialogOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setEditDialogOpen(true);
  };

  const handleDeleteTask = (taskId: string) => {
    if (!hasRoleOrHigher('manager')) {
      toast.error('You don\'t have permission to delete tasks');
      return;
    }
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(taskId);
      toast.success('Task deleted successfully');
    }
  };

  const tasksByStatus = {
    todo: tasks.filter(task => task.status === 'todo'),
    in_progress: tasks.filter(task => task.status === 'in_progress'),
    completed: tasks.filter(task => task.status === 'completed'),
  };

  const columns = [
    {
      id: 'todo' as TaskStatus,
      title: 'To Do',
      icon: Calendar,
      color: 'border-gray-200 bg-gray-50/30',
      count: tasksByStatus.todo.length,
    },
    {
      id: 'in_progress' as TaskStatus,
      title: 'In Progress',
      icon: TrendingUp,
      color: 'border-blue-200 bg-blue-50/30',
      count: tasksByStatus.in_progress.length,
    },
    {
      id: 'completed' as TaskStatus,
      title: 'Completed',
      icon: Users,
      color: 'border-green-200 bg-green-50/30',
      count: tasksByStatus.completed.length,
    },
  ];

  const totalTasks = tasks.length;
  const completedTasks = tasksByStatus.completed.length;
  const inProgressTasks = tasksByStatus.in_progress.length;
  const progressPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-32 bg-muted animate-pulse rounded" />
            <div className="h-4 w-48 bg-muted animate-pulse rounded" />
          </div>
          <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="h-64">
              <CardContent className="p-4">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="space-y-3">
                    <div className="h-16 bg-muted rounded" />
                    <div className="h-16 bg-muted rounded" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tasks</h2>
          <p className="text-muted-foreground">
            Manage and track project tasks for {project.name}
          </p>
        </div>
        {hasRoleOrHigher('member') && (
          <Button onClick={() => handleCreateTask('todo')}>
            <Plus className="h-4 w-4 mr-2" />
            Create Task
          </Button>
        )}
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="h-4 w-4 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Total Tasks</p>
                <p className="text-2xl font-bold">{totalTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingUp className="h-4 w-4 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">In Progress</p>
                <p className="text-2xl font-bold">{inProgressTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <Users className="h-4 w-4 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold">{completedTasks}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="h-4 w-4 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-muted-foreground">Progress</p>
                <p className="text-2xl font-bold">{progressPercentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {columns.map((column) => {
          const columnTasks = tasksByStatus[column.id];
          
          return (
            <Card key={column.id} className={cn("border-t-4", column.color)}>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center justify-between text-sm font-medium">
                  <div className="flex items-center gap-2">
                    <column.icon className="h-4 w-4" />
                    <span>{column.title}</span>
                  </div>
                  <Badge variant="secondary" className="ml-2">
                    {column.count}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3 min-h-[200px]">
                  {columnTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      projectId={project.id}
                      onEdit={() => handleEditTask(task)}
                      onDelete={() => handleDeleteTask(task.id)}
                    />
                  ))}
                  
                  {columnTasks.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                        {column.icon && <column.icon className="w-6 h-6 text-muted-foreground" />}
                      </div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        No {column.title.toLowerCase()} tasks
                      </p>
                      <p className="text-xs text-muted-foreground/60 mb-3">
                        Tasks will appear here
                      </p>
                      {hasRoleOrHigher('member') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCreateTask(column.id)}
                          className="text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add task
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Create Task Dialog */}
      <CreateTaskDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        projectId={project.id}
        defaultStatus={selectedStatus}
      />

      {/* Edit Task Dialog */}
      <EditTaskDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        task={selectedTask}
        projectId={project.id}
      />
    </div>
  );
};

export default TasksSection;