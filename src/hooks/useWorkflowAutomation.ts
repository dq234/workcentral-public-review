
import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { useChatAnalytics } from './useChatAnalytics';

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  active: boolean;
  created_at: string;
  executions?: number;
}

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'condition' | 'action';
  config: Record<string, any>;
}

export const useWorkflowAutomation = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: 'welcome_flow',
      name: 'Welcome New Users',
      description: 'Automatically welcome new users and offer assistance',
      steps: [
        {
          id: 'trigger_1',
          type: 'trigger',
          config: { triggerType: 'keyword', keywords: 'hello, hi, help' }
        },
        {
          id: 'action_1',
          type: 'action',
          config: { 
            actionType: 'send_message',
            message: 'Welcome! I\'m here to help you. What can I assist you with today?'
          }
        }
      ],
      active: true,
      created_at: new Date().toISOString(),
      executions: 15
    },
    {
      id: 'escalation_flow',
      name: 'Complex Query Escalation',
      description: 'Escalate complex queries to human agents',
      steps: [
        {
          id: 'trigger_2',
          type: 'trigger',
          config: { triggerType: 'sentiment', sentiment: 'negative' }
        },
        {
          id: 'action_2',
          type: 'action',
          config: { actionType: 'escalate' }
        }
      ],
      active: true,
      created_at: new Date().toISOString(),
      executions: 8
    }
  ]);

  const [activeWorkflows, setActiveWorkflows] = useState<string[]>(['welcome_flow', 'escalation_flow']);
  const [isLoading, setIsLoading] = useState(false);

  const { trackChatEvent } = useChatAnalytics();

  const createWorkflow = useCallback(async (workflow: Workflow) => {
    setIsLoading(true);
    
    try {
      console.log('Creating workflow:', workflow);
      
      // In production, this would save to database
      setWorkflows(prev => {
        const existing = prev.find(w => w.id === workflow.id);
        if (existing) {
          return prev.map(w => w.id === workflow.id ? workflow : w);
        }
        return [...prev, workflow];
      });

      if (workflow.active) {
        setActiveWorkflows(prev => 
          prev.includes(workflow.id) ? prev : [...prev, workflow.id]
        );
      }

      // Track workflow creation
      await trackChatEvent('workflow_created', {
        workflowId: workflow.id,
        workflowName: workflow.name,
        stepCount: workflow.steps.length
      });

      toast.success('Workflow created successfully', {
        description: `"${workflow.name}" is now available`
      });

    } catch (error) {
      console.error('Error creating workflow:', error);
      toast.error('Failed to create workflow');
    } finally {
      setIsLoading(false);
    }
  }, [trackChatEvent]);

  const updateWorkflow = useCallback(async (workflow: Workflow) => {
    setIsLoading(true);
    
    try {
      console.log('Updating workflow:', workflow);
      
      // In production, this would update in database
      setWorkflows(prev => prev.map(w => w.id === workflow.id ? workflow : w));

      if (workflow.active) {
        setActiveWorkflows(prev => 
          prev.includes(workflow.id) ? prev : [...prev, workflow.id]
        );
      } else {
        setActiveWorkflows(prev => prev.filter(id => id !== workflow.id));
      }

      // Track workflow update
      await trackChatEvent('workflow_updated', {
        workflowId: workflow.id,
        workflowName: workflow.name,
        stepCount: workflow.steps.length
      });

      toast.success('Workflow updated successfully', {
        description: `"${workflow.name}" has been saved`
      });

    } catch (error) {
      console.error('Error updating workflow:', error);
      toast.error('Failed to update workflow');
    } finally {
      setIsLoading(false);
    }
  }, [trackChatEvent]);

  const executeWorkflow = useCallback(async (workflowId: string) => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (!workflow) return;

    setIsLoading(true);
    
    try {
      console.log('Executing workflow:', workflow.name);
      
      // Simulate workflow execution
      for (const step of workflow.steps) {
        if (step.type === 'action') {
          switch (step.config.actionType) {
            case 'send_message':
              console.log('Sending automated message:', step.config.message);
              break;
            case 'escalate':
              console.log('Escalating to human agent');
              break;
            case 'webhook':
              console.log('Calling webhook:', step.config.webhookUrl);
              break;
          }
        }
      }

      // Update execution count
      setWorkflows(prev => prev.map(w => 
        w.id === workflowId 
          ? { ...w, executions: (w.executions || 0) + 1 }
          : w
      ));

      // Track workflow execution
      await trackChatEvent('workflow_executed', {
        workflowId,
        workflowName: workflow.name,
        stepCount: workflow.steps.length
      });

      toast.success('Workflow executed successfully', {
        description: `"${workflow.name}" completed`
      });

    } catch (error) {
      console.error('Error executing workflow:', error);
      toast.error('Failed to execute workflow');
    } finally {
      setIsLoading(false);
    }
  }, [workflows, trackChatEvent]);

  const toggleWorkflow = useCallback(async (workflowId: string) => {
    const isActive = activeWorkflows.includes(workflowId);
    
    try {
      if (isActive) {
        setActiveWorkflows(prev => prev.filter(id => id !== workflowId));
        toast.info('Workflow deactivated');
      } else {
        setActiveWorkflows(prev => [...prev, workflowId]);
        toast.success('Workflow activated');
      }

      // Update workflow active status
      setWorkflows(prev => prev.map(w => 
        w.id === workflowId ? { ...w, active: !isActive } : w
      ));

      // Track workflow toggle
      await trackChatEvent('workflow_toggled', {
        workflowId,
        newStatus: !isActive ? 'active' : 'inactive'
      });

    } catch (error) {
      console.error('Error toggling workflow:', error);
      toast.error('Failed to update workflow status');
    }
  }, [activeWorkflows, trackChatEvent]);

  const deleteWorkflow = useCallback(async (workflowId: string) => {
    const workflow = workflows.find(w => w.id === workflowId);
    if (!workflow) return;

    try {
      setWorkflows(prev => prev.filter(w => w.id !== workflowId));
      setActiveWorkflows(prev => prev.filter(id => id !== workflowId));

      // Track workflow deletion
      await trackChatEvent('workflow_deleted', {
        workflowId,
        workflowName: workflow.name
      });

      toast.success('Workflow deleted', {
        description: `"${workflow.name}" has been removed`
      });

    } catch (error) {
      console.error('Error deleting workflow:', error);
      toast.error('Failed to delete workflow');
    }
  }, [workflows, trackChatEvent]);

  const checkWorkflowTriggers = useCallback(async (message: string, context: any) => {
    const triggeredWorkflows = workflows.filter(workflow => {
      if (!activeWorkflows.includes(workflow.id)) return false;

      return workflow.steps.some(step => {
        if (step.type !== 'trigger') return false;

        switch (step.config.triggerType) {
          case 'keyword':
            const keywords = step.config.keywords?.split(',').map((k: string) => k.trim().toLowerCase());
            return keywords?.some((keyword: string) => 
              message.toLowerCase().includes(keyword)
            );
          
          case 'sentiment':
            // In production, this would use sentiment analysis
            return context.sentiment === step.config.sentiment;
            
          default:
            return false;
        }
      });
    });

    // Execute triggered workflows
    for (const workflow of triggeredWorkflows) {
      await executeWorkflow(workflow.id);
    }

    return triggeredWorkflows;
  }, [workflows, activeWorkflows, executeWorkflow]);

  return {
    workflows,
    activeWorkflows,
    isLoading,
    createWorkflow,
    updateWorkflow,
    executeWorkflow,
    toggleWorkflow,
    deleteWorkflow,
    checkWorkflowTriggers
  };
};
