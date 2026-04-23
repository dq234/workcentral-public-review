import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, AlertTriangle, CheckCircle, Star, Send, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useUnifiedRoleAccess } from '@/hooks/useUnifiedRoleAccess';
import { toast } from 'sonner';
import {
  fetchTaskFeedback,
  addTaskFeedback,
  TaskFeedback,
  FeedbackKind,
} from '../api/taskFeedbackApi';

interface TaskFeedbackThreadProps {
  taskId: string;
  taskStatus?: string;
  isAssignee?: boolean;
}

const feedbackKindConfig: Record<FeedbackKind, { label: string; icon: React.ReactNode; color: string }> = {
  staff_update: {
    label: 'Update',
    icon: <MessageSquare className="h-3 w-3" />,
    color: 'bg-blue-100 text-blue-800 border-blue-200',
  },
  blocker: {
    label: 'Blocker',
    icon: <AlertTriangle className="h-3 w-3" />,
    color: 'bg-red-100 text-red-800 border-red-200',
  },
  completion_request: {
    label: 'Completion Request',
    icon: <CheckCircle className="h-3 w-3" />,
    color: 'bg-green-100 text-green-800 border-green-200',
  },
  manager_review: {
    label: 'Manager Review',
    icon: <Star className="h-3 w-3" />,
    color: 'bg-purple-100 text-purple-800 border-purple-200',
  },
};

export const TaskFeedbackThread: React.FC<TaskFeedbackThreadProps> = ({
  taskId,
  taskStatus,
  isAssignee = false,
}) => {
  const queryClient = useQueryClient();
  const { hasRoleOrHigher } = useUnifiedRoleAccess();
  const isManager = hasRoleOrHigher('manager');

  const [message, setMessage] = useState('');
  const [selectedKind, setSelectedKind] = useState<FeedbackKind>('staff_update');
  const [isExpanded, setIsExpanded] = useState(false);

  // Fetch feedback
  const { data: feedback = [], isLoading } = useQuery({
    queryKey: ['task-feedback', taskId],
    queryFn: () => fetchTaskFeedback(taskId),
    enabled: !!taskId,
  });

  // Add feedback mutation
  const addFeedbackMutation = useMutation({
    mutationFn: (payload: { kind: FeedbackKind; message: string }) =>
      addTaskFeedback(taskId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-feedback', taskId] });
      setMessage('');
      setSelectedKind('staff_update');
      toast.success('Feedback submitted');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to submit feedback');
    },
  });

  const handleSubmit = () => {
    if (!message.trim()) return;
    addFeedbackMutation.mutate({ kind: selectedKind, message: message.trim() });
  };

  const getAuthorName = (item: TaskFeedback) => {
    if (item.author?.first_name && item.author?.last_name) {
      return `${item.author.first_name} ${item.author.last_name}`;
    }
    return item.author?.email || 'Unknown';
  };

  const getAuthorInitials = (item: TaskFeedback) => {
    if (item.author?.first_name && item.author?.last_name) {
      return `${item.author.first_name[0]}${item.author.last_name[0]}`;
    }
    return item.author?.email?.substring(0, 2).toUpperCase() || 'U';
  };

  const canSubmitFeedback = isAssignee || isManager;

  return (
    <Card className="mt-4">
      <CardHeader className="py-3 px-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Feedback & Updates
            {feedback.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {feedback.length}
              </Badge>
            )}
          </CardTitle>
          <span className="text-xs text-muted-foreground">
            {isExpanded ? 'Click to collapse' : 'Click to expand'}
          </span>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="pt-0 px-4 pb-4">
          {/* Feedback List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-4">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : feedback.length === 0 ? (
            <p className="text-sm text-muted-foreground py-2">No feedback yet</p>
          ) : (
            <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
              {feedback.map((item) => {
                const config = feedbackKindConfig[item.kind as FeedbackKind] || feedbackKindConfig.staff_update;
                return (
                  <div key={item.id} className="flex gap-3">
                    <Avatar className="h-6 w-6 flex-shrink-0 mt-1">
                      <AvatarImage src={item.author?.avatar_url} />
                      <AvatarFallback className="text-xs">
                        {getAuthorInitials(item)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-medium truncate">
                          {getAuthorName(item)}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn('text-xs px-1.5 py-0', config.color)}
                        >
                          {config.icon}
                          <span className="ml-1">{config.label}</span>
                        </Badge>
                        {item.rating && (
                          <div className="flex items-center gap-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={cn(
                                  'h-3 w-3',
                                  star <= item.rating!
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300'
                                )}
                              />
                            ))}
                          </div>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(item.created_at), 'MMM d, h:mm a')}
                        </span>
                      </div>
                      {item.message && (
                        <p className="text-sm text-muted-foreground mt-1">{item.message}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Add Feedback Form */}
          {canSubmitFeedback && taskStatus !== 'completed' && (
            <>
              <Separator className="my-3" />
              <div className="space-y-3">
                {/* Kind Selection */}
                <div className="flex gap-2 flex-wrap">
                  {(['staff_update', 'blocker', 'completion_request'] as FeedbackKind[]).map(
                    (kind) => {
                      const config = feedbackKindConfig[kind];
                      return (
                        <Button
                          key={kind}
                          variant={selectedKind === kind ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelectedKind(kind)}
                          className="text-xs"
                        >
                          {config.icon}
                          <span className="ml-1">{config.label}</span>
                        </Button>
                      );
                    }
                  )}
                </div>

                {/* Message Input */}
                <div className="flex gap-2">
                  <Textarea
                    placeholder={
                      selectedKind === 'blocker'
                        ? "Describe the blocker you're facing..."
                        : selectedKind === 'completion_request'
                        ? 'Request task completion review...'
                        : 'Add an update...'
                    }
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={2}
                    className="text-sm"
                  />
                  <Button
                    size="sm"
                    onClick={handleSubmit}
                    disabled={!message.trim() || addFeedbackMutation.isPending}
                  >
                    {addFeedbackMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      )}
    </Card>
  );
};

export default TaskFeedbackThread;
