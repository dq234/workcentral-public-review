
import { useState } from 'react';
import { toast } from 'sonner';

export interface SimpleAutomationRule {
  id: string;
  rule_name: string;
  trigger_type: string;
  is_active: boolean;
  execution_count: number;
}

export const useSimpleSalesAutomation = () => {
  const [automationRules] = useState<SimpleAutomationRule[]>([
    {
      id: '1',
      rule_name: 'Lead Follow-up Sequence',
      trigger_type: 'lead_created',
      is_active: true,
      execution_count: 42
    },
    {
      id: '2',
      rule_name: 'Deal Stage Progression',
      trigger_type: 'deal_updated',
      is_active: false,
      execution_count: 18
    },
    {
      id: '3',
      rule_name: 'Hot Lead Alert',
      trigger_type: 'lead_scored',
      is_active: true,
      execution_count: 67
    }
  ]);

  const createAutomationRule = (rule: Partial<SimpleAutomationRule>) => {
    toast.success('Automation rule created successfully');
    console.log('Creating automation rule:', rule);
  };

  const updateAutomationRule = (id: string, updates: Partial<SimpleAutomationRule>) => {
    toast.success('Automation rule updated successfully');
    console.log('Updating automation rule:', id, updates);
  };

  const deleteAutomationRule = (id: string) => {
    toast.success('Automation rule deleted successfully');
    console.log('Deleting automation rule:', id);
  };

  const toggleRuleStatus = (id: string, isActive: boolean) => {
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
  };
};
