
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Play, Pause, Settings } from 'lucide-react';

const SalesAutomation: React.FC = () => {
  // No automation rules table yet — start empty
  const rules: { id: string; rule_name: string; trigger_type: string; is_active: boolean; execution_count: number }[] = [];

  const handleCreateRule = () => {
    console.log('Creating new automation rule');
  };

  const toggleRule = (ruleId: string, isActive: boolean) => {
    console.log(`Toggling rule ${ruleId} to ${isActive ? 'active' : 'inactive'}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Sales Automation</h2>
        <Button onClick={handleCreateRule}>
          <Plus className="w-4 h-4 mr-2" />
          New Rule
        </Button>
      </div>

      {rules.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center space-y-3">
              <p className="text-muted-foreground">No automation rules configured yet.</p>
              <Button onClick={handleCreateRule}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Rule
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
      <div className="grid gap-4">
        {rules.map((rule) => (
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
                  onClick={() => toggleRule(rule.id, !rule.is_active)}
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
      )}
    </div>
  );
};

export default SalesAutomation;
