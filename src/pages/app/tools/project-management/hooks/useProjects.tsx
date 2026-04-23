
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createProject, deleteProject, fetchProjects, updateProject, updateProjectStatus } from "../api/projectsApi";
import { Project, ProjectStatus } from "../types";

export const useProjects = (userId: string) => {
  const queryClient = useQueryClient();

  // Fetch projects query
  const {
    data: projects = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['projects', userId],
    queryFn: () => fetchProjects(userId),
    enabled: !!userId, // Only run query if userId is available
  });

  // Create project mutation
  const createProjectMutation = useMutation({
    mutationFn: (project: Omit<Project, 'id' | 'created_at' | 'updated_at'> & { workspace_id: string }) => 
      createProject(userId, project),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', userId] });
    },
  });

  // Update project mutation
  const updateProjectMutation = useMutation({
    mutationFn: ({ projectId, project }: { projectId: string; project: Partial<Project> }) => 
      updateProject(projectId, project),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', userId] });
    },
  });

  // Update project status mutation
  const updateProjectStatusMutation = useMutation({
    mutationFn: ({ projectId, status }: { projectId: string; status: ProjectStatus }) => 
      updateProjectStatus(projectId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', userId] });
    },
  });

  // Delete project mutation
  const deleteProjectMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects', userId] });
    },
  });

  return {
    projects,
    isLoading,
    error,
    createProject: createProjectMutation.mutate,
    updateProject: updateProjectMutation.mutate,
    updateProjectStatus: updateProjectStatusMutation.mutate,
    deleteProject: deleteProjectMutation.mutate,
  };
};
