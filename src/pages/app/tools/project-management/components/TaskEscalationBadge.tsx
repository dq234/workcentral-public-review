import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, AlertOctagon, Ban } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { fetchTaskEscalations, TaskEscalation } from '../api/taskFeedbackApi';

interface TaskEscalationBadgeProps {
  taskId: string;
  className?: string;
}

const escalationConfig: Record<string, { label: string; icon: React.ReactNode; color: string }> = {
  warning: {
    label: 'Warning',
    icon: <AlertTriangle className="h-3 w-3" />,
    color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  },
  final_warning: {
    label: 'Final Warning',
    icon: <AlertOctagon className="h-3 w-3" />,
    color: 'bg-orange-100 text-orange-800 border-orange-300',
  },
  sanction: {
    label: 'Sanction',
    icon: <Ban className="h-3 w-3" />,
    color: 'bg-red-100 text-red-800 border-red-300',
  },
};

export const TaskEscalationBadge: React.FC<TaskEscalationBadgeProps> = ({
  taskId,
  className,
}) => {
  const { data: escalations = [] } = useQuery({
    queryKey: ['task-escalations', taskId],
    queryFn: () => fetchTaskEscalations(taskId),
    enabled: !!taskId,
  });

  // Get the highest unresolved escalation level
  const unresolvedEscalations = escalations.filter((e) => !e.resolved_at);
  if (unresolvedEscalations.length === 0) return null;

  // Sort by severity (sanction > final_warning > warning)
  const severityOrder = ['sanction', 'final_warning', 'warning'];
  const sortedEscalations = [...unresolvedEscalations].sort(
    (a, b) => severityOrder.indexOf(a.level) - severityOrder.indexOf(b.level)
  );

  const highestEscalation = sortedEscalations[0];
  const config = escalationConfig[highestEscalation.level];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="outline"
            className={cn('text-xs px-1.5 py-0 cursor-help', config.color, className)}
          >
            {config.icon}
            <span className="ml-1">{config.label}</span>
            {unresolvedEscalations.length > 1 && (
              <span className="ml-1">+{unresolvedEscalations.length - 1}</span>
            )}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-medium">Active Escalations ({unresolvedEscalations.length})</p>
            {unresolvedEscalations.slice(0, 3).map((esc) => (
              <p key={esc.id} className="text-xs text-muted-foreground">
                <span className="font-medium">{escalationConfig[esc.level]?.label}:</span>{' '}
                {esc.reason.substring(0, 100)}
                {esc.reason.length > 100 && '...'}
              </p>
            ))}
            {unresolvedEscalations.length > 3 && (
              <p className="text-xs text-muted-foreground italic">
                And {unresolvedEscalations.length - 3} more...
              </p>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default TaskEscalationBadge;
