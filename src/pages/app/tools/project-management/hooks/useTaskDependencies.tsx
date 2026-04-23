import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  fetchTaskDependencies, 
  createTaskDependency, 
  deleteTaskDependency, 
  validateTaskDependency,
  getAvailableDependencies 
} from "../api/dependenciesApi";
import { TaskDependency } from "../types";
import { toast } from "sonner";

export const useTaskDependencies = (projectId: string) => {
  const queryClient = useQueryClient();

  // Fetch dependencies query
  const {
    data: dependencies = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['task-dependencies', projectId],
    queryFn: () => fetchTaskDependencies(projectId),
    enabled: !!projectId,
  });

  // Create dependency mutation
  const createDependencyMutation = useMutation({
    mutationFn: async (dependency: Omit<TaskDependency, 'id' | 'created_at' | 'updated_at'>) => {
      // Validate first
      const isValid = await validateTaskDependency(dependency.task_id, dependency.depends_on_task_id);
      if (!isValid) {
        throw new Error('This would create a circular dependency');
      }
      return createTaskDependency(dependency);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-dependencies', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      toast.success('Task dependency created successfully');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create task dependency');
    },
  });

  // Delete dependency mutation
  const deleteDependencyMutation = useMutation({
    mutationFn: deleteTaskDependency,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task-dependencies', projectId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      toast.success('Task dependency removed successfully');
    },
    onError: () => {
      toast.error('Failed to remove task dependency');
    },
  });

  // Get available dependencies
  const getAvailableDependenciesQuery = (taskId: string) => 
    useQuery({
      queryKey: ['available-dependencies', projectId, taskId],
      queryFn: () => getAvailableDependencies(projectId, taskId),
      enabled: !!projectId && !!taskId,
    });

  return {
    dependencies,
    isLoading,
    error,
    createDependency: createDependencyMutation.mutate,
    deleteDependency: deleteDependencyMutation.mutate,
    getAvailableDependenciesQuery,
    isCreating: createDependencyMutation.isPending,
    isDeleting: deleteDependencyMutation.isPending,
  };
};