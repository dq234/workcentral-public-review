import { supabase } from "@/integrations/supabase/client";
import { Task, TaskDependency } from "../types";

/**
 * Fetches all dependencies for tasks in a project
 */
export const fetchTaskDependencies = async (projectId: string): Promise<TaskDependency[]> => {
  // First get task IDs for the project
  const { data: projectTasks } = await supabase
    .from('project_tasks')
    .select('id')
    .eq('project_id', projectId);

  if (!projectTasks || projectTasks.length === 0) {
    return [];
  }

  const taskIds = projectTasks.map(t => t.id);

  // Get dependencies for tasks in this project
  const { data: dependencies, error } = await supabase
    .from('project_task_dependencies')
    .select('*')
    .in('task_id', taskIds);
  
  if (error) {
    console.error('Error fetching task dependencies:', error);
    throw error;
  }

  // Get task details for all referenced tasks
  const allTaskIds = [
    ...new Set([
      ...dependencies.map(d => d.task_id),
      ...dependencies.map(d => d.depends_on_task_id)
    ])
  ];

  const { data: taskDetails } = await supabase
    .from('project_tasks')
    .select('id, title, status, priority, project_id')
    .in('id', allTaskIds);

  const taskMap = new Map(taskDetails?.map(task => [task.id, task]) || []);

  // Combine dependencies with task details
  const enrichedDependencies: TaskDependency[] = dependencies.map(dep => ({
    ...dep,
    dependency_type: dep.dependency_type as 'blocks' | 'finish_to_start' | 'start_to_start',
    task: taskMap.get(dep.task_id) as Task | undefined,
    depends_on_task: taskMap.get(dep.depends_on_task_id) as Task | undefined
  }));
  
  return enrichedDependencies;
};

/**
 * Creates a new task dependency
 */
export const createTaskDependency = async (dependency: Omit<TaskDependency, 'id' | 'created_at' | 'updated_at'>): Promise<TaskDependency> => {
  const { data, error } = await supabase
    .from('project_task_dependencies')
    .insert({
      task_id: dependency.task_id,
      depends_on_task_id: dependency.depends_on_task_id,
      dependency_type: dependency.dependency_type
    })
    .select('*')
    .single();
  
  if (error) {
    console.error('Error creating task dependency:', error);
    throw error;
  }

  // Get task details
  const { data: taskDetails } = await supabase
    .from('project_tasks')
    .select('id, title, status, priority, project_id')
    .in('id', [data.task_id, data.depends_on_task_id]);

  const taskMap = new Map(taskDetails?.map(task => [task.id, task]) || []);
  
  return {
    ...data,
    dependency_type: data.dependency_type as 'blocks' | 'finish_to_start' | 'start_to_start',
    task: taskMap.get(data.task_id) as Task | undefined,
    depends_on_task: taskMap.get(data.depends_on_task_id) as Task | undefined
  };
};

/**
 * Deletes a task dependency
 */
export const deleteTaskDependency = async (dependencyId: string): Promise<void> => {
  const { error } = await supabase
    .from('project_task_dependencies')
    .delete()
    .eq('id', dependencyId);
  
  if (error) {
    console.error('Error deleting task dependency:', error);
    throw error;
  }
};

/**
 * Validates if a dependency can be created (no circular dependencies)
 */
export const validateTaskDependency = async (taskId: string, dependsOnTaskId: string): Promise<boolean> => {
  const { data, error } = await supabase.rpc('validate_no_circular_dependency', {
    p_task_id: taskId,
    p_depends_on_task_id: dependsOnTaskId
  });
  
  if (error) {
    console.error('Error validating task dependency:', error);
    throw error;
  }
  
  return data as boolean;
};

/**
 * Gets tasks that are available as dependencies for a given task
 */
export const getAvailableDependencies = async (projectId: string, taskId: string): Promise<{ id: string; title: string; status: string }[]> => {
  const { data, error } = await supabase
    .from('project_tasks')
    .select('id, title, status')
    .eq('project_id', projectId)
    .neq('id', taskId); // Exclude the task itself
  
  if (error) {
    console.error('Error fetching available dependencies:', error);
    throw error;
  }
  
  return data || [];
};