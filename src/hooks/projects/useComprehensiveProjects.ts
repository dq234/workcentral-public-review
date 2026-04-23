import { useState, useEffect } from 'react';
import { api } from '@/lib/api/client';
import { useEventBus } from '@/hooks/useEventBus';

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  start_date: string;
  end_date: string;
  budget: number;
  spent_budget: number;
  progress: number;
  owner_id: string;
  team_members: string[];
  tags: string[];
  client_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectTask {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'in_review' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assigned_to: string[];
  start_date: string;
  due_date: string;
  estimated_hours: number;
  actual_hours: number;
  dependencies: string[];
  tags: string[];
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectResource {
  id: string;
  project_id: string;
  user_id: string;
  role: string;
  allocation_percentage: number;
  hourly_rate: number;
  start_date: string;
  end_date?: string;
  skills: string[];
  created_at: string;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  title: string;
  description: string;
  due_date: string;
  status: 'pending' | 'completed' | 'overdue';
  dependencies: string[];
  deliverables: string[];
  created_at: string;
}

export interface ProjectMetrics {
  total_projects: number;
  active_projects: number;
  completed_projects: number;
  overdue_projects: number;
  total_budget: number;
  spent_budget: number;
  avg_progress: number;
  team_utilization: number;
  on_time_delivery: number;
  resource_efficiency: number;
  project_health_score: number;
}

export interface ProjectTimeEntry {
  id: string;
  project_id: string;
  task_id?: string;
  user_id: string;
  hours: number;
  date: string;
  description: string;
  billable: boolean;
  rate: number;
  created_at: string;
}

export interface ProjectRisk {
  id: string;
  project_id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: 'low' | 'medium' | 'high';
  impact: string;
  mitigation_plan: string;
  owner_id: string;
  status: 'identified' | 'mitigating' | 'resolved' | 'occurred';
  created_at: string;
}

export function useComprehensiveProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<ProjectTask[]>([]);
  const [resources, setResources] = useState<ProjectResource[]>([]);
  const [milestones, setMilestones] = useState<ProjectMilestone[]>([]);
  const [timeEntries, setTimeEntries] = useState<ProjectTimeEntry[]>([]);
  const [risks, setRisks] = useState<ProjectRisk[]>([]);
  const [metrics, setMetrics] = useState<ProjectMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { subscribe, publishEvent } = useEventBus();

  const workspaceId = 'demo-workspace';

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const [
        projectsData,
        tasksData,
        metricsData
      ] = await Promise.all([
        api.getProjects(workspaceId),
        api.getProjectTasks(workspaceId),
        api.getProjectsMetrics(workspaceId)
      ]);

      setProjects(projectsData || []);
      setTasks(tasksData || []);
      setMetrics(metricsData);
      
      // Mock additional data for demo
      setResources([
        {
          id: '1',
          project_id: '1',
          user_id: 'user1',
          role: 'Frontend Developer',
          allocation_percentage: 80,
          hourly_rate: 85,
          start_date: '2024-01-01',
          skills: ['React', 'TypeScript', 'Tailwind'],
          created_at: new Date().toISOString()
        },
        {
          id: '2',
          project_id: '1',
          user_id: 'user2',
          role: 'Backend Developer',
          allocation_percentage: 90,
          hourly_rate: 95,
          start_date: '2024-01-01',
          skills: ['Node.js', 'PostgreSQL', 'API Design'],
          created_at: new Date().toISOString()
        }
      ]);

      setMilestones([
        {
          id: '1',
          project_id: '1',
          title: 'MVP Release',
          description: 'Complete core features and launch MVP',
          due_date: '2024-03-15',
          status: 'pending',
          dependencies: ['task1', 'task2'],
          deliverables: ['Web App', 'Mobile App', 'API'],
          created_at: new Date().toISOString()
        }
      ]);

      setTimeEntries([
        {
          id: '1',
          project_id: '1',
          task_id: 'task1',
          user_id: 'user1',
          hours: 8,
          date: '2024-01-15',
          description: 'Frontend development',
          billable: true,
          rate: 85,
          created_at: new Date().toISOString()
        }
      ]);

      setRisks([
        {
          id: '1',
          project_id: '1',
          title: 'Resource Availability',
          description: 'Key developer may not be available during critical phase',
          severity: 'medium',
          probability: 'medium',
          impact: 'Project timeline may be delayed by 2-3 weeks',
          mitigation_plan: 'Cross-train team members and identify backup resources',
          owner_id: 'user1',
          status: 'identified',
          created_at: new Date().toISOString()
        }
      ]);

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch project data'));
    } finally {
      setIsLoading(false);
    }
  };

  const createProject = async (projectData: Partial<Project>) => {
    try {
      // Mock creation for demo - in real app would use API
      const newProject = { 
        ...projectData, 
        id: Date.now().toString(),
        workspace_id: workspaceId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } as Project;
      setProjects(prev => [newProject, ...prev]);
      publishEvent('created', 'project', newProject.id, { project: newProject });
      return newProject;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create project');
    }
  };

  const updateProject = async (projectId: string, updates: Partial<Project>) => {
    try {
      // Mock update for demo - in real app would use API
      const updatedProject = projects.find(p => p.id === projectId);
      if (!updatedProject) throw new Error('Project not found');
      
      const updated = { ...updatedProject, ...updates, updated_at: new Date().toISOString() };
      setProjects(prev => prev.map(p => p.id === projectId ? updated : p));
      publishEvent('updated', 'project', projectId, { project: updated });
      return updated;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update project');
    }
  };

  const createTask = async (taskData: Partial<ProjectTask>) => {
    try {
      // Mock creation for demo - in real app would use API
      const newTask = { 
        ...taskData, 
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } as ProjectTask;
      setTasks(prev => [newTask, ...prev]);
      publishEvent('created', 'task', newTask.id, { task: newTask });
      return newTask;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create task');
    }
  };

  const updateTask = async (taskId: string, updates: Partial<ProjectTask>) => {
    try {
      // Mock update for demo - in real app would use API
      const updatedTask = tasks.find(t => t.id === taskId);
      if (!updatedTask) throw new Error('Task not found');
      
      const updated = { ...updatedTask, ...updates, updated_at: new Date().toISOString() };
      setTasks(prev => prev.map(t => t.id === taskId ? updated : t));
      publishEvent('updated', 'task', taskId, { task: updated });
      return updated;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to update task');
    }
  };

  const allocateResource = async (resourceData: Partial<ProjectResource>) => {
    try {
      const newResource = { 
        ...resourceData, 
        id: Date.now().toString(),
        created_at: new Date().toISOString()
      } as ProjectResource;
      setResources(prev => [newResource, ...prev]);
      publishEvent('allocated', 'resource', newResource.id, { resource: newResource });
      return newResource;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to allocate resource');
    }
  };

  const logTime = async (timeData: Partial<ProjectTimeEntry>) => {
    try {
      const newTimeEntry = { 
        ...timeData, 
        id: Date.now().toString(),
        created_at: new Date().toISOString()
      } as ProjectTimeEntry;
      setTimeEntries(prev => [newTimeEntry, ...prev]);
      publishEvent('logged', 'time', newTimeEntry.id, { timeEntry: newTimeEntry });
      return newTimeEntry;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to log time');
    }
  };

  const createMilestone = async (milestoneData: Partial<ProjectMilestone>) => {
    try {
      const newMilestone = { 
        ...milestoneData, 
        id: Date.now().toString(),
        created_at: new Date().toISOString()
      } as ProjectMilestone;
      setMilestones(prev => [newMilestone, ...prev]);
      publishEvent('created', 'milestone', newMilestone.id, { milestone: newMilestone });
      return newMilestone;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create milestone');
    }
  };

  const createRisk = async (riskData: Partial<ProjectRisk>) => {
    try {
      const newRisk = { 
        ...riskData, 
        id: Date.now().toString(),
        created_at: new Date().toISOString()
      } as ProjectRisk;
      setRisks(prev => [newRisk, ...prev]);
      publishEvent('created', 'risk', newRisk.id, { risk: newRisk });
      return newRisk;
    } catch (err) {
      throw err instanceof Error ? err : new Error('Failed to create risk');
    }
  };

  const getProjectById = (projectId: string) => {
    return projects.find(p => p.id === projectId);
  };

  const getTasksByProject = (projectId: string) => {
    return tasks.filter(t => t.project_id === projectId);
  };

  const getResourcesByProject = (projectId: string) => {
    return resources.filter(r => r.project_id === projectId);
  };

  const getMilestonesByProject = (projectId: string) => {
    return milestones.filter(m => m.project_id === projectId);
  };

  const getTimeEntriesByProject = (projectId: string) => {
    return timeEntries.filter(t => t.project_id === projectId);
  };

  const getRisksByProject = (projectId: string) => {
    return risks.filter(r => r.project_id === projectId);
  };

  useEffect(() => {
    fetchProjects();

    const unsubscribeProject = subscribe('projects.*', (event) => {
      console.log('Project event received:', event);
      fetchProjects();
    });

    return () => {
      unsubscribeProject.unsubscribe();
    };
  }, [subscribe]);

  return {
    // Data
    projects,
    tasks,
    resources,
    milestones,
    timeEntries,
    risks,
    metrics,
    
    // State
    isLoading,
    error,
    
    // Actions
    createProject,
    updateProject,
    createTask,
    updateTask,
    allocateResource,
    logTime,
    createMilestone,
    createRisk,
    
    // Getters
    getProjectById,
    getTasksByProject,
    getResourcesByProject,
    getMilestonesByProject,
    getTimeEntriesByProject,
    getRisksByProject,
    
    // Utilities
    refetch: fetchProjects,
  };
}