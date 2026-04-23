import { supabase } from "@/integrations/supabase/client";
import { TimeEntry, TimeTrackingSummary } from "../types";

/**
 * Start a timer for a task
 */
export const startTimer = async (taskId: string, projectId: string, description?: string): Promise<TimeEntry> => {
  // First, stop any active timer for the current user
  await stopActiveTimer();
  
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error('User not authenticated');
  
  const { data, error } = await supabase
    .from('time_entries')
    .insert({
      task_id: taskId,
      user_id: user.user.id,
      project_id: projectId,
      description: description || '',
      is_active: true,
      start_time: new Date().toISOString()
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error starting timer:', error);
    throw error;
  }
  
  return data as TimeEntry;
};

/**
 * Stop the currently active timer
 */
export const stopActiveTimer = async (): Promise<void> => {
  const { data: user } = await supabase.auth.getUser();
  if (!user.user) throw new Error('User not authenticated');
  
  const { error } = await supabase.rpc('stop_active_timer', {
    p_user_id: user.user.id
  });
  
  if (error) {
    console.error('Error stopping timer:', error);
    throw error;
  }
};

/**
 * Get the currently active timer for the user
 */
export const getActiveTimer = async (): Promise<TimeEntry | null> => {
  const { data, error } = await supabase
    .from('time_entries')
    .select(`
      *,
      project_tasks!inner(title)
    `)
    .eq('is_active', true)
    .is('end_time', null)
    .maybeSingle();
  
  if (error) {
    console.error('Error fetching active timer:', error);
    throw error;
  }
  
  return data as TimeEntry | null;
};

/**
 * Fetch time entries for a task
 */
export const fetchTaskTimeEntries = async (taskId: string): Promise<TimeEntry[]> => {
  const { data, error } = await supabase
    .from('time_entries')
    .select('*')
    .eq('task_id', taskId)
    .order('start_time', { ascending: false });
  
  if (error) {
    console.error('Error fetching time entries:', error);
    throw error;
  }
  
  return data as TimeEntry[];
};

/**
 * Fetch time entries for a project with optional date range
 */
export const fetchProjectTimeEntries = async (
  projectId: string, 
  startDate?: string, 
  endDate?: string
): Promise<TimeEntry[]> => {
  let query = supabase
    .from('time_entries')
    .select(`
      *,
      project_tasks!inner(title, status)
    `)
    .eq('project_id', projectId)
    .order('start_time', { ascending: false });
  
  if (startDate) {
    query = query.gte('start_time', startDate);
  }
  
  if (endDate) {
    query = query.lte('start_time', endDate);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching project time entries:', error);
    throw error;
  }
  
  return data as TimeEntry[];
};

/**
 * Update a time entry
 */
export const updateTimeEntry = async (entryId: string, updates: Partial<TimeEntry>): Promise<TimeEntry> => {
  const { data, error } = await supabase
    .from('time_entries')
    .update(updates)
    .eq('id', entryId)
    .select()
    .single();
  
  if (error) {
    console.error('Error updating time entry:', error);
    throw error;
  }
  
  return data as TimeEntry;
};

/**
 * Delete a time entry
 */
export const deleteTimeEntry = async (entryId: string): Promise<void> => {
  const { error } = await supabase
    .from('time_entries')
    .delete()
    .eq('id', entryId);
  
  if (error) {
    console.error('Error deleting time entry:', error);
    throw error;
  }
};

/**
 * Get time tracking summary for a project
 */
export const getProjectTimeSummary = async (
  projectId: string, 
  startDate?: string, 
  endDate?: string
): Promise<TimeTrackingSummary> => {
  const { data, error } = await supabase.rpc('get_project_time_summary', {
    p_project_id: projectId,
    p_start_date: startDate,
    p_end_date: endDate
  });
  
  if (error) {
    console.error('Error fetching time summary:', error);
    throw error;
  }
  
  return data as unknown as TimeTrackingSummary;
};

/**
 * Get logged hours for a task
 */
export const getTaskLoggedHours = async (taskId: string): Promise<number> => {
  const { data, error } = await supabase.rpc('calculate_task_logged_hours', {
    p_task_id: taskId
  });
  
  if (error) {
    console.error('Error calculating logged hours:', error);
    throw error;
  }
  
  return data || 0;
};