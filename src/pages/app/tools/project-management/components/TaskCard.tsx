import React from 'react';
import { Calendar, Clock, User, Flag, MoreHorizontal, Link2, AlertTriangle, List, Timer, Star } from 'lucide-react';
import { format } from 'date-fns';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { Task } from '../types';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { TaskDependencyManager } from './TaskDependencyManager';
import SubtaskManager from './SubtaskManager';
import TimeTracker from './TimeTracker';
import { TaskComments } from './TaskComments';
import { TaskFeedbackThread } from './TaskFeedbackThread';
import { ManagerReviewPanel } from './ManagerReviewPanel';
import { TaskEscalationBadge } from './TaskEscalationBadge';
import { supabase } from '@/integrations/supabase/client';

interface TaskCardProps {
  task: Task;
  projectId: string;
  onEdit: () => void;
  onDelete: () => void;
  showSubtasks?: boolean;
}

interface WorkspaceMember {
  id: string;
  user_id: string;
  role: string;
  profile: {
    id: string;
    first_name?: string;
    last_name?: string;
    email?: string;
    avatar_url?: string;
  } | null;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, projectId, onEdit, onDelete, showSubtasks = true }) => {
  const { workspaceMembers } = useWorkspace();
  const { hasRoleOrHigher } = useUnifiedRoleAccess();
  
  const members = (workspaceMembers || []) as WorkspaceMember[];
  const assignedUser = task.assigned_to 
    ? members.find(member => member.user_id === task.assigned_to)
    : null;

  const canModify = hasRoleOrHigher('member');
  const isManager = hasRoleOrHigher('manager');
  
  // Check if current user is the assignee
  const [currentUserId, setCurrentUserId] = React.useState<string | null>(null);
  React.useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setCurrentUserId(data.user?.id || null);
    });
  }, []);
  const isAssignee = currentUserId === task.assigned_to;

  const getDisplayName = (member: WorkspaceMember) => {
    if (!member.profile) return 'Unknown User';
    const { first_name, last_name, email } = member.profile;
    if (first_name && last_name) return `${first_name} ${last_name}`;
    if (first_name) return first_name;
    if (email) return email;
    return 'Unknown User';
  };

  const getInitials = (member: WorkspaceMember) => {
    if (!member.profile) return 'U';
    const { first_name, last_name, email } = member.profile;
    if (first_name && last_name) return `${first_name[0]}${last_name[0]}`;
    if (first_name) return first_name.substring(0, 2);
    if (email) return email.substring(0, 2).toUpperCase();
    return 'U';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-red-500 bg-red-50/50';
      case 'medium':
        return 'border-l-yellow-500 bg-yellow-50/50';
      case 'low':
        return 'border-l-green-500 bg-green-50/50';
      default:
        return 'border-l-gray-300';
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100 border-red-200';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low':
        return 'text-green-600 bg-green-100 border-green-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

  return (
    <Card className={cn(
      "group border-l-4 transition-all duration-200 hover:shadow-md",
      getPriorityColor(task.priority),
      isOverdue && "border-red-500 bg-red-50/30"
    )}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 pr-2">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-medium text-sm leading-tight line-clamp-2">
                {task.title}
              </h4>
              <TaskEscalationBadge taskId={task.id} />
            </div>
            {!task.parent_task_id && task.progress_percentage !== undefined && (
              <div className="flex items-center gap-2 mt-2">
                <Progress value={task.progress_percentage} className="w-24 h-2" />
                <span className="text-xs text-muted-foreground">{task.progress_percentage}%</span>
              </div>
            )}
            {/* Performance Rating Display */}
            {(task as any).performance_rating && (
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      'h-3 w-3',
                      star <= (task as any).performance_rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    )}
                  />
                ))}
              </div>
            )}
          </div>
          {canModify && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={onEdit}>
                  Edit Task
                </DropdownMenuItem>
                {hasRoleOrHigher('manager') && (
                  <DropdownMenuItem onClick={onDelete} className="text-red-600">
                    Delete Task
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {task.description && (
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-3">
          <Badge 
            variant="outline" 
            className={cn("text-xs px-2 py-1", getPriorityBadgeColor(task.priority))}
          >
            <Flag className="w-3 h-3 mr-1" />
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
          </Badge>

          {assignedUser && (
            <div className="flex items-center gap-2">
              <Avatar className="h-6 w-6">
                <AvatarImage 
                  src={assignedUser.profile?.avatar_url} 
                  alt={getDisplayName(assignedUser)} 
                />
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {getInitials(assignedUser)}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground truncate max-w-[80px]">
                {getDisplayName(assignedUser)}
              </span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            {task.due_date && (
              <div className={cn(
                "flex items-center gap-1",
                isOverdue && "text-red-600 font-medium"
              )}>
                <Calendar className="w-3 h-3" />
                <span>{format(new Date(task.due_date), 'MMM d')}</span>
              </div>
            )}
            {task.estimated_hours && (
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{task.estimated_hours}h</span>
              </div>
            )}
            {task.actual_hours && (
              <div className="flex items-center gap-1">
                <Timer className="w-3 h-3" />
                <span className={task.actual_hours > (task.estimated_hours || 0) ? 'text-red-600' : 'text-green-600'}>
                  {task.actual_hours}h logged
                </span>
              </div>
            )}
          </div>

          {!assignedUser && (
            <div className="flex items-center gap-1 text-muted-foreground/60">
              <User className="w-3 h-3" />
              <span>Unassigned</span>
            </div>
          )}
        </div>

        {isOverdue && (
          <div className="mt-2 pt-2 border-t border-red-200">
            <span className="text-xs text-red-600 font-medium">
              Overdue
            </span>
          </div>
        )}

        {/* Task Dependencies */}
        <div className="mt-3 pt-3 border-t border-muted/20">
          <TaskDependencyManager 
            task={task} 
            projectId={projectId}
          />
        </div>

        {/* Subtasks - Only show for parent tasks */}
        {showSubtasks && !task.parent_task_id && (
          <>
            <SubtaskManager parentTask={task} projectId={projectId} />
            <TimeTracker task={task} />
          </>
        )}

        {/* Task Comments */}
        <div className="mt-3 pt-3 border-t border-muted/20">
          <TaskComments taskId={task.id} workspaceId={task.workspace_id || ''} />
        </div>

        {/* Task Feedback Thread - Staff updates, blockers, completion requests */}
        <TaskFeedbackThread 
          taskId={task.id} 
          taskStatus={task.status}
          isAssignee={isAssignee}
        />

        {/* Manager Review Panel - Only for managers */}
        {isManager && task.status !== 'completed' && (
          <ManagerReviewPanel
            taskId={task.id}
            taskTitle={task.title}
            currentRating={(task as any).performance_rating}
            taskStatus={task.status}
          />
        )}
      </CardContent>
    </Card>
  );
};

export default TaskCard;