import { supabase } from "@/integrations/supabase/client";
import { Task, TaskStatus, TaskPriority } from "../types";
import { 
  mapTaskStatusToDb, 
  mapTaskStatusFromDb, 
  mapTaskPriorityToDb, 
  mapTaskPriorityFromDb 
} from "../utils/mappingUtils";

/**
 * Fetches all subtasks for a parent task
 */
export const fetchSubtasks = async (parentTaskId: string): Promise<Task[]> => {
  const { data, error } = await supabase
    .from('project_tasks')
    .select('*')
    .eq('parent_task_id', parentTaskId)
    .order('created_at', { ascending: true });
  
  if (error) {
    console.error('Error fetching subtasks:', error);
    throw error;
  }
  
  return (data || []).map(task => ({
    ...task,
    status: mapTaskStatusFromDb(task.status),
    priority: mapTaskPriorityFromDb(task.priority),
    project_id: task.project_id,
    parent_task_id: task.parent_task_id
  })) as Task[];
};

/**
 * Creates a new subtask
 */
export const createSubtask = async (subtask: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<Task> => {
  const dbSubtask = {
    title: subtask.title,
    description: subtask.description,
    status: mapTaskStatusToDb(subtask.status),
    priority: mapTaskPriorityToDb(subtask.priority),
    due_date: subtask.due_date,
    estimated_hours: subtask.estimated_hours,
    assigned_to: subtask.assigned_to,
    project_id: subtask.project_id,
    parent_task_id: subtask.parent_task_id,
    progress_percentage: subtask.progress_percentage || 0
  };
  
  const { data, error } = await supabase
    .from('project_tasks')
    .insert(dbSubtask)
    .select()
    .single();
  
  if (error) {
    console.error('Error creating subtask:', error);
    throw error;
  }
  
  return {
    ...data,
    status: mapTaskStatusFromDb(data.status),
    priority: mapTaskPriorityFromDb(data.priority),
    project_id: data.project_id,
    parent_task_id: data.parent_task_id
  } as Task;
};

/**
 * Updates a subtask
 */
export const updateSubtask = async (subtaskId: string, subtask: Partial<Task>): Promise<Task> => {
  const dbSubtask: any = { ...subtask };
  
  if (subtask.status) {
    dbSubtask.status = mapTaskStatusToDb(subtask.status);
  }
  
  if (subtask.priority) {
    dbSubtask.priority = mapTaskPriorityToDb(subtask.priority);
  }
  
  const { data, error } = await supabase
    .from('project_tasks')
    .update(dbSubtask)
    .eq('id', subtaskId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating subtask:', error);
    throw error;
  }
  
  return {
    ...data,
    status: mapTaskStatusFromDb(data.status),
    priority: mapTaskPriorityFromDb(data.priority),
    project_id: data.project_id,
    parent_task_id: data.parent_task_id
  } as Task;
};

/**
 * Deletes a subtask
 */
export const deleteSubtask = async (subtaskId: string): Promise<void> => {
  const { error } = await supabase
    .from('project_tasks')
    .delete()
    .eq('id', subtaskId);
  
  if (error) {
    console.error('Error deleting subtask:', error);
    throw error;
  }
};

/**
 * Fetches task progress from database (with automatic rollup)
 */
export const getTaskProgress = async (taskId: string): Promise<number> => {
  const { data, error } = await supabase
    .rpc('calculate_task_progress_rollup', { p_task_id: taskId });
  
  if (error) {
    console.error('Error calculating task progress:', error);
    throw error;
  }
  
  return data || 0;
};