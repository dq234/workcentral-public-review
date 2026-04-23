import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Zap, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  PlayCircle, 
  PauseCircle,
  Activity,
  TrendingUp,
  Users,
  Target
} from 'lucide-react';
import { useAdvancedAutomation } from '@/hooks/useAdvancedAutomation';
import { useRealTimeSystemHealth } from '@/hooks/useRealTimeSystemHealth';
import { cn } from '@/lib/utils';

interface RealTimeAutomationDashboardProps {
  className?: string;
}

const RealTimeAutomationDashboard: React.FC<RealTimeAutomationDashboardProps> = ({ className }) => {
  const { executions, workflows, isExecuting, getWorkflowAnalytics } = useAdvancedAutomation();
  const { health: systemHealth, metrics, alerts, loading, error, refreshHealth, clearAlert, getHealthStatusColor } = useRealTimeSystemHealth();
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [workflowStats, setWorkflowStats] = useState<any>(null);

  // Real-time updates every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      // This would trigger real-time updates
      console.log('Real-time automation dashboard update');
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedWorkflow) {
      getWorkflowAnalytics(selectedWorkflow).then(setWorkflowStats);
    }
  }, [selectedWorkflow, getWorkflowAnalytics]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-500';
      case 'running': return 'text-blue-500';
      case 'failed': return 'text-red-500';
      case 'paused': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return CheckCircle;
      case 'running': return PlayCircle;
      case 'failed': return AlertCircle;
      case 'paused': return PauseCircle;
      default: return Clock;
    }
  };

  const activeExecutions = executions.filter(e => e.status === 'running');
  const recentExecutions = executions.slice(0, 10);

  return (
    <div className={cn("space-y-6", className)}>
      {/* Real-time Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Workflows</p>
                <p className="text-2xl font-bold">{workflows.filter(w => w.is_active).length}</p>
              </div>
              <Zap className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Running Now</p>
                <p className="text-2xl font-bold">{activeExecutions.length}</p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold">
                  {workflows.length > 0 
                    ? Math.round(workflows.reduce((sum, w) => sum + (w.success_rate || 0), 0) / workflows.length)
                    : 0}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">System Health</p>
                <p className="text-2xl font-bold">{systemHealth?.overall_status || 'Good'}</p>
              </div>
              <Target className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Executions */}
      {activeExecutions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-blue-500" />
              Active Executions
            </CardTitle>
            <CardDescription>
              Workflows currently running in real-time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {activeExecutions.map((execution) => {
                const workflow = workflows.find(w => w.id === execution.workflow_id);
                return (
                  <div key={execution.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="animate-pulse h-3 w-3 bg-blue-500 rounded-full" />
                      <div>
                        <p className="font-medium">{workflow?.name || 'Unknown Workflow'}</p>
                        <p className="text-sm text-muted-foreground">
                          Started {new Date(execution.started_at).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-blue-600">
                        Running
                      </Badge>
                      <div className="w-24">
                        <Progress value={65} className="h-2" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Executions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-gray-500" />
            Recent Executions
          </CardTitle>
          <CardDescription>
            Latest workflow executions and their status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {recentExecutions.map((execution) => {
              const workflow = workflows.find(w => w.id === execution.workflow_id);
              const StatusIcon = getStatusIcon(execution.status);
              
              return (
                <div key={execution.id} className="flex items-center justify-between p-2 hover:bg-muted/50 rounded">
                  <div className="flex items-center gap-3">
                    <StatusIcon className={cn("h-4 w-4", getStatusColor(execution.status))} />
                    <div>
                      <p className="text-sm font-medium">{workflow?.name || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(execution.started_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge 
                      variant={execution.status === 'completed' ? 'default' : 
                               execution.status === 'failed' ? 'destructive' : 'secondary'}
                    >
                      {execution.status}
                    </Badge>
                    {execution.completed_at && (
                      <span className="text-xs text-muted-foreground">
                        {Math.round((new Date(execution.completed_at).getTime() - 
                                   new Date(execution.started_at).getTime()) / 1000)}s
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Workflow Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Workflow Performance</CardTitle>
            <CardDescription>Select a workflow to view detailed analytics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {workflows.slice(0, 5).map((workflow) => (
                <Button
                  key={workflow.id}
                  variant={selectedWorkflow === workflow.id ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setSelectedWorkflow(workflow.id)}
                >
                  <div className="flex items-center justify-between w-full">
                    <span>{workflow.name}</span>
                    <Badge variant="outline">
                      {workflow.success_rate || 0}%
                    </Badge>
                  </div>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {workflowStats && (
          <Card>
            <CardHeader>
              <CardTitle>Detailed Analytics</CardTitle>
              <CardDescription>Performance metrics for selected workflow</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Executions</p>
                  <p className="text-2xl font-bold">{workflowStats.totalExecutions}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold">{workflowStats.successRate}%</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Avg Duration</p>
                  <p className="text-2xl font-bold">{workflowStats.avgExecutionTime}s</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Failed Runs</p>
                  <p className="text-2xl font-bold">{workflowStats.failedExecutions}</p>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-muted-foreground mb-2">Success Rate</p>
                <Progress value={workflowStats.successRate} className="h-3" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* System Alerts */}
      {alerts && alerts.length > 0 && (
        <Card className="border-orange-200 bg-orange-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700">
              <AlertCircle className="h-5 w-5" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {alerts.slice(0, 3).map((alert, index) => (
                <div key={index} className="flex items-center gap-2 p-2 bg-orange-100 rounded">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <span className="text-sm text-orange-800">{alert.message}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default RealTimeAutomationDashboard;