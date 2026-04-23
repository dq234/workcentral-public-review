import { supabase } from "@/integrations/supabase/client";

// ============================================================================
// TYPES
// ============================================================================

export type FeedbackKind = 'staff_update' | 'blocker' | 'completion_request' | 'manager_review';

export interface TaskFeedback {
  id: string;
  workspace_id: string;
  task_id: string;
  author_user_id: string;
  kind: FeedbackKind;
  message: string | null;
  progress_percentage: number | null;
  rating: number | null;
  created_at: string;
  author?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
}

export interface TaskEscalation {
  id: string;
  workspace_id: string;
  task_id: string;
  user_id: string;
  level: 'warning' | 'final_warning' | 'sanction';
  reason: string;
  triggered_by: 'system' | 'manager';
  triggered_at: string;
  resolved_at: string | null;
  meta: Record<string, any> | null;
  created_at: string;
  updated_at: string;
}

export interface SanctionRecord {
  id: string;
  workspace_id: string;
  user_id: string;
  sanction_type: string;
  source: string;
  source_ref_id: string | null;
  status: 'open' | 'acknowledged' | 'in_progress' | 'closed' | 'cancelled';
  notes: string | null;
  acknowledged_at: string | null;
  acknowledged_by: string | null;
  created_at: string;
  closed_at: string | null;
  closed_by: string | null;
  updated_at: string;
}

// ============================================================================
// FEEDBACK API
// ============================================================================

/**
 * Fetches all feedback for a task
 */
export const fetchTaskFeedback = async (taskId: string): Promise<TaskFeedback[]> => {
  const { data, error } = await supabase
    .from('task_feedback')
    .select(`
      *,
      profiles:author_user_id(id, email, first_name, last_name, avatar_url)
    `)
    .eq('task_id', taskId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching task feedback:', error);
    throw error;
  }

  return (data || []).map((item: any) => ({
    ...item,
    author: item.profiles,
  }));
};

/**
 * Adds feedback to a task (staff update, blocker, or completion request)
 */
