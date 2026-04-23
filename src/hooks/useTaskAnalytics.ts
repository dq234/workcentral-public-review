import { useCallback } from 'react';
import { trackEvent } from '@/lib/analytics';
import { useWorkspace } from '@/hooks/useWorkspace';

export type TaskContext = Record<string, any>;

export const useTaskAnalytics = () => {
  const { activeWorkspace } = useWorkspace();

  const taskStart = useCallback((taskName: string, context: TaskContext = {}) => {
    trackEvent('task_start', { task: taskName, ...context }, { workspaceId: activeWorkspace?.id });
  }, [activeWorkspace?.id]);

  const taskComplete = useCallback((taskName: string, context: TaskContext = {}) => {
    trackEvent('task_complete', { task: taskName, ...context }, { workspaceId: activeWorkspace?.id });
  }, [activeWorkspace?.id]);

  return { taskStart, taskComplete };
};
