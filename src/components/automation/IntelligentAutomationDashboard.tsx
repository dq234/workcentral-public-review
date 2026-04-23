
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Zap, 
  Play, 
  Pause, 
  Plus, 
  BarChart3, 
  CheckCircle, 
  XCircle, 
  Clock,
  Settings,
  TrendingUp,
  Bot,
  Lightbulb
} from 'lucide-react';
import { useIntelligentAutomation } from '@/hooks/useIntelligentAutomation';

export const IntelligentAutomationDashboard: React.FC = () => {
  const {
    rules,
    executions,
    isLoading,
    toggleRule,
    executeRule,
    getAutomationMetrics,
    analyzeAutomationOpportunities
  } = useIntelligentAutomation();

  const [selectedRule, setSelectedRule] = useState<string | null>(null);
  const [opportunities, setOpportunities] = useState<any[]>([]);

  const metrics = getAutomationMetrics();

  const handleAnalyzeOpportunities = async () => {
    const newOpportunities = await analyzeAutomationOpportunities();
    setOpportunities(newOpportunities);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'failed': return 'text-red-600';
      case 'executing': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'executing': return <Clock className="h-4 w-4 text-blue-600 animate-spin" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatExecutionTime = (date: Date) => {
    return new Intl.RelativeTimeFormat('en').format(
      Math.round((date.getTime() - Date.now()) / (1000 * 60 * 60)),
      'hour'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Bot className="h-6 w-6 text-blue-600" />
          Intelligent Automation
        </h2>
        <div className="flex gap-2">
          <Button 
            onClick={handleAnalyzeOpportunities}
            variant="outline"
            disabled={isLoading}
          >
            <Lightbulb className="h-4 w-4 mr-2" />
            Find Opportunities
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4 mr-2" />
            New Rule
          </Button>
        </div>
      </div>

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Rules</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.activeRules}</p>
              </div>
              <Zap className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Executions</p>
                <p className="text-2xl font-bold text-green-600">{metrics.totalExecutions}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-purple-600">
                  {(metrics.averageSuccessRate * 100).toFixed(1)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Executions</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.recentExecutions}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Rules</p>
                <p className="text-2xl font-bold text-gray-600">{metrics.totalRules}</p>
              </div>
              <Settings className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="rules">Automation Rules</TabsTrigger>
          <TabsTrigger value="executions">Recent Executions</TabsTrigger>
          <TabsTrigger value="opportunities">Opportunities</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <div className="grid gap-4">
            {rules.map((rule) => (
              <Card key={rule.id} className={`transition-all ${selectedRule === rule.id ? 'ring-2 ring-blue-500' : ''}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Switch 
                        checked={rule.isActive}
                        onCheckedChange={() => toggleRule(rule.id)}
                      />
                      <div>
                        <CardTitle className="text-lg">{rule.name}</CardTitle>
                        <p className="text-sm text-gray-600">{rule.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={rule.isActive ? 'default' : 'secondary'}>
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        size="sm"
                        onClick={() => executeRule(rule.id)}
                        disabled={!rule.isActive || isLoading}
                      >
                        <Play className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Executions</p>
                      <p className="font-semibold">{rule.executionCount}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Success Rate</p>
                      <div className="flex items-center gap-2">
                        <Progress value={rule.successRate * 100} className="flex-1 h-2" />
                        <span className="text-sm font-medium">{(rule.successRate * 100).toFixed(1)}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Last Executed</p>
                      <p className="font-semibold text-sm">
                        {rule.lastExecuted ? formatExecutionTime(rule.lastExecuted) : 'Never'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Trigger: {rule.trigger.type}</p>
                    <p className="text-sm text-gray-600">Actions: {rule.actions.length} steps</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="executions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Executions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {executions.slice(-10).reverse().map((execution) => {
                  const rule = rules.find(r => r.id === execution.ruleId);
                  return (
                    <div key={execution.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {getStatusIcon(execution.status)}
                        <div>
                          <p className="font-medium">{rule?.name || 'Unknown Rule'}</p>
                          <p className="text-sm text-gray-600">
                            {execution.triggeredAt.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={execution.status === 'completed' ? 'default' : execution.status === 'failed' ? 'destructive' : 'secondary'}>
                          {execution.status}
                        </Badge>
                        {execution.error && (
                          <p className="text-xs text-red-600 mt-1">{execution.error}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          {opportunities.length > 0 ? (
            <div className="grid gap-4">
              {opportunities.map((opportunity) => (
                <Card key={opportunity.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{opportunity.title}</CardTitle>
                      <Badge variant="outline">{opportunity.potential_impact} Impact</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">{opportunity.description}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-600">
                        Estimated savings: <span className="font-medium">{opportunity.estimated_time_savings}</span>
                      </p>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Create Rule
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <Lightbulb className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">
                  No automation opportunities found yet. 
                  <br />
                  Click "Find Opportunities" to analyze your data.
                </p>
                <Button 
                  onClick={handleAnalyzeOpportunities} 
                  className="mt-4"
                  disabled={isLoading}
                >
                  <Lightbulb className="h-4 w-4 mr-2" />
                  Analyze Now
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default IntelligentAutomationDashboard;
