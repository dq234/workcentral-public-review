import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface WorkflowExecution {
  id: string;
  workflow_id: string;
  status: 'pending' | 'running' | 'completed' | 'failed' | 'paused';
  trigger_data: any;
  results?: any[];
  started_at: string;
  completed_at?: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}

interface AutomationWorkflow {
  id: string;
  name: string;
  description?: string;
  trigger_type: string;
  steps?: any[];
  is_active: boolean;
  execution_count?: number;
  success_rate?: number;
}

export const useAdvancedAutomation = () => {
  const [executions, setExecutions] = useState<WorkflowExecution[]>([]);
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  const executeWorkflow = useCallback(async (
    workflowId: string,
    triggerData: any,
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ) => {
    if (!user) {
      toast.error('Authentication required');
      return null;
    }

    setIsExecuting(true);
    
    try {
      console.log('Executing workflow:', workflowId);
      
      const { data, error } = await supabase.functions.invoke('ai-automation-engine', {
        body: {
          workflowId,
          triggerData,
          userId: user.id,
          priority
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.success) {
        throw new Error(data.error || 'Workflow execution failed');
      }

      const execution: WorkflowExecution = {
        id: data.executionId,
        workflow_id: workflowId,
        status: data.status,
        trigger_data: triggerData,
        results: data.results,
        started_at: data.timestamp,
        priority
      };

      setExecutions(prev => [execution, ...prev.slice(0, 49)]);
      
      toast.success(`Workflow ${data.status}`, {
        description: `Execution ID: ${data.executionId}`
      });
      
      return execution;
    } catch (error: any) {
      console.error('Error executing workflow:', error);
      toast.error(error.message || 'Failed to execute workflow');
      return null;
    } finally {
      setIsExecuting(false);
    }
  }, [user]);

  const createWorkflow = useCallback(async (workflowData: {
    name: string;
    description: string;
    trigger_type: string;
    steps: any[];
  }) => {
    if (!user) {
      toast.error('Authentication required');
      return null;
    }

    try {
      const { data, error } = await supabase
        .from('automation_workflows')
        .insert({
          ...workflowData,
          created_by: user.id,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      setWorkflows(prev => [data as AutomationWorkflow, ...prev]);
      toast.success('Workflow created successfully');
      return data as AutomationWorkflow;
    } catch (error: any) {
      console.error('Error creating workflow:', error);
      toast.error(error.message || 'Failed to create workflow');
      return null;
    }
  }, [user]);

  const updateWorkflow = useCallback(async (
    workflowId: string,
    updates: Partial<AutomationWorkflow>
  ) => {
    try {
      const { data, error } = await supabase
        .from('automation_workflows')
        .update(updates)
        .eq('id', workflowId)
        .select()
        .single();

      if (error) throw error;

      setWorkflows(prev => prev.map(w => 
        w.id === workflowId ? { ...w, ...data } : w
      ));
      
      toast.success('Workflow updated successfully');
      return data;
    } catch (error: any) {
      console.error('Error updating workflow:', error);
      toast.error(error.message || 'Failed to update workflow');
      return null;
    }
  }, []);

  const pauseWorkflow = useCallback(async (workflowId: string) => {
    return updateWorkflow(workflowId, { is_active: false });
  }, [updateWorkflow]);

  const resumeWorkflow = useCallback(async (workflowId: string) => {
    return updateWorkflow(workflowId, { is_active: true });
  }, [updateWorkflow]);

  const deleteWorkflow = useCallback(async (workflowId: string) => {
    try {
      const { error } = await supabase
        .from('automation_workflows')
        .delete()
        .eq('id', workflowId);

      if (error) throw error;

      setWorkflows(prev => prev.filter(w => w.id !== workflowId));
      toast.success('Workflow deleted successfully');
      return true;
    } catch (error: any) {
      console.error('Error deleting workflow:', error);
      toast.error(error.message || 'Failed to delete workflow');
      return false;
    }
  }, []);

  const getWorkflowExecutions = useCallback(async (workflowId?: string) => {
    setIsLoading(true);
    
    try {
      let query = supabase
        .from('workflow_executions')
        .select('*')
        .order('started_at', { ascending: false })
        .limit(50);

      if (workflowId) {
        query = query.eq('workflow_id', workflowId);
      }

      const { data, error } = await query;
      
      if (error) throw error;

      setExecutions((data || []).map(item => ({
        ...item,
        results: item.execution_log || [],
        priority: 'medium' as const
      } as WorkflowExecution)));
      return data;
    } catch (error: any) {
      console.error('Error fetching executions:', error);
      toast.error(error.message || 'Failed to fetch executions');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getWorkflows = useCallback(async () => {
    setIsLoading(true);
    
    try {
      const { data, error } = await supabase
        .from('automation_workflows')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setWorkflows((data || []).map(item => ({
        ...item,
        steps: item.actions || [],
        execution_count: item.run_count || 0
      } as AutomationWorkflow)));
      return data;
    } catch (error: any) {
      console.error('Error fetching workflows:', error);
      toast.error(error.message || 'Failed to fetch workflows');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getWorkflowAnalytics = useCallback(async (workflowId: string) => {
    try {
      const { data, error } = await supabase
        .from('workflow_executions')
        .select('status, started_at, completed_at')
        .eq('workflow_id', workflowId);

      if (error) throw error;

      const total = data.length;
      const successful = data.filter(e => e.status === 'completed').length;
      const failed = data.filter(e => e.status === 'failed').length;
      const successRate = total > 0 ? (successful / total) * 100 : 0;

      const avgExecutionTime = data
        .filter(e => e.completed_at)
        .reduce((sum, e) => {
          const start = new Date(e.started_at).getTime();
          const end = new Date(e.completed_at!).getTime();
          return sum + (end - start);
        }, 0) / Math.max(successful, 1);

      return {
        totalExecutions: total,
        successfulExecutions: successful,
        failedExecutions: failed,
        successRate: Math.round(successRate),
        avgExecutionTime: Math.round(avgExecutionTime / 1000), // Convert to seconds
        recentExecutions: data.slice(0, 10)
      };
    } catch (error: any) {
      console.error('Error fetching workflow analytics:', error);
      return null;
    }
  }, []);

  const triggerWorkflowByEvent = useCallback(async (
    eventType: string,
    eventData: any
  ) => {
    try {
      // Find workflows that match this trigger
      const { data: matchingWorkflows } = await supabase
        .from('automation_workflows')
        .select('id, name')
        .eq('trigger_type', eventType)
        .eq('is_active', true);

      if (!matchingWorkflows || matchingWorkflows.length === 0) {
        console.log('No matching workflows found for event:', eventType);
        return [];
      }

      const executions = [];
      
      for (const workflow of matchingWorkflows) {
        const execution = await executeWorkflow(workflow.id, eventData, 'medium');
        if (execution) {
          executions.push(execution);
        }
      }

      return executions;
    } catch (error: any) {
      console.error('Error triggering workflows by event:', error);
      return [];
    }
  }, [executeWorkflow]);

  return {
    executions,
    workflows,
    isExecuting,
    isLoading,
    executeWorkflow,
    createWorkflow,
    updateWorkflow,
    pauseWorkflow,
    resumeWorkflow,
    deleteWorkflow,
    getWorkflowExecutions,
    getWorkflows,
    getWorkflowAnalytics,
    triggerWorkflowByEvent
  };
};