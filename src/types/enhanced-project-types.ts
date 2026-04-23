// Enhanced types for Zoho-style project management
export type ProjectStatus = 'planned' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'blocked' | 'review';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type ProjectViewType = 'kanban' | 'gantt' | 'calendar' | 'list' | 'timeline';
export type DependencyType = 'blocks' | 'finish_to_start' | 'start_to_start' | 'finish_to_finish' | 'start_to_finish';

// Core Project Interface
export interface Project {
  id: string;
  name: string;
  description?: string;
  status: ProjectStatus;
  start_date?: string;
  end_date?: string;
  budget?: number;
  spent_budget?: number;
  manager_id?: string;
  customer_id?: string;
  workspace_id?: string;
  template_id?: string;
  tags?: string[];
  color?: string;
  is_billable?: boolean;
  hourly_rate?: number;
  project_code?: string;
  created_at?: string;
  updated_at?: string;
  // Zoho-style enhancements
  forum_enabled?: boolean;
  time_tracking_enabled?: boolean;
  bug_tracking_enabled?: boolean;
  document_sharing_enabled?: boolean;
  milestone_count?: number;
  task_count?: number;
  completed_task_count?: number;
  team_members?: ProjectMember[];
  progress_percentage?: number;
}

// Project Member Interface
export interface ProjectMember {
  id: string;
  project_id: string;
  user_id: string;
  role: 'manager' | 'member' | 'observer';
  permissions: ProjectPermission[];
  hourly_rate?: number;
  joined_at: string;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
}

export interface ProjectPermission {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
}

// Enhanced Task Interface
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string;
  start_date?: string;
  estimated_hours?: number;
  actual_hours?: number;
  billable_hours?: number;
  assigned_to?: string;
  project_id: string;
  milestone_id?: string;
  workspace_id?: string;
  parent_task_id?: string;
  progress_percentage?: number;
  task_list_id?: string;
  order_index?: number;
  is_recurring?: boolean;
  recurrence_pattern?: RecurrencePattern;
  tags?: string[];
  custom_fields?: Record<string, any>;
  created_at?: string;
  updated_at?: string;
  // Relations
  dependencies?: TaskDependency[];
  dependents?: TaskDependency[];
  subtasks?: Task[];
  assignee?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  time_entries?: TimeEntry[];
  comments?: TaskComment[];
  attachments?: TaskAttachment[];
}

// Milestones (Zoho Projects feature)
export interface Milestone {
  id: string;
  name: string;
  description?: string;
  project_id: string;
  start_date?: string;
  end_date?: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'overdue';
  progress_percentage?: number;
  owner_id?: string;
  created_at: string;
  updated_at: string;
  tasks?: Task[];
  task_count?: number;
  completed_task_count?: number;
}

// Task Lists (organizing tasks)
export interface TaskList {
  id: string;
  name: string;
  description?: string;
  project_id: string;
  milestone_id?: string;
  order_index?: number;
  is_default?: boolean;
  created_at: string;
  updated_at: string;
  tasks?: Task[];
  task_count?: number;
  completed_task_count?: number;
}

// Recurrence Pattern
export interface RecurrencePattern {
  type: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  days_of_week?: number[]; // 0-6 (Sunday-Saturday)
  day_of_month?: number;
  month_of_year?: number;
  end_type: 'never' | 'after_occurrences' | 'on_date';
  end_after_occurrences?: number;
  end_date?: string;
}

// Enhanced Time Tracking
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
  is_billable?: boolean;
  hourly_rate?: number;
  bill_status?: 'unbilled' | 'billed' | 'paid';
  invoice_id?: string;
  created_at: string;
  updated_at: string;
  // Relations
  project_tasks?: {
    title: string;
    status?: string;
  };
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  };
}

export interface TimeTrackingSummary {
  total_logged_hours: number;
  total_estimated_hours: number;
  billable_hours: number;
  non_billable_hours: number;
  efficiency_rate: number;
  period_start: string;
  period_end: string;
  by_user?: Record<string, number>;
  by_project?: Record<string, number>;
  by_task?: Record<string, number>;
}

// Enhanced Dependencies
export interface TaskDependency {
  id: string;
  task_id: string;
  depends_on_task_id: string;
  dependency_type: DependencyType;
  lag_time_days?: number;
  created_at?: string;
  updated_at?: string;
  task?: Task;
  depends_on_task?: Task;
}

// Forum & Collaboration
export interface ProjectForum {
  id: string;
  project_id: string;
  name: string;
  description?: string;
  is_public: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  topics?: ForumTopic[];
  topic_count?: number;
  post_count?: number;
}

export interface ForumTopic {
  id: string;
  forum_id: string;
  title: string;
  content: string;
  created_by: string;
  is_pinned?: boolean;
  is_locked?: boolean;
  view_count?: number;
  created_at: string;
  updated_at: string;
  posts?: ForumPost[];
  post_count?: number;
  last_post_at?: string;
}

export interface ForumPost {
  id: string;
  topic_id: string;
  content: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
}

// Task Comments (enhanced)
export interface TaskComment {
  id: string;
  task_id: string;
  user_id: string;
  workspace_id?: string;
  content: string;
  is_private?: boolean;
  parent_comment_id?: string;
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
  replies?: TaskComment[];
  attachments?: TaskAttachment[];
}

// File Attachments
export interface TaskAttachment {
  id: string;
  task_id?: string;
  project_id?: string;
  comment_id?: string;
  filename: string;
  file_url: string;
  file_size: number;
  file_type: string;
  uploaded_by: string;
  created_at: string;
  user?: {
    id: string;
    email: string;
    first_name?: string;
    last_name?: string;
  };
}

// Project Templates
export interface ProjectTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  is_public: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
  template_data: {
    tasks?: Partial<Task>[];
    milestones?: Partial<Milestone>[];
    task_lists?: Partial<TaskList>[];
    settings?: ProjectSettings;
  };
}

// Project Settings
export interface ProjectSettings {
  time_tracking_enabled: boolean;
  forum_enabled: boolean;
  bug_tracking_enabled: boolean;
  document_sharing_enabled: boolean;
  client_access_enabled: boolean;
  email_notifications_enabled: boolean;
  calendar_sync_enabled: boolean;
  default_view: ProjectViewType;
  working_hours: {
    start_time: string;
    end_time: string;
    working_days: number[];
  };
  custom_statuses?: CustomStatus[];
  custom_fields?: CustomField[];
}

export interface CustomStatus {
  id: string;
  name: string;
  color: string;
  type: 'task' | 'project';
  is_default: boolean;
}

export interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'dropdown' | 'checkbox' | 'url';
  is_required: boolean;
  options?: string[]; // for dropdown
  applies_to: 'task' | 'project' | 'milestone';
}

// Activity Feed & Notifications
export interface ActivityFeedItem {
  id: string;
  workspace_id: string;
  user_id: string;
  action_type: 'task_created' | 'task_updated' | 'task_assigned' | 'task_completed' | 'comment_added' | 'mention_added' | 'project_created' | 'project_updated' | 'milestone_created' | 'time_logged' | 'file_uploaded';
  resource_type: 'task' | 'project' | 'comment' | 'milestone' | 'time_entry' | 'attachment';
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
  resource_type: 'task' | 'comment' | 'project' | 'forum_post';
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
  type: 'task_assigned' | 'task_updated' | 'task_comment' | 'mention' | 'deadline_reminder' | 'milestone_due' | 'project_update' | 'time_approval';
  title: string;
  message: string;
  resource_type?: string;
  resource_id?: string;
  is_read: boolean;
  action_url?: string;
  created_at: string;
  updated_at: string;
}

// Reports & Analytics
export interface ProjectReport {
  id: string;
  name: string;
  type: 'time_tracking' | 'task_completion' | 'resource_utilization' | 'budget_analysis' | 'milestone_progress';
  project_id?: string;
  workspace_id: string;
  filters: Record<string, any>;
  schedule?: ReportSchedule;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ReportSchedule {
  frequency: 'daily' | 'weekly' | 'monthly';
  day_of_week?: number;
  day_of_month?: number;
  time: string;
  recipients: string[];
  is_active: boolean;
}

// Agile/Sprint Management (Zoho Sprints integration)
export interface Sprint {
  id: string;
  name: string;
  description?: string;
  project_id: string;
  start_date: string;
  end_date: string;
  status: 'planning' | 'active' | 'completed' | 'cancelled';
  goal?: string;
  capacity_hours?: number;
  created_at: string;
  updated_at: string;
  tasks?: Task[];
  story_points?: number;
  completed_story_points?: number;
}

export interface Story {
  id: string;
  title: string;
  description?: string;
  project_id: string;
  sprint_id?: string;
  epic_id?: string;
  story_points?: number;
  priority: TaskPriority;
  status: TaskStatus;
  acceptance_criteria?: string[];
  created_at: string;
  updated_at: string;
  tasks?: Task[];
}

export interface Epic {
  id: string;
  title: string;
  description?: string;
  project_id: string;
  start_date?: string;
  end_date?: string;
  status: 'todo' | 'in_progress' | 'completed';
  color?: string;
  created_at: string;
  updated_at: string;
  stories?: Story[];
}