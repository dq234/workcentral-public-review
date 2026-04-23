
import { supabase } from "@/integrations/supabase/client";
import { Project, ProjectStatus } from "../types";
import { mapProjectStatusToDb, mapProjectStatusFromDb } from "../utils/mappingUtils";

/**
 * Fetches all projects
 */
export const fetchProjects = async (userId: string): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('manager_id', userId);
  
  if (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
  
  return (data || []).map(project => ({
    ...project,
    status: mapProjectStatusFromDb(project.status)
  })) as Project[];
};

/**
 * Creates a new project
 */
export const createProject = async (
  userId: string, 
  project: Omit<Project, 'id' | 'created_at' | 'updated_at'> & { workspace_id: string }
): Promise<Project> => {
  // Convert the object to match database expectations
  const dbProject = {
    name: project.name,
    description: project.description,
    status: mapProjectStatusToDb(project.status) as "planned" | "in_progress" | "completed" | "on_hold" | "cancelled",
    start_date: project.start_date,
    end_date: project.end_date,
    budget: project.budget,
    manager_id: userId,
    workspace_id: project.workspace_id
  };
  
  const { data, error } = await supabase
    .from('projects')
    .insert(dbProject)
    .select()
    .single();
  
  if (error) {
    console.error('Error creating project:', error);
    throw error;
  }
  
  return {
    ...data,
    status: mapProjectStatusFromDb(data.status)
  } as Project;
};

/**
 * Updates a project
 */
export const updateProject = async (projectId: string, project: Partial<Project>): Promise<Project> => {
  // Map status to database representation if provided
  const dbProject: any = { ...project };
  if (project.status) {
    dbProject.status = mapProjectStatusToDb(project.status);
  }
  
  const { data, error } = await supabase
    .from('projects')
    .update(dbProject)
    .eq('id', projectId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating project:', error);
    throw error;
  }
  
  return {
    ...data,
    status: mapProjectStatusFromDb(data.status)
  } as Project;
};

/**
 * Updates the status of a project
 */
export const updateProjectStatus = async (projectId: string, status: ProjectStatus): Promise<Project> => {
  return updateProject(projectId, { status });
};

/**
 * Deletes a project
 */
export const deleteProject = async (projectId: string): Promise<void> => {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', projectId);
  
  if (error) {
    console.error('Error deleting project:', error);
    throw error;
  }
};
