import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createSubtask, deleteSubtask, fetchSubtasks, updateSubtask, getTaskProgress } from "../api/subtasksApi";
import { Task, TaskStatus } from "../types";

export const useSubtasks = (parentTaskId: string) => {
  const queryClient = useQueryClient();

  // Fetch subtasks query
  const {
    data: subtasks = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['subtasks', parentTaskId],
    queryFn: () => fetchSubtasks(parentTaskId),
    enabled: !!parentTaskId,
  });

  // Create subtask mutation
  const createSubtaskMutation = useMutation({
    mutationFn: (subtask: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => 
      createSubtask({ ...subtask, parent_task_id: parentTaskId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', parentTaskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // Update subtask mutation
  const updateSubtaskMutation = useMutation({
    mutationFn: ({ subtaskId, subtask }: { subtaskId: string; subtask: Partial<Omit<Task, 'id'>> }) => 
      updateSubtask(subtaskId, subtask),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', parentTaskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // Delete subtask mutation
  const deleteSubtaskMutation = useMutation({
    mutationFn: deleteSubtask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subtasks', parentTaskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });

  // Get task progress query
  const {
    data: taskProgress = 0,
  } = useQuery({
    queryKey: ['task-progress', parentTaskId],
    queryFn: () => getTaskProgress(parentTaskId),
    enabled: !!parentTaskId,
    refetchInterval: 5000, // Refresh every 5 seconds to show updated progress
  });

  return {
    subtasks,
    isLoading,
    error,
    taskProgress,
    createSubtask: createSubtaskMutation.mutate,
    updateSubtask: updateSubtaskMutation.mutate,
    deleteSubtask: deleteSubtaskMutation.mutate,
    isCreating: createSubtaskMutation.isPending,
    isUpdating: updateSubtaskMutation.isPending,
    isDeleting: deleteSubtaskMutation.isPending,
  };
};