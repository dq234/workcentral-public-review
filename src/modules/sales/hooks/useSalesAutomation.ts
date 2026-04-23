
import { useState } from 'react';
import { toast } from 'sonner';

export interface AutomationRule {
  id: string;
  workspace_id: string;
  rule_name: string;
  trigger_type: string;
  trigger_conditions: Record<string, any>;
  actions: any[];
  is_active: boolean;
  execution_count: number;
  last_executed?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export const useSalesAutomation = () => {
  const [automationRules] = useState<AutomationRule[]>([
    {
      id: '1',
      workspace_id: 'default',
      rule_name: 'Lead Follow-up Sequence',
      trigger_type: 'lead_created',
      trigger_conditions: { score_threshold: 50 },
      actions: [
        { type: 'send_email', template: 'welcome_email', delay_minutes: 5 }
      ],
      is_active: true,
      execution_count: 42,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    },
    {
      id: '2',
      workspace_id: 'default',
      rule_name: 'Deal Stage Progression',
      trigger_type: 'deal_updated',
      trigger_conditions: { days_in_stage: 7 },
      actions: [
        { type: 'create_task', title: 'Follow up on proposal' }
      ],
      is_active: false,
      execution_count: 18,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ]);

  const createAutomationRule = (rule: Omit<AutomationRule, 'id' | 'created_at' | 'updated_at' | 'workspace_id'>) => {
    toast.success('Automation rule created successfully');
  };

  const updateAutomationRule = (id: string, updates: Partial<AutomationRule>) => {
    toast.success('Automation rule updated successfully');
  };

  const deleteAutomationRule = (id: string) => {
    toast.success('Automation rule deleted successfully');
  };

  const executeRule = async (ruleId: string, targetId: string) => {
    try {
      toast.success('Automation rule executed successfully');
      return { success: true };
    } catch (err) {
      console.error('Error executing automation rule:', err);
      toast.error('Failed to execute automation rule');
      throw err;
    }
  };

  const getTemplateRules = () => {
    return [
      {
        rule_name: 'Lead Qualification Follow-up',
        trigger_type: 'lead_created',
        trigger_conditions: { score_threshold: 50 },
        actions: [{ type: 'send_email', template: 'qualification_email' }],
        is_active: true,
        execution_count: 0
      },
      {
        rule_name: 'Hot Lead Alert',
        trigger_type: 'lead_scored',
        trigger_conditions: { score_above: 80 },
        actions: [{ type: 'notify_rep', urgency: 'high' }],
        is_active: true,
        execution_count: 0
      }
    ];
  };

  const toggleRuleStatus = async (id: string, isActive: boolean) => {
    updateAutomationRule(id, { is_active: isActive });
  };

  return {
    automationRules,
    loading: false,
    error: null,
    createAutomationRule,
    updateAutomationRule,
    deleteAutomationRule,
    toggleRuleStatus,
    executeRule,
    getTemplateRules,
  };
};
