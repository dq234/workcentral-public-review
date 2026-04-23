import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Rocket, GitBranch, CheckCircle, AlertTriangle, Clock, Play, Pause, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface DeploymentEnvironment {
  id: string;
  name: string;
  status: 'idle' | 'deploying' | 'deployed' | 'failed' | 'rolling_back';
  version: string;
  url: string;
  health: 'healthy' | 'warning' | 'critical';
  lastDeployed: string;
  uptime: number;
}

interface DeploymentPipeline {
  id: string;
  name: string;
  environments: DeploymentEnvironment[];
  currentStage: number;
  status: 'idle' | 'running' | 'completed' | 'failed';
  progress: number;
}

export const DeploymentPipelinePanel = () => {
  const [pipelines, setPipelines] = useState<DeploymentPipeline[]>([
    {
      id: 'main',
      name: 'Production Pipeline',
      currentStage: 0,
      status: 'idle',
      progress: 0,
      environments: [
        {
          id: 'staging',
          name: 'Staging',
          status: 'deployed',
          version: 'v1.2.3',
          url: 'https://staging.workcentral.app',
          health: 'healthy',
          lastDeployed: '2 hours ago',
          uptime: 99.8
        },
        {
          id: 'prod',
          name: 'Production',
          status: 'deployed',
          version: 'v1.2.2',
          url: 'https://workcentral.app',
          health: 'healthy',
          lastDeployed: '1 day ago',
          uptime: 99.9
        }
      ]
    },
    {
      id: 'feature',
      name: 'Feature Pipeline',
      currentStage: 1,
      status: 'running',
      progress: 65,
      environments: [
        {
          id: 'dev',
          name: 'Development',
          status: 'deployed',
          version: 'v1.3.0-beta',
          url: 'https://dev.workcentral.app',
          health: 'healthy',
          lastDeployed: '30 minutes ago',
          uptime: 98.5
        },
        {
          id: 'qa',
          name: 'QA',
          status: 'deploying',
          version: 'v1.3.0-beta',
          url: 'https://qa.workcentral.app',
          health: 'warning',
          lastDeployed: 'In progress',
          uptime: 99.2
        }
      ]
    }
  ]);

  const [deploymentConfig, setDeploymentConfig] = useState({
    autoRollback: true,
    smokeTests: true,
    loadTesting: false,
    notifySlack: true,
    requireApproval: true
  });

  const startDeployment = async (pipelineId: string, targetEnv?: string) => {
    try {
      setPipelines(prev => prev.map(pipeline => 
        pipeline.id === pipelineId 
          ? { ...pipeline, status: 'running', progress: 0, currentStage: 0 }
          : pipeline
      ));

      // Simulate deployment stages
      const stages = ['Building', 'Testing', 'Security Scan', 'Deploying', 'Health Check'];
      
      for (let i = 0; i < stages.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        setPipelines(prev => prev.map(pipeline => 
          pipeline.id === pipelineId 
            ? { 
                ...pipeline, 
                currentStage: i + 1,
                progress: ((i + 1) / stages.length) * 100
              }
            : pipeline
        ));

        toast.info(`${stages[i]} completed for ${pipelineId}`);
      }

      // Complete deployment
      setPipelines(prev => prev.map(pipeline => 
        pipeline.id === pipelineId 
          ? { 
              ...pipeline, 
              status: 'completed',
              progress: 100,
              environments: pipeline.environments.map(env => 
                !targetEnv || env.id === targetEnv
                  ? { 
                      ...env, 
                      status: 'deployed',
                      version: 'v1.3.0',
                      lastDeployed: 'Just now'
                    }
                  : env
              )
            }
          : pipeline
      ));

      toast.success(`Deployment completed successfully!`);
    } catch (error) {
      console.error('Deployment failed:', error);
      
      setPipelines(prev => prev.map(pipeline => 
        pipeline.id === pipelineId 
          ? { ...pipeline, status: 'failed' }
          : pipeline
      ));
      
      toast.error('Deployment failed');
    }
  };

  const rollbackDeployment = async (pipelineId: string, envId: string) => {
    try {
      setPipelines(prev => prev.map(pipeline => 
        pipeline.id === pipelineId 
          ? {
              ...pipeline,
              environments: pipeline.environments.map(env => 
                env.id === envId
                  ? { ...env, status: 'rolling_back' }
                  : env
              )
            }
          : pipeline
      ));

      await new Promise(resolve => setTimeout(resolve, 3000));

      setPipelines(prev => prev.map(pipeline => 
        pipeline.id === pipelineId 
          ? {
              ...pipeline,
              environments: pipeline.environments.map(env => 
                env.id === envId
                  ? { 
                      ...env, 
                      status: 'deployed',
                      version: 'v1.2.2',
                      lastDeployed: 'Just now (rollback)'
                    }
                  : env
              )
            }
          : pipeline
      ));

      toast.success('Rollback completed successfully');
    } catch (error) {
      console.error('Rollback failed:', error);
      toast.error('Rollback failed');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'deployed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'deploying': return <Clock className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'rolling_back': return <RotateCcw className="h-4 w-4 text-orange-500 animate-spin" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed': return 'default';
      case 'deploying': return 'secondary';
      case 'rolling_back': return 'secondary';
      case 'failed': return 'destructive';
      default: return 'outline';
    }
  };

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'healthy': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'critical': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="grid gap-6">
      {/* Deployment Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Deployment Pipeline Management
          </CardTitle>
          <CardDescription>
            Automated CI/CD pipelines with enterprise-grade deployment controls
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Active Pipelines</div>
              <div className="text-2xl font-bold">{pipelines.length}</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Successful Deployments</div>
              <div className="text-2xl font-bold text-green-500">247</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Avg Deploy Time</div>
              <div className="text-2xl font-bold">4.2min</div>
            </div>
            <div className="space-y-2">
              <div className="text-sm text-muted-foreground">Success Rate</div>
              <div className="text-2xl font-bold text-green-500">99.2%</div>
            </div>
          </div>

          <Alert>
            <Rocket className="h-4 w-4" />
            <AlertDescription>
              All systems are production-ready. Auto-deployment is enabled for approved changes.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Pipeline Status */}
      {pipelines.map((pipeline) => (
        <Card key={pipeline.id}>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GitBranch className="h-5 w-5" />
                {pipeline.name}
                <Badge variant={getStatusColor(pipeline.status)}>
                  {pipeline.status}
                </Badge>
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={() => startDeployment(pipeline.id)}
                  disabled={pipeline.status === 'running'}
                >
                  <Play className="h-4 w-4 mr-1" />
                  Deploy
                </Button>
                {pipeline.status === 'running' && (
                  <Button size="sm" variant="outline">
                    <Pause className="h-4 w-4 mr-1" />
                    Pause
                  </Button>
                )}
              </div>
            </CardTitle>
            {pipeline.status === 'running' && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Deployment Progress</span>
                  <span>{pipeline.progress.toFixed(0)}%</span>
                </div>
                <Progress value={pipeline.progress} className="h-2" />
              </div>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {pipeline.environments.map((env) => (
                <div key={env.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(env.status)}
                      <span className="font-medium">{env.name}</span>
                      <Badge variant="outline" className="text-xs">
                        {env.version}
                      </Badge>
                    </div>
                    <div className={`text-sm ${getHealthColor(env.health)}`}>
                      {env.health}
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">URL:</span>
                      <a href={env.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                        {env.url.replace('https://', '')}
                      </a>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Deployed:</span>
                      <span>{env.lastDeployed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Uptime:</span>
                      <span className="text-green-500">{env.uptime}%</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => startDeployment(pipeline.id, env.id)}
                      disabled={env.status === 'deploying' || env.status === 'rolling_back'}
                    >
                      Deploy Here
                    </Button>
                    {env.status !== 'deploying' && env.status !== 'rolling_back' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => rollbackDeployment(pipeline.id, env.id)}
                      >
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Rollback
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {/* Deployment Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Deployment Configuration</CardTitle>
          <CardDescription>Configure automated deployment settings and safety checks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Auto Rollback on Failure</label>
                <Badge variant={deploymentConfig.autoRollback ? "default" : "outline"}>
                  {deploymentConfig.autoRollback ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Smoke Tests</label>
                <Badge variant={deploymentConfig.smokeTests ? "default" : "outline"}>
                  {deploymentConfig.smokeTests ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Load Testing</label>
                <Badge variant={deploymentConfig.loadTesting ? "default" : "outline"}>
                  {deploymentConfig.loadTesting ? "Enabled" : "Disabled"}
                </Badge>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Slack Notifications</label>
                <Badge variant={deploymentConfig.notifySlack ? "default" : "outline"}>
                  {deploymentConfig.notifySlack ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Require Approval</label>
                <Badge variant={deploymentConfig.requireApproval ? "default" : "outline"}>
                  {deploymentConfig.requireApproval ? "Enabled" : "Disabled"}
                </Badge>
              </div>
            </div>
          </div>
          
          <Button className="w-full">
            Update Configuration
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};