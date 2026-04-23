
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Play, Pause, Settings } from 'lucide-react';
import { useSimpleSalesAutomation } from '../hooks/useSimpleSalesAutomation';

const SimpleSalesAutomation: React.FC = () => {
  const {
    automationRules,
    loading,
    createAutomationRule,
    toggleRuleStatus
  } = useSimpleSalesAutomation();

  const handleCreateRule = () => {
    createAutomationRule({
      rule_name: 'New Automation Rule',
      trigger_type: 'manual',
      is_active: true,
      execution_count: 0
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Sales Automation</h2>
        <Button onClick={handleCreateRule}>
          <Plus className="w-4 h-4 mr-2" />
          New Rule
        </Button>
      </div>

      <div className="grid gap-4">
        {automationRules.map((rule) => (
          <Card key={rule.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg">{rule.rule_name}</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={rule.is_active ? 'default' : 'secondary'}>
                  {rule.is_active ? 'Active' : 'Inactive'}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleRuleStatus(rule.id, !rule.is_active)}
                >
                  {rule.is_active ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
                <Button variant="outline" size="sm">
                  <Settings className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground">
                <p>Trigger: {rule.trigger_type.replace('_', ' ')}</p>
                <p>Executed: {rule.execution_count} times</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default SimpleSalesAutomation;
