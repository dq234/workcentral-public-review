import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  status: 'planned' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled';
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  spent_amount: number | null;
  customer_id: string | null;
  manager_id: string | null;
  project_manager: string | null;
  team_size: number | null;
  priority: string | null;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigned_to: string | null;
  created_by: string;
  due_date: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CollaborationSession {
  id: string;
  workspace_id: string;
  session_name: string;
  session_type: string;
  created_by: string;
  participants: any;
  session_data: any;
  is_active: boolean;
  started_at: string;
  ended_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CollaborationMessage {
  id: string;
  workspace_id: string;
  channel_id: string | null;
  sender_id: string;
  content: string;
  message_type: 'text' | 'file' | 'image' | 'system';
  parent_message_id: string | null;
  reactions: any;
  is_edited: boolean;
  is_deleted: boolean;
  mentions: string[];
  attachments: any;
  created_at: string;
  updated_at: string;
}




export const useCollaboration = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [sessions, setSessions] = useState<CollaborationSession[]>([]);
  const [messages, setMessages] = useState<CollaborationMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchCollaborationData();
    
    // Set up real-time subscriptions
    const projectsChannel = supabase
      .channel('projects_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setProjects(prev => [payload.new as Project, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setProjects(prev => prev.map(p => p.id === payload.new.id ? payload.new as Project : p));
        } else if (payload.eventType === 'DELETE') {
          setProjects(prev => prev.filter(p => p.id !== payload.old.id));
        }
      })
      .subscribe();

    const tasksChannel = supabase
      .channel('tasks_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setTasks(prev => [payload.new as Task, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setTasks(prev => prev.map(t => t.id === payload.new.id ? payload.new as Task : t));
        } else if (payload.eventType === 'DELETE') {
          setTasks(prev => prev.filter(t => t.id !== payload.old.id));
        }
      })
      .subscribe();

    const sessionsChannel = supabase
      .channel('collaboration_sessions_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'collaboration_sessions' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setSessions(prev => [payload.new as CollaborationSession, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setSessions(prev => prev.map(s => s.id === payload.new.id ? payload.new as CollaborationSession : s));
        } else if (payload.eventType === 'DELETE') {
          setSessions(prev => prev.filter(s => s.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(projectsChannel);
      supabase.removeChannel(tasksChannel);
      supabase.removeChannel(sessionsChannel);
    };
  }, []);

  const fetchCollaborationData = async () => {
    try {
      setLoading(true);
      
      // Fetch real data from database
      const [projectsRes, tasksRes, sessionsRes, messagesRes] = await Promise.all([
        supabase.from('projects').select('*').order('created_at', { ascending: false }),
        supabase.from('tasks').select('*').order('created_at', { ascending: false }),
        supabase.from('collaboration_sessions').select('*').order('created_at', { ascending: false }),
        supabase.from('collaboration_messages').select('*').order('created_at', { ascending: false }).limit(50)
      ]);

      if (projectsRes.error) throw projectsRes.error;
      if (tasksRes.error) throw tasksRes.error;
      if (sessionsRes.error) throw sessionsRes.error;
      if (messagesRes.error) throw messagesRes.error;

      // Use real data from database
      setProjects((projectsRes.data || []).map(p => ({
        ...p,
        status: p.status as Project['status']
      })));
      setTasks((tasksRes.data || []).map(t => ({
        ...t,
        status: t.status as Task['status'],
        priority: t.priority as Task['priority'],
        completed_at: null
      })));
      setSessions(sessionsRes.data || []);
      setMessages(messagesRes.data?.length ? messagesRes.data.map(m => ({
        ...m,
        message_type: m.message_type as CollaborationMessage['message_type']
      })) : []);
    } catch (error) {
      console.error('Error fetching collaboration data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch collaboration data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createProject = async (projectData: Partial<Project>) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .insert({
          name: projectData.name || '',
          description: projectData.description || null,
          status: projectData.status || 'planned',
          start_date: projectData.start_date || null,
          end_date: projectData.end_date || null,
          budget: projectData.budget || null,
          spent_amount: 0,
          customer_id: projectData.customer_id || null,
          manager_id: (await supabase.auth.getUser()).data.user?.id || '',
          project_manager: projectData.project_manager || null,
          team_size: projectData.team_size || null,
          priority: projectData.priority || 'medium',
          workspace_id: projectData.workspace_id || 'default-workspace'
        })
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Project created successfully",
      });
    } catch (error) {
      console.error('Error creating project:', error);
      toast({
        title: "Error",
        description: "Failed to create project",
        variant: "destructive"
      });
    }
  };

  const createTask = async (taskData: Partial<Task>) => {
    try {
      const { data, error } = await supabase
        .from('tasks')
        .insert({
          title: taskData.title || '',
          description: taskData.description || null,
          status: taskData.status || 'pending',
          priority: taskData.priority || 'medium',
          assigned_to: taskData.assigned_to || null,
          created_by: (await supabase.auth.getUser()).data.user?.id || '',
          due_date: taskData.due_date || null,
          workspace_id: taskData.workspace_id || 'default-workspace'
        })
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Task created successfully",
      });
    } catch (error) {
      console.error('Error creating task:', error);
      toast({
        title: "Error",
        description: "Failed to create task",
        variant: "destructive"
      });
    }
  };

  const updateTaskStatus = async (taskId: string, status: Task['status']) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ 
          status,
          completed_at: status === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', taskId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Task status updated",
      });
    } catch (error) {
      console.error('Error updating task status:', error);
      toast({
        title: "Error",
        description: "Failed to update task status",
        variant: "destructive"
      });
    }
  };

  const startCollaborationSession = async (sessionData: Partial<CollaborationSession>) => {
    try {
      const { data, error } = await supabase
        .from('collaboration_sessions')
        .insert({
          session_name: sessionData.session_name || '',
          session_type: sessionData.session_type || 'meeting',
          created_by: (await supabase.auth.getUser()).data.user?.id || '',
          participants: sessionData.participants || [],
          session_data: sessionData.session_data || {},
          is_active: true,
          started_at: new Date().toISOString(),
          workspace_id: sessionData.workspace_id || 'default-workspace'
        })
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Collaboration session started",
      });
    } catch (error) {
      console.error('Error starting session:', error);
      toast({
        title: "Error",
        description: "Failed to start session",
        variant: "destructive"
      });
    }
  };

  // Calculate productivity metrics
  const getProductivityMetrics = () => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const overdueTasks = tasks.filter(t => 
      t.due_date && new Date(t.due_date) < new Date() && t.status !== 'completed'
    ).length;
    
    const activeProjects = projects.filter(p => p.status === 'in_progress').length;
    const activeSessions = sessions.filter(s => s.is_active).length;
    
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    return {
      totalTasks,
      completedTasks,
      inProgressTasks,
      overdueTasks,
      activeProjects,
      activeSessions,
      completionRate,
      productivity: Math.max(0, 100 - (overdueTasks * 10)) // Sample productivity calculation
    };
  };

  return {
    projects,
    tasks,
    sessions,
    messages,
    loading,
    createProject,
    createTask,
    updateTaskStatus,
    startCollaborationSession,
    getProductivityMetrics,
    refetch: fetchCollaborationData
  };
};