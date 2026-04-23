
export type ProjectStatus = 'planned' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';

export type TaskStatus = 'todo' | 'in_progress' | 'completed';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  start_date?: string;
  end_date?: string;
  budget?: number;
  manager_id?: string;
  customer_id?: string;
  workspace_id?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  assigned_to?: string;
  project_id: string;
  workspace_id?: string;
  parent_task_id?: string;
  progress_percentage?: number;
  created_at?: string;
  updated_at?: string;
  dependencies?: TaskDependency[];
  dependents?: TaskDependency[];
  subtasks?: Task[];
}

export interface TimeEntry {
  id: string;
  task_id: string;
  user_id: string;
  project_id: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  project_tasks?: {
    title: string;
    status?: string;
  };
}

export interface TimeTrackingSummary {
  total_logged_hours: number;
  total_estimated_hours: number;
  efficiency_rate: number;
  period_start: string;
  period_end: string;
}

export interface TaskDependency {
  id: string;
  task_id: string;
  depends_on_task_id: string;
  dependency_type: 'blocks' | 'finish_to_start' | 'start_to_start';
  created_at?: string;
  updated_at?: string;
  task?: Task;
  depends_on_task?: Task;
}

// Team Collaboration Types
export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  workspace_id?: string;
  content: string;
  created_at: string;
  updated_at?: string;
  user?: {
    id: string;
    email: string;
    profile?: {
      first_name?: string;
      last_name?: string;
      avatar_url?: string;
    };
  };
}

export interface ActivityFeedItem {
  id: string;
  workspace_id: string;
  user_id: string;
  action_type: 'task_created' | 'task_updated' | 'task_assigned' | 'task_completed' | 'comment_added' | 'mention_added' | 'project_created' | 'project_updated';
  resource_type: 'task' | 'project' | 'comment';
  resource_id: string;
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    email: string;
    profile?: {
      first_name?: string;
      last_name?: string;
      avatar_url?: string;
    };
  };
}

export interface Mention {
  id: string;
  user_id: string;
  mentioned_by: string;
  resource_type: 'task' | 'comment' | 'project';
  resource_id: string;
  content?: string;
  is_read: boolean;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    email: string;
    profile?: {
      first_name?: string;
      last_name?: string;
      avatar_url?: string;
    };
  };
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'task_assigned' | 'task_updated' | 'task_comment' | 'mention' | 'deadline_reminder';
  title: string;
  message: string;
  resource_type?: string;
  resource_id?: string;
  is_read: boolean;
  created_at: string;
  updated_at: string;
}
