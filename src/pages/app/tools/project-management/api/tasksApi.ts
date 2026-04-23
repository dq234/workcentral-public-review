
import { supabase } from "@/integrations/supabase/client";
import { Task, TaskStatus, TaskPriority } from "../types";
import { 
  mapTaskStatusToDb, 
  mapTaskStatusFromDb, 
  mapTaskPriorityToDb, 
  mapTaskPriorityFromDb 
} from "../utils/mappingUtils";

/**
 * Fetches all tasks for a project
 */
export const fetchTasks = async (projectId: string): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('project_tasks')
    .select('*')
    .eq('project_id', projectId)
    .is('parent_task_id', null); // Only fetch parent tasks, subtasks are handled separately
  
  if (error) {
    console.error('Error fetching tasks:', error);
    throw error;
  }
  
  return (data || []).map(task => ({
    ...task,
    status: mapTaskStatusFromDb(task.status),
    priority: mapTaskPriorityFromDb(task.priority),
    project_id: task.project_id,
    parent_task_id: task.parent_task_id,
    progress_percentage: task.progress_percentage || 0
  })) as Task[];
};

/**
 * Creates a new task
 */
export const createTask = async (task: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<Task> => {
  const dbTask = {
    title: task.title,
    description: task.description,
    status: mapTaskStatusToDb(task.status),
    priority: mapTaskPriorityToDb(task.priority),
    due_date: task.due_date,
    estimated_hours: task.estimated_hours,
    assigned_to: task.assigned_to,
    project_id: task.project_id,
    parent_task_id: task.parent_task_id,
    progress_percentage: task.progress_percentage || 0
  };
  
  const { data, error } = await supabase
    .from('project_tasks')
    .insert(dbTask)
    .select()
    .single();
  
  if (error) {
    console.error('Error creating task:', error);
    throw error;
  }
  
  return {
    ...data,
    status: mapTaskStatusFromDb(data.status),
    priority: mapTaskPriorityFromDb(data.priority),
    project_id: data.project_id,
    parent_task_id: data.parent_task_id,
    progress_percentage: data.progress_percentage || 0
  } as Task;
};

/**
 * Updates a task
 */
export const updateTask = async (taskId: string, task: Partial<Task>): Promise<Task> => {
  const dbTask: any = { ...task };
  
  if (task.status) {
    dbTask.status = mapTaskStatusToDb(task.status);
  }
  
  if (task.priority) {
    dbTask.priority = mapTaskPriorityToDb(task.priority);
  }
  
  const { data, error } = await supabase
    .from('project_tasks')
    .update(dbTask)
    .eq('id', taskId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating task:', error);
    throw error;
  }
  
  return {
    ...data,
    status: mapTaskStatusFromDb(data.status),
    priority: mapTaskPriorityFromDb(data.priority),
    project_id: data.project_id,
    parent_task_id: data.parent_task_id,
    progress_percentage: data.progress_percentage || 0
  } as Task;
};

/**
 * Updates the status of a task
 */
export const updateTaskStatus = async (taskId: string, status: TaskStatus): Promise<Task> => {
  return updateTask(taskId, { status });
};

/**
 * Deletes a task
 */
export const deleteTask = async (taskId: string): Promise<void> => {
  const { error } = await supabase
    .from('project_tasks')
    .delete()
    .eq('id', taskId);
  
  if (error) {
    console.error('Error deleting task:', error);
    throw error;
  }
};