export const addTaskFeedback = async (
  taskId: string,
  payload: {
    kind: FeedbackKind;
    message?: string;
    progress_percentage?: number;
  }
): Promise<TaskFeedback> => {
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Get task workspace
  const { data: task, error: taskError } = await supabase
    .from('project_tasks')
    .select('id, projects!project_tasks_project_id_fkey(workspace_id)')
    .eq('id', taskId)
    .single();

  if (taskError || !task) {
    throw new Error('Task not found');
  }

  const workspaceId = (task as any).projects?.workspace_id;
  if (!workspaceId) {
    throw new Error('Workspace not found for task');
  }

  const { data, error } = await supabase
    .from('task_feedback')
    .insert({
      task_id: taskId,
      workspace_id: workspaceId,
      author_user_id: user.id,
      kind: payload.kind,
      message: payload.message || null,
      progress_percentage: payload.progress_percentage || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error adding task feedback:', error);
    throw error;
  }

  // If it's a completion request, also update task progress
  if (payload.kind === 'completion_request' && payload.progress_percentage !== undefined) {
    await supabase
      .from('project_tasks')
      .update({ progress_percentage: payload.progress_percentage })
      .eq('id', taskId);
  }

  return data as TaskFeedback;
};

/**
 * Manager reviews a task and optionally confirms completion
 */
export const managerReviewTask = async (
  taskId: string,
  payload: {
    rating: number;
    message?: string;
    confirmCompletion?: boolean;
  }
): Promise<TaskFeedback> => {
  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Get task workspace
  const { data: task, error: taskError } = await supabase
    .from('project_tasks')
    .select('id, projects!project_tasks_project_id_fkey(workspace_id)')
    .eq('id', taskId)
    .single();

  if (taskError || !task) {
    throw new Error('Task not found');
  }

  const workspaceId = (task as any).projects?.workspace_id;
  if (!workspaceId) {
    throw new Error('Workspace not found for task');
  }

  // Create the review feedback
  const message = payload.confirmCompletion 
    ? `Completion confirmed. ${payload.message || ''}`
    : payload.message || 'Reviewed';

  const { data, error } = await supabase
    .from('task_feedback')
    .insert({
      task_id: taskId,
      workspace_id: workspaceId,
      author_user_id: user.id,
      kind: 'manager_review',
      message,
      rating: payload.rating,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating manager review:', error);
    throw error;
  }

  // If confirming completion, update the task
  if (payload.confirmCompletion) {
    await supabase
      .from('project_tasks')
      .update({
        status: 'completed',
        completion_confirmed_at: new Date().toISOString(),
        performance_rating: payload.rating,
        progress_percentage: 100,
      })
      .eq('id', taskId);
  } else {
    // Just update the rating
    await supabase
      .from('project_tasks')
      .update({
        performance_rating: payload.rating,
      })
      .eq('id', taskId);
  }

  return data as TaskFeedback;
};

// ============================================================================
// ESCALATION API
// ============================================================================

/**
 * Fetches escalations for a task
 */
export const fetchTaskEscalations = async (taskId: string): Promise<TaskEscalation[]> => {
  const { data, error } = await supabase
    .from('task_escalations')
    .select('*')
    .eq('task_id', taskId)
    .order('triggered_at', { ascending: false });

  if (error) {
    console.error('Error fetching task escalations:', error);
    throw error;
  }

  return data as TaskEscalation[];
};

/**
 * Fetches all escalations for a user in a workspace
 */
export const fetchUserEscalations = async (
  userId: string,
  workspaceId: string
): Promise<TaskEscalation[]> => {
  const { data, error } = await supabase
    .from('task_escalations')
    .select('*')
    .eq('user_id', userId)
    .eq('workspace_id', workspaceId)
    .order('triggered_at', { ascending: false });

  if (error) {
    console.error('Error fetching user escalations:', error);
    throw error;
  }

  return data as TaskEscalation[];
};

/**
 * Manager creates a manual escalation
 */
export const createManualEscalation = async (
  taskId: string,
  payload: {
    level: 'warning' | 'final_warning' | 'sanction';
    reason: string;
  }
): Promise<TaskEscalation> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Get task details
  const { data: task, error: taskError } = await supabase
    .from('project_tasks')
    .select('id, assigned_to, projects!project_tasks_project_id_fkey(workspace_id)')
    .eq('id', taskId)
    .single();

  if (taskError || !task) {
    throw new Error('Task not found');
  }

  const workspaceId = (task as any).projects?.workspace_id;
  if (!workspaceId || !task.assigned_to) {
    throw new Error('Invalid task configuration');
  }

  const { data, error } = await supabase
    .from('task_escalations')
    .insert({
      workspace_id: workspaceId,
      task_id: taskId,
      user_id: task.assigned_to,
      level: payload.level,
      reason: payload.reason,
      triggered_by: 'manager',
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating escalation:', error);
    throw error;
  }

  return data as TaskEscalation;
};

/**
 * Resolves an escalation
 */
export const resolveEscalation = async (escalationId: string): Promise<TaskEscalation> => {
  const { data, error } = await supabase
    .from('task_escalations')
    .update({ resolved_at: new Date().toISOString() })
    .eq('id', escalationId)
    .select()
    .single();

  if (error) {
    console.error('Error resolving escalation:', error);
    throw error;
  }

  return data as TaskEscalation;
};

// ============================================================================
// SANCTIONS API
// ============================================================================

/**
 * Fetches sanctions for a user in a workspace
 */
export const fetchUserSanctions = async (
  userId: string,
  workspaceId: string
): Promise<SanctionRecord[]> => {
  const { data, error } = await supabase
    .from('sanctions_registry')
    .select('*')
    .eq('user_id', userId)
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching user sanctions:', error);
    throw error;
  }

  return data as SanctionRecord[];
};

/**
 * Fetches all open sanctions in a workspace (for managers)
 */
export const fetchWorkspaceSanctions = async (
  workspaceId: string,
  status?: string
): Promise<SanctionRecord[]> => {
  let query = supabase
    .from('sanctions_registry')
    .select('*')
    .eq('workspace_id', workspaceId)
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching workspace sanctions:', error);
    throw error;
  }

  return data as SanctionRecord[];
};

/**
 * Updates sanction status
 */
export const updateSanctionStatus = async (
  sanctionId: string,
  payload: {
    status: 'acknowledged' | 'in_progress' | 'closed' | 'cancelled';
    notes?: string;
  }
): Promise<SanctionRecord> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const updates: any = {
    status: payload.status,
  };

  if (payload.notes) {
    updates.notes = payload.notes;
  }

  if (payload.status === 'acknowledged') {
    updates.acknowledged_at = new Date().toISOString();
    updates.acknowledged_by = user.id;
  }

  if (payload.status === 'closed' || payload.status === 'cancelled') {
    updates.closed_at = new Date().toISOString();
    updates.closed_by = user.id;
  }

  const { data, error } = await supabase
    .from('sanctions_registry')
    .update(updates)
    .eq('id', sanctionId)
    .select()
    .single();

  if (error) {
    console.error('Error updating sanction:', error);
    throw error;
  }

  return data as SanctionRecord;
};
