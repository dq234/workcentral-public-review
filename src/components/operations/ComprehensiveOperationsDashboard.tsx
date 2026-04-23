import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle,
  Clock,
  Cog,
  Database,
  FileCheck,
  GitBranch,
  Monitor,
  Play,
  Pause,
  Plus,
  RefreshCw,
  Server,
  Settings,
  TrendingUp,
  Users,
  Workflow,
  Zap,
  Shield,
  Target,
  Cpu,
  HardDrive,
  Network,
  AlertCircle,
  Timer,
  DollarSign
} from 'lucide-react';
import { useComprehensiveOperations } from '@/hooks/operations/useComprehensiveOperations';
import { cn } from '@/lib/utils';

interface ComprehensiveOperationsDashboardProps {
  workspaceId: string;
}

const ComprehensiveOperationsDashboard: React.FC<ComprehensiveOperationsDashboardProps> = ({
  workspaceId
}) => {
  const {
    loading,
    metrics,
    workflows,
    optimizations,
    systemHealth,
    resourceAllocation,
    alerts,
    compliance,
    createWorkflow,
    executeWorkflow,
    pauseWorkflow,
    activateWorkflow,
    analyzeProcess,
    checkSystemHealth,
    acknowledgeAlert,
    resolveAlert,
    runComplianceCheck,
    refreshMetrics
  } = useComprehensiveOperations(workspaceId);

  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [processToAnalyze, setProcessToAnalyze] = useState('');

  // Metrics Overview Component
  const MetricsOverview = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Automation Score</p>
              <p className="text-2xl font-bold text-primary">{metrics.automationScore}%</p>
              <Progress value={metrics.automationScore} className="mt-2" />
            </div>
            <Zap className="h-8 w-8 text-primary" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Process Efficiency</p>
              <p className="text-2xl font-bold text-success">{metrics.processEfficiency}%</p>
              <Progress value={metrics.processEfficiency} className="mt-2" />
            </div>
            <TrendingUp className="h-8 w-8 text-success" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">System Uptime</p>
              <p className="text-2xl font-bold text-success">{metrics.systemUptime}%</p>
              <Progress value={metrics.systemUptime} className="mt-2" />
            </div>
            <Monitor className="h-8 w-8 text-success" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Time Saved</p>
              <p className="text-2xl font-bold text-primary">{Math.round(metrics.timeSaved)}h</p>
              <p className="text-xs text-muted-foreground mt-1">This month</p>
            </div>
            <Timer className="h-8 w-8 text-primary" />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Workflow Management Component
  const WorkflowManagement = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Workflow Management</h3>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => refreshMetrics()}
            disabled={loading}
          >
            <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
            Refresh
          </Button>
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
            New Workflow
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id} className="relative">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">{workflow.name}</CardTitle>
                <Badge variant={
                  workflow.status === 'active' ? 'default' :
                  workflow.status === 'paused' ? 'secondary' :
                  workflow.status === 'error' ? 'destructive' : 'outline'
                }>
                  {workflow.status}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                {workflow.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Executions:</span>
                  <p className="font-medium">{workflow.executionCount}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Success Rate:</span>
                  <p className="font-medium">{Math.round(workflow.successRate)}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Avg Runtime:</span>
                  <p className="font-medium">{Math.round(workflow.averageRuntime)}s</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Category:</span>
                  <p className="font-medium capitalize">{workflow.category}</p>
                </div>
              </div>
              
              <div className="flex gap-2">
                {workflow.status === 'active' ? (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => pauseWorkflow(workflow.id)}
                    className="flex-1"
                  >
                    <Pause className="h-3 w-3 mr-1" />
                    Pause
                  </Button>
                ) : (
                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => activateWorkflow(workflow.id)}
                    className="flex-1"
                  >
                    <Play className="h-3 w-3 mr-1" />
                    Activate
                  </Button>
                )}
                <Button 
                  size="sm" 
                  onClick={() => executeWorkflow(workflow.id)}
                  className="flex-1"
                >
                  <Play className="h-3 w-3 mr-1" />
                  Run
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // System Health Component
  const SystemHealthMonitor = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">System Health</h3>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => checkSystemHealth()}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Check Health
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {systemHealth.map((system) => (
          <Card key={system.component}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">{system.component}</CardTitle>
                <Badge variant={
                  system.status === 'healthy' ? 'default' :
                  system.status === 'warning' ? 'secondary' :
                  system.status === 'critical' ? 'destructive' : 'outline'
                }>
                  {system.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Uptime</span>
                  <span className="font-medium">{system.uptime}%</span>
                </div>
                <Progress value={system.uptime} />
                
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Response Time</span>
                  <span className="font-medium">{system.responseTime}ms</span>
                </div>
                
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Error Rate</span>
                  <span className="font-medium">{system.errorRate}%</span>
                </div>
              </div>
              
              {system.issues && system.issues.length > 0 && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle className="text-xs">Issues Detected</AlertTitle>
                  <AlertDescription className="text-xs">
                    {system.issues.join(', ')}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // Process Optimization Component
  const ProcessOptimization = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Process Optimization</h3>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Enter process name..."
            value={processToAnalyze}
            onChange={(e) => setProcessToAnalyze(e.target.value)}
            className="px-3 py-1 border rounded text-sm"
          />
          <Button 
            size="sm"
            onClick={() => {
              if (processToAnalyze) {
                analyzeProcess(processToAnalyze);
                setProcessToAnalyze('');
              }
            }}
            disabled={!processToAnalyze || loading}
          >
            <BarChart3 className="h-4 w-4 mr-2" />
            Analyze
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {optimizations.map((optimization) => (
          <Card key={optimization.id}>
            <CardHeader>
              <CardTitle className="text-sm font-medium">{optimization.processName}</CardTitle>
              <CardDescription className="text-xs">Process Analysis Results</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Efficiency:</span>
                  <p className="font-medium">{Math.round(optimization.currentState.efficiency)}%</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Duration:</span>
                  <p className="font-medium">{optimization.currentState.duration}h</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Cost:</span>
                  <p className="font-medium">${optimization.currentState.cost.toLocaleString()}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Resources:</span>
                  <p className="font-medium">{optimization.currentState.resources} people</p>
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="text-xs font-medium">Recommendations:</h4>
                {optimization.recommendations.map((rec, index) => (
                  <div key={index} className="p-2 bg-muted/30 rounded text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="outline" className="text-xs px-1 py-0">
                        {rec.type}
                      </Badge>
                      <span className="font-medium text-success">
                        ${rec.savings.toLocaleString()} saved
                      </span>
                    </div>
                    <p className="text-muted-foreground">{rec.description}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant={rec.impact === 'high' ? 'default' : 'secondary'} className="text-xs px-1 py-0">
                        {rec.impact} impact
                      </Badge>
                      <Badge variant={rec.effort === 'low' ? 'default' : 'secondary'} className="text-xs px-1 py-0">
                        {rec.effort} effort
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // Alerts and Notifications Component
  const AlertsManagement = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Active Alerts</h3>
        <Badge variant="secondary">
          {alerts.filter(a => !a.resolved).length} active
        </Badge>
      </div>

      <div className="space-y-3">
        {alerts.filter(a => !a.resolved).map((alert) => (
          <Alert key={alert.id} className={cn(
            alert.severity === 'critical' && 'border-destructive',
            alert.severity === 'high' && 'border-warning',
            alert.severity === 'medium' && 'border-secondary'
          )}>
            <AlertTriangle className="h-4 w-4" />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <AlertTitle className="text-sm">{alert.title}</AlertTitle>
                <div className="flex gap-2">
                  <Badge variant={
                    alert.severity === 'critical' ? 'destructive' :
                    alert.severity === 'high' ? 'secondary' : 'outline'
                  }>
                    {alert.severity}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {alert.timestamp.toLocaleTimeString()}
                  </span>
                </div>
              </div>
              <AlertDescription className="text-xs mt-1">
                {alert.description}
              </AlertDescription>
              <div className="flex gap-2 mt-2">
                {!alert.acknowledged && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => acknowledgeAlert(alert.id)}
                  >
                    Acknowledge
                  </Button>
                )}
                <Button 
                  size="sm"
                  onClick={() => resolveAlert(alert.id)}
                >
                  Resolve
                </Button>
              </div>
            </div>
          </Alert>
        ))}
        
        {alerts.filter(a => !a.resolved).length === 0 && (
          <Card>
            <CardContent className="text-center py-8">
              <CheckCircle className="h-8 w-8 text-success mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No active alerts</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );

  // Resource Allocation Component
  const ResourceManagement = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Resource Allocation</h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {resourceAllocation.map((resource, index) => (
          <Card key={index}>
            <CardHeader>
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                {resource.type === 'human' ? <Users className="h-4 w-4" /> :
                 resource.type === 'system' ? <Cpu className="h-4 w-4" /> :
                 <HardDrive className="h-4 w-4" />}
                {resource.resource}
              </CardTitle>
              <CardDescription className="text-xs capitalize">
                {resource.type} Resource
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Utilization</span>
                  <span className="font-medium">{resource.utilization}%</span>
                </div>
                <Progress value={resource.utilization} />
                
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Allocated:</span>
                    <p className="font-medium">{resource.allocated}/{resource.available}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Efficiency:</span>
                    <p className="font-medium">{resource.efficiency}%</p>
                  </div>
                </div>
                
                <div>
                  <span className="text-muted-foreground text-xs">Monthly Cost:</span>
                  <p className="font-medium">${resource.cost.toLocaleString()}</p>
                </div>
              </div>
              
              {resource.recommendations.length > 0 && (
                <div className="space-y-1">
                  <h5 className="text-xs font-medium">Recommendations:</h5>
                  {resource.recommendations.map((rec, idx) => (
                    <p key={idx} className="text-xs text-muted-foreground">• {rec}</p>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  // Compliance Dashboard Component
  const ComplianceDashboard = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Compliance Status</h3>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => runComplianceCheck()}
          disabled={loading}
        >
          <Shield className="h-4 w-4 mr-2" />
          Run Check
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {compliance.map((check) => (
          <Card key={check.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">{check.standard}</CardTitle>
                <Badge variant={
                  check.status === 'compliant' ? 'default' :
                  check.status === 'non_compliant' ? 'destructive' :
                  check.status === 'pending' ? 'secondary' : 'outline'
                }>
                  {check.status.replace('_', ' ')}
                </Badge>
              </div>
              <CardDescription className="text-xs">
                {check.requirement}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Last Check:</span>
                  <p className="font-medium">{check.lastCheck.toLocaleDateString()}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Next Check:</span>
                  <p className="font-medium">{check.nextCheck.toLocaleDateString()}</p>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground">Owner:</span>
                  <p className="font-medium">{check.owner}</p>
                </div>
              </div>
              
              {check.evidence.length > 0 && (
                <div>
                  <h5 className="text-xs font-medium mb-1">Evidence:</h5>
                  <div className="space-y-1">
                    {check.evidence.map((evidence, idx) => (
                      <p key={idx} className="text-xs text-muted-foreground">• {evidence}</p>
                    ))}
                  </div>
                </div>
              )}
              
              {check.notes && (
                <div>
                  <h5 className="text-xs font-medium mb-1">Notes:</h5>
                  <p className="text-xs text-muted-foreground">{check.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Cog className="h-8 w-8 text-primary" />
            Operations & Workflow Management
          </h1>
          <p className="text-muted-foreground">
            Comprehensive operations dashboard for workflow automation, process optimization, and system monitoring
          </p>
        </div>
        <Button onClick={() => refreshMetrics()} disabled={loading}>
          <RefreshCw className={cn("h-4 w-4 mr-2", loading && "animate-spin")} />
          Refresh All
        </Button>
      </div>

      {/* Metrics Overview */}
      <MetricsOverview />

      {/* Main Dashboard Tabs */}
      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="monitoring">System Health</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows">
          <WorkflowManagement />
        </TabsContent>

        <TabsContent value="monitoring">
          <SystemHealthMonitor />
        </TabsContent>

        <TabsContent value="optimization">
          <ProcessOptimization />
        </TabsContent>

        <TabsContent value="resources">
          <ResourceManagement />
        </TabsContent>

        <TabsContent value="alerts">
          <AlertsManagement />
        </TabsContent>

        <TabsContent value="compliance">
          <ComplianceDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ComprehensiveOperationsDashboard;