import { TaskStatus, TaskPriority, ProjectStatus } from "../types";

// Task Status Mapping
const TASK_STATUS_MAP: Record<TaskStatus, "todo" | "in_progress" | "completed"> = {
  'todo': 'todo',
  'in_progress': 'in_progress',
  'completed': 'completed'
};

const TASK_STATUS_REVERSE_MAP: Record<string, TaskStatus> = {
  'todo': 'todo',
  'in_progress': 'in_progress',
  'completed': 'completed'
};

// Task Priority Mapping
const TASK_PRIORITY_MAP: Record<TaskPriority, "low" | "medium" | "high" | "urgent"> = {
  'low': 'low',
  'medium': 'medium',
  'high': 'high'
};

const TASK_PRIORITY_REVERSE_MAP: Record<string, TaskPriority> = {
  'low': 'low',
  'medium': 'medium',
  'high': 'high',
  'urgent': 'high' // Map 'urgent' to 'high' as our TaskPriority type doesn't have 'urgent'
};

// Project Status Mapping
const PROJECT_STATUS_MAP: Record<ProjectStatus, string> = {
  'planned': 'planned',
  'in_progress': 'in_progress',
  'completed': 'completed',
  'on_hold': 'on_hold',
  'cancelled': 'cancelled'
};

const PROJECT_STATUS_REVERSE_MAP: Record<string, ProjectStatus> = {
  'planned': 'planned',
  'in_progress': 'in_progress',
  'completed': 'completed',
  'on_hold': 'on_hold',
  'cancelled': 'cancelled'
};

// Task mapping functions
export const mapTaskStatusToDb = (status: TaskStatus) => TASK_STATUS_MAP[status];
export const mapTaskStatusFromDb = (dbStatus: string): TaskStatus => 
  TASK_STATUS_REVERSE_MAP[dbStatus] || 'todo';

export const mapTaskPriorityToDb = (priority: TaskPriority) => TASK_PRIORITY_MAP[priority];
export const mapTaskPriorityFromDb = (dbPriority: string): TaskPriority => 
  TASK_PRIORITY_REVERSE_MAP[dbPriority] || 'medium';

// Project mapping functions
export const mapProjectStatusToDb = (status: ProjectStatus): string => PROJECT_STATUS_MAP[status];
export const mapProjectStatusFromDb = (dbStatus: string): ProjectStatus => 
  PROJECT_STATUS_REVERSE_MAP[dbStatus] || 'planned';