import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlayCircle, PauseCircle, Settings, Zap, GitBranch, Bot, Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

interface Playbook {
  id: string;
  name: string;
  description: string;
  trigger: string;
  status: 'active' | 'inactive' | 'draft';
  executions: number;
  successRate: number;
  avgDuration: string;
  steps: PlaybookStep[];
}

interface PlaybookStep {
  id: string;
  name: string;
  type: 'action' | 'condition' | 'approval';
  status: 'pending' | 'running' | 'completed' | 'failed' | 'skipped';
  duration?: string;
  automated: boolean;
}

interface Workflow {
  id: string;
  playbook: string;
  incident: string;
  status: 'running' | 'completed' | 'failed' | 'paused';
  progress: number;
  startTime: string;
  duration: string;
  currentStep: string;
}

interface Integration {
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'error';
  actions: number;
}

const SOARPlatform: React.FC = () => {
  const [playbooks, setPlaybooks] = useState<Playbook[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [selectedPlaybook, setSelectedPlaybook] = useState<string>('');

  useEffect(() => {
    // Mock data
    setPlaybooks([
      {
        id: '1',
        name: 'Malware Detection Response',
        description: 'Automated response to malware detection alerts',
        trigger: 'Malware Alert',
        status: 'active',
        executions: 245,
        successRate: 94,
        avgDuration: '3m 45s',
        steps: [
          { id: '1', name: 'Isolate Infected Host', type: 'action', status: 'completed', duration: '30s', automated: true },
          { id: '2', name: 'Collect Forensic Data', type: 'action', status: 'completed', duration: '2m 15s', automated: true },
          { id: '3', name: 'Analyze Threat', type: 'action', status: 'running', automated: true },
          { id: '4', name: 'Security Team Approval', type: 'approval', status: 'pending', automated: false },
          { id: '5', name: 'Remediate and Restore', type: 'action', status: 'pending', automated: true }
        ]
      },
      {
        id: '2',
        name: 'Phishing Email Response',
        description: 'Automated response to phishing email detection',
        trigger: 'Phishing Alert',
        status: 'active',
        executions: 189,
        successRate: 97,
        avgDuration: '2m 12s',
        steps: [
          { id: '1', name: 'Block Sender', type: 'action', status: 'completed', duration: '15s', automated: true },
          { id: '2', name: 'Remove from Inboxes', type: 'action', status: 'completed', duration: '45s', automated: true },
          { id: '3', name: 'Update Threat Intelligence', type: 'action', status: 'completed', duration: '30s', automated: true },
          { id: '4', name: 'Notify Users', type: 'action', status: 'completed', duration: '1m', automated: true }
        ]
      },
      {
        id: '3',
        name: 'Data Breach Response',
        description: 'Comprehensive data breach incident response',
        trigger: 'Data Exfiltration Alert',
        status: 'active',
        executions: 12,
        successRate: 83,
        avgDuration: '45m 30s',
        steps: [
          { id: '1', name: 'Contain Breach', type: 'action', status: 'pending', automated: true },
          { id: '2', name: 'Assess Impact', type: 'action', status: 'pending', automated: false },
          { id: '3', name: 'Legal Team Notification', type: 'action', status: 'pending', automated: true },
          { id: '4', name: 'Compliance Reporting', type: 'action', status: 'pending', automated: false }
        ]
      }
    ]);

    setWorkflows([
      {
        id: '1',
        playbook: 'Malware Detection Response',
        incident: 'INC-2024-001',
        status: 'running',
        progress: 65,
        startTime: '2024-01-15T10:30:00Z',
        duration: '3m 12s',
        currentStep: 'Analyze Threat'
      },
      {
        id: '2',
        playbook: 'Phishing Email Response',
        incident: 'INC-2024-002',
        status: 'completed',
        progress: 100,
        startTime: '2024-01-15T09:15:00Z',
        duration: '2m 8s',
        currentStep: 'Completed'
      },
      {
        id: '3',
        playbook: 'Data Breach Response',
        incident: 'INC-2024-003',
        status: 'paused',
        progress: 25,
        startTime: '2024-01-15T08:45:00Z',
        duration: '12m 34s',
        currentStep: 'Assess Impact'
      }
    ]);

    setIntegrations([
      { name: 'Microsoft Defender', type: 'EDR', status: 'connected', actions: 45 },
      { name: 'Splunk SIEM', type: 'SIEM', status: 'connected', actions: 67 },
      { name: 'CrowdStrike Falcon', type: 'EDR', status: 'connected', actions: 23 },
      { name: 'Palo Alto Firewall', type: 'Network', status: 'connected', actions: 89 },
      { name: 'AWS GuardDuty', type: 'Cloud Security', status: 'error', actions: 0 },
      { name: 'ServiceNow ITSM', type: 'Ticketing', status: 'connected', actions: 34 }
    ]);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
      case 'connected':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'running':
        return <PlayCircle className="h-4 w-4 text-blue-500" />;
      case 'failed':
      case 'error':
        return <AlertTriangle className="h-4 w-4 text-destructive" />;
      case 'paused':
        return <PauseCircle className="h-4 w-4 text-yellow-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-gray-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'completed':
      case 'connected':
        return 'default';
      case 'running':
        return 'secondary';
      case 'failed':
      case 'error':
        return 'destructive';
      case 'paused':
      case 'disconnected':
        return 'secondary';
      case 'draft':
      case 'inactive':
      case 'pending':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">SOAR Platform</h2>
          <p className="text-muted-foreground">Security Orchestration, Automation & Response</p>
        </div>
        <div className="flex gap-2">
          <Button>
            <Bot className="h-4 w-4 mr-2" />
            Create Playbook
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Manage Integrations
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workflows</CardTitle>
            <Zap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">2 running, 6 completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Automation Rate</CardTitle>
            <Bot className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89%</div>
            <p className="text-xs text-muted-foreground">+5% this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.3s</div>
            <p className="text-xs text-muted-foreground">Average automated response</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94.2%</div>
            <p className="text-xs text-muted-foreground">Playbook execution success</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="workflows" className="space-y-4">
        <TabsList>
          <TabsTrigger value="workflows">Active Workflows</TabsTrigger>
          <TabsTrigger value="playbooks">Playbooks</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-4">
          <div className="space-y-4">
            {workflows.map((workflow) => (
              <Card key={workflow.id}>
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(workflow.status)}
                      <div>
                        <h4 className="font-semibold">{workflow.playbook}</h4>
                        <p className="text-sm text-muted-foreground">Incident: {workflow.incident}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(workflow.status) as any}>
                        {workflow.status.toUpperCase()}
                      </Badge>
                      <Button size="sm" variant="outline">View Details</Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress: {workflow.currentStep}</span>
                      <span>{workflow.progress}%</span>
                    </div>
                    <Progress value={workflow.progress} />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Started: {new Date(workflow.startTime).toLocaleString()}</span>
                      <span>Duration: {workflow.duration}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="playbooks" className="space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <Select value={selectedPlaybook} onValueChange={setSelectedPlaybook}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select playbook to view" />
              </SelectTrigger>
              <SelectContent>
                {playbooks.map((playbook) => (
                  <SelectItem key={playbook.id} value={playbook.id}>
                    {playbook.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline">Test Playbook</Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {playbooks.map((playbook) => (
              <Card key={playbook.id} className={selectedPlaybook === playbook.id ? 'ring-2 ring-primary' : ''}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="text-lg">{playbook.name}</span>
                    <Badge variant={getStatusColor(playbook.status) as any}>
                      {playbook.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{playbook.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Trigger:</span>
                      <span className="font-medium">{playbook.trigger}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Executions:</span>
                      <span className="font-medium">{playbook.executions}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Success Rate:</span>
                      <span className="font-medium">{playbook.successRate}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Avg Duration:</span>
                      <span className="font-medium">{playbook.avgDuration}</span>
                    </div>
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" variant="outline" className="flex-1">
                        <PlayCircle className="h-3 w-3 mr-1" />
                        Run
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <GitBranch className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {selectedPlaybook && (
            <Card>
              <CardHeader>
                <CardTitle>Playbook Steps</CardTitle>
                <CardDescription>Workflow steps for the selected playbook</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {playbooks.find(p => p.id === selectedPlaybook)?.steps.map((step, index) => (
                    <div key={step.id} className="flex items-center gap-4 p-3 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </div>
                        {getStatusIcon(step.status)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{step.name}</span>
                          <Badge variant="outline">{step.type}</Badge>
                          {step.automated && <Badge variant="secondary">Auto</Badge>}
                        </div>
                        {step.duration && (
                          <p className="text-sm text-muted-foreground">Duration: {step.duration}</p>
                        )}
                      </div>
                      <Badge variant={getStatusColor(step.status) as any}>
                        {step.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {integrations.map((integration) => (
              <Card key={integration.name}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{integration.name}</span>
                    {getStatusIcon(integration.status)}
                  </CardTitle>
                  <CardDescription>{integration.type}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Status:</span>
                      <Badge variant={getStatusColor(integration.status) as any}>
                        {integration.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Actions Available:</span>
                      <span className="font-medium">{integration.actions}</span>
                    </div>
                    <Button size="sm" variant="outline" className="w-full mt-3">
                      Configure
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Playbook Performance</CardTitle>
                <CardDescription>Success rates and execution times</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {playbooks.map((playbook) => (
                    <div key={playbook.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{playbook.name}</span>
                        <span>{playbook.successRate}%</span>
                      </div>
                      <Progress value={playbook.successRate} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Automation Impact</CardTitle>
                <CardDescription>Time saved through automation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <div className="text-4xl font-bold text-green-500">1,247</div>
                  <p className="text-sm text-muted-foreground">Hours saved this month</p>
                  <div className="text-2xl font-bold">$62,350</div>
                  <p className="text-sm text-muted-foreground">Estimated cost savings</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SOARPlatform;