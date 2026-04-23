import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  action: () => Promise<void> | void;
  href?: string;
  requiredData?: Record<string, any>;
  status: 'pending' | 'completed' | 'skipped';
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'sales' | 'finance' | 'support' | 'hr' | 'project' | 'general';
  steps: WorkflowStep[];
  estimatedTime: string;
  departments: string[];
}

export const useWorkflowShortcuts = () => {
  const [activeWorkflows, setActiveWorkflows] = useState<Map<string, WorkflowTemplate>>(new Map());
  const [workflowData, setWorkflowData] = useState<Map<string, Record<string, any>>>(new Map());
  const navigate = useNavigate();

  // Predefined workflow templates
  const workflowTemplates = useMemo((): WorkflowTemplate[] => [
    {
      id: 'lead-to-customer',
      name: 'Lead to Customer Conversion',
      description: 'Complete process from lead generation to customer onboarding',
      category: 'sales',
      estimatedTime: '45-60 minutes',
      departments: ['Sales', 'Finance', 'Legal'],
      steps: [
        {
          id: 'qualify-lead',
          title: 'Qualify Lead',
          description: 'Review and qualify the incoming lead',
          action: () => navigate('/internal/crm'),
          href: '/internal/crm',
          status: 'pending'
        },
        {
          id: 'schedule-meeting',
          title: 'Schedule Discovery Meeting',
          description: 'Book initial consultation with prospect',
          action: async () => {
            toast.success('Meeting scheduled');
            // Integration with calendar would go here
          },
          status: 'pending'
        },
        {
          id: 'create-proposal',
          title: 'Generate Proposal',
          description: 'Create customized proposal based on needs',
          action: () => navigate('/internal/sales'),
          href: '/internal/sales',
          status: 'pending'
        },
        {
          id: 'legal-review',
          title: 'Legal Review',
          description: 'Have contract reviewed by legal team',
          action: () => navigate('/compliance'),
          href: '/compliance',
          status: 'pending'
        },
        {
          id: 'finalize-contract',
          title: 'Finalize Contract',
          description: 'Complete contract negotiation and signing',
          action: async () => {
            toast.success('Contract finalized');
          },
          status: 'pending'
        },
        {
          id: 'setup-billing',
          title: 'Setup Billing',
          description: 'Configure customer billing and payment',
          action: () => navigate('/internal/finance'),
          href: '/internal/finance',
          status: 'pending'
        },
        {
          id: 'customer-onboarding',
          title: 'Customer Onboarding',
          description: 'Complete customer onboarding process',
          action: () => navigate('/internal/support'),
          href: '/internal/support',
          status: 'pending'
        }
      ]
    },
    {
      id: 'invoice-to-payment',
      name: 'Invoice to Payment Process',
      description: 'End-to-end invoicing and payment collection workflow',
      category: 'finance',
      estimatedTime: '20-30 minutes',
      departments: ['Finance', 'Sales'],
      steps: [
        {
          id: 'create-invoice',
          title: 'Create Invoice',
          description: 'Generate invoice from approved proposal',
          action: () => navigate('/internal/finance'),
          href: '/internal/finance',
          status: 'pending'
        },
        {
          id: 'review-approval',
          title: 'Review & Approval',
          description: 'Get manager approval for invoice',
          action: async () => {
            toast.success('Invoice approved');
          },
          status: 'pending'
        },
        {
          id: 'send-invoice',
          title: 'Send to Customer',
          description: 'Email invoice to customer',
          action: async () => {
            toast.success('Invoice sent');
          },
          status: 'pending'
        },
        {
          id: 'track-payment',
          title: 'Track Payment',
          description: 'Monitor payment status and follow up',
          action: () => navigate('/internal/finance'),
          href: '/internal/finance',
          status: 'pending'
        },
        {
          id: 'reconcile-payment',
          title: 'Reconcile Payment',
          description: 'Match payment with bank records',
          action: async () => {
            toast.success('Payment reconciled');
          },
          status: 'pending'
        }
      ]
    },
    {
      id: 'ticket-to-resolution',
      name: 'Support Ticket Resolution',
      description: 'Complete customer support ticket lifecycle',
      category: 'support',
      estimatedTime: '15-45 minutes',
      departments: ['Support', 'Technical'],
      steps: [
        {
          id: 'triage-ticket',
          title: 'Triage Ticket',
          description: 'Assess ticket priority and assign',
          action: () => navigate('/internal/support'),
          href: '/internal/support',
          status: 'pending'
        },
        {
          id: 'investigate-issue',
          title: 'Investigate Issue',
          description: 'Research and diagnose the problem',
          action: async () => {
            toast.success('Investigation complete');
          },
          status: 'pending'
        },
        {
          id: 'provide-solution',
          title: 'Provide Solution',
          description: 'Implement solution and respond to customer',
          action: async () => {
            toast.success('Solution provided');
          },
          status: 'pending'
        },
        {
          id: 'follow-up',
          title: 'Follow Up',
          description: 'Confirm issue resolution with customer',
          action: async () => {
            toast.success('Follow-up sent');
          },
          status: 'pending'
        },
        {
          id: 'close-ticket',
          title: 'Close Ticket',
          description: 'Mark ticket as resolved and archive',
          action: async () => {
            toast.success('Ticket closed');
          },
          status: 'pending'
        }
      ]
    },
    {
      id: 'employee-onboarding',
      name: 'Employee Onboarding',
      description: 'Complete new employee onboarding process',
      category: 'hr',
      estimatedTime: '2-3 hours',
      departments: ['HR', 'IT', 'Legal'],
      steps: [
        {
          id: 'prepare-documents',
          title: 'Prepare Documents',
          description: 'Generate employment contract and documents',
          action: () => navigate('/people'),
          href: '/people',
          status: 'pending'
        },
        {
          id: 'setup-workspace',
          title: 'Setup Workspace',
          description: 'Prepare desk and equipment',
          action: async () => {
            toast.success('Workspace prepared');
          },
          status: 'pending'
        },
        {
          id: 'create-accounts',
          title: 'Create IT Accounts',
          description: 'Setup email and system access',
          action: () => navigate('/internal/users'),
          href: '/internal/users',
          status: 'pending'
        },
        {
          id: 'orientation-session',
          title: 'Orientation Session',
          description: 'Conduct company orientation',
          action: async () => {
            toast.success('Orientation completed');
          },
          status: 'pending'
        },
        {
          id: 'training-schedule',
          title: 'Schedule Training',
          description: 'Assign role-specific training',
          action: () => navigate('/hq/lms'),
          href: '/hq/lms',
          status: 'pending'
        },
        {
          id: 'buddy-assignment',
          title: 'Assign Buddy',
          description: 'Pair with experienced team member',
          action: async () => {
            toast.success('Buddy assigned');
          },
          status: 'pending'
        }
      ]
    },
    {
      id: 'project-launch',
      name: 'Project Launch Workflow',
      description: 'Complete project initiation and setup process',
      category: 'project',
      estimatedTime: '1-2 hours',
      departments: ['Management', 'Teams'],
      steps: [
        {
          id: 'define-scope',
          title: 'Define Project Scope',
          description: 'Create project charter and objectives',
          action: () => navigate('/internal/projects'),
          href: '/internal/projects',
          status: 'pending'
        },
        {
          id: 'assemble-team',
          title: 'Assemble Team',
          description: 'Identify and assign team members',
          action: () => navigate('/internal/teams'),
          href: '/internal/teams',
          status: 'pending'
        },
        {
          id: 'setup-tools',
          title: 'Setup Project Tools',
          description: 'Configure project management tools',
          action: () => navigate('/internal/collaboration'),
          href: '/internal/collaboration',
          status: 'pending'
        },
        {
          id: 'kickoff-meeting',
          title: 'Kickoff Meeting',
          description: 'Conduct project kickoff session',
          action: async () => {
            toast.success('Kickoff meeting scheduled');
          },
          status: 'pending'
        },
        {
          id: 'milestone-planning',
          title: 'Plan Milestones',
          description: 'Define project milestones and deadlines',
          action: async () => {
            toast.success('Milestones planned');
          },
          status: 'pending'
        }
      ]
    }
  ], [navigate]);

  // Start a workflow
  const startWorkflow = useCallback((templateId: string, initialData?: Record<string, any>) => {
    const template = workflowTemplates.find(t => t.id === templateId);
    if (!template) return null;

    const workflow = {
      ...template,
      steps: template.steps.map(step => ({ ...step, status: 'pending' as const }))
    };

    setActiveWorkflows(prev => new Map(prev).set(templateId, workflow));
    if (initialData) {
      setWorkflowData(prev => new Map(prev).set(templateId, initialData));
    }

    toast.success(`Started workflow: ${workflow.name}`);
    return workflow;
  }, [workflowTemplates]);

  // Complete a workflow step
  const completeStep = useCallback(async (workflowId: string, stepId: string) => {
    const workflow = activeWorkflows.get(workflowId);
    if (!workflow) return;

    const step = workflow.steps.find(s => s.id === stepId);
    if (!step) return;

    try {
      if (step.action) {
        await step.action();
      }

      // Update step status
      const updatedWorkflow = {
        ...workflow,
        steps: workflow.steps.map(s => 
          s.id === stepId ? { ...s, status: 'completed' as const } : s
        )
      };

      setActiveWorkflows(prev => new Map(prev).set(workflowId, updatedWorkflow));
      
      // Check if workflow is complete
      const allCompleted = updatedWorkflow.steps.every(s => s.status === 'completed');
      if (allCompleted) {
        toast.success(`Workflow completed: ${workflow.name}`);
        // Auto-remove completed workflow after 30 seconds
        setTimeout(() => {
          setActiveWorkflows(prev => {
            const newMap = new Map(prev);
            newMap.delete(workflowId);
            return newMap;
          });
        }, 30000);
      }

      // Track workflow progress
      await supabase.from('analytics_events').insert({
        event_type: 'workflow_step_completed',
        event_data: {
          workflow_id: workflowId,
          step_id: stepId,
          step_title: step.title
        }
      });

    } catch (error) {
      console.error('Error completing workflow step:', error);
      toast.error('Failed to complete step');
    }
  }, [activeWorkflows]);

  // Skip a workflow step
  const skipStep = useCallback((workflowId: string, stepId: string) => {
    const workflow = activeWorkflows.get(workflowId);
    if (!workflow) return;

    const updatedWorkflow = {
      ...workflow,
      steps: workflow.steps.map(s => 
        s.id === stepId ? { ...s, status: 'skipped' as const } : s
      )
    };

    setActiveWorkflows(prev => new Map(prev).set(workflowId, updatedWorkflow));
    toast.info(`Skipped step: ${workflow.steps.find(s => s.id === stepId)?.title}`);
  }, [activeWorkflows]);

  // Cancel a workflow
  const cancelWorkflow = useCallback((workflowId: string) => {
    const workflow = activeWorkflows.get(workflowId);
    if (!workflow) return;

    setActiveWorkflows(prev => {
      const newMap = new Map(prev);
      newMap.delete(workflowId);
      return newMap;
    });
    setWorkflowData(prev => {
      const newMap = new Map(prev);
      newMap.delete(workflowId);
      return newMap;
    });

    toast.info(`Cancelled workflow: ${workflow.name}`);
  }, [activeWorkflows]);

  // Get suggested workflows based on context
  const getSuggestedWorkflows = useCallback((
    currentPath: string,
    userRole: string,
    recentActivity: any[]
  ): WorkflowTemplate[] => {
    const suggestions = workflowTemplates.filter(template => {
      // Filter by user role and current context
      if (currentPath.includes('/crm') || currentPath.includes('/sales')) {
        return template.category === 'sales';
      }
      if (currentPath.includes('/finance')) {
        return template.category === 'finance';
      }
      if (currentPath.includes('/support')) {
        return template.category === 'support';
      }
      if (currentPath.includes('/people') || currentPath.includes('/hr')) {
        return template.category === 'hr';
      }
      if (currentPath.includes('/projects')) {
        return template.category === 'project';
      }
      
      // Default suggestions for admins and managers
      if (userRole === 'admin' || userRole === 'super_admin' || userRole === 'manager') {
        return true;
      }
      
      return false;
    });

    return suggestions.slice(0, 3);
  }, [workflowTemplates]);

  return {
    workflowTemplates,
    activeWorkflows: Array.from(activeWorkflows.values()),
    startWorkflow,
    completeStep,
    skipStep,
    cancelWorkflow,
    getSuggestedWorkflows,
    workflowData: workflowData
  };
};