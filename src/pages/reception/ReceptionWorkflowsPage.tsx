import React from 'react';
import ReceptionLayout from './ReceptionLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Workflow, Plus, Play, Pause, Settings, Zap, Clock, CheckCircle } from 'lucide-react';

const ReceptionWorkflowsPage: React.FC = () => {
  const workflows = [
    {
      id: 1,
      name: 'Standard Visitor Check-in',
      description: 'Default workflow for regular visitor registration',
      status: 'active',
      triggers: 3,
      actions: 5,
      executions: 156
    },
    {
      id: 2,
      name: 'VIP Guest Process',
      description: 'Enhanced workflow for VIP and executive visitors',
      status: 'active',
      triggers: 2,
      actions: 8,
      executions: 23
    },
    {
      id: 3,
      name: 'Emergency Evacuation',
      description: 'Automated workflow for emergency situations',
      status: 'inactive',
      triggers: 1,
      actions: 4,
      executions: 0
    },
    {
      id: 4,
      name: 'After Hours Entry',
      description: 'Workflow for visitors arriving outside business hours',
      status: 'active',
      triggers: 2,
      actions: 6,
      executions: 45
    }
  ];

  const workflowTemplates = [
    'Meeting Room Booking',
    'Contractor Registration',
    'Delivery Management',
    'Interview Process',
    'Maintenance Access'
  ];

  return (
    <ReceptionLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Workflow Automation</h1>
            <p className="text-muted-foreground">Configure automated workflows and processes</p>
          </div>
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Templates
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Create Workflow
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Workflow className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Active Workflows</p>
                  <p className="text-2xl font-bold">
                    {workflows.filter(w => w.status === 'active').length}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Zap className="h-8 w-8 text-orange-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Executions</p>
                  <p className="text-2xl font-bold">
                    {workflows.reduce((sum, w) => sum + w.executions, 0)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Processing</p>
                  <p className="text-2xl font-bold">1.2s</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold">99.1%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Workflows</CardTitle>
              <CardDescription>Manage your automated reception workflows</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {workflows.map((workflow) => (
                  <div key={workflow.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-muted rounded-lg">
                        <Workflow className="h-6 w-6" />
                      </div>
                      <div>
                        <p className="font-medium">{workflow.name}</p>
                        <p className="text-sm text-muted-foreground">{workflow.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-muted-foreground">
                            {workflow.triggers} triggers • {workflow.actions} actions
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {workflow.executions} executions
                          </Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge variant={workflow.status === 'active' ? 'default' : 'secondary'}>
                        {workflow.status}
                      </Badge>
                      <div className="flex items-center gap-2">
                        <Switch defaultChecked={workflow.status === 'active'} />
                        <Button variant="outline" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          disabled={workflow.status === 'inactive'}
                        >
                          {workflow.status === 'active' ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Workflow Templates</CardTitle>
                <CardDescription>Pre-built templates to get started quickly</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {workflowTemplates.map((template, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <p className="font-medium">{template}</p>
                      <Button variant="outline" size="sm">
                        Use Template
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest workflow executions and events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 p-3 border-l-2 border-green-500 bg-green-50 rounded">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <div>
                      <p className="text-sm font-medium">Standard Check-in completed</p>
                      <p className="text-xs text-muted-foreground">2 minutes ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 border-l-2 border-blue-500 bg-blue-50 rounded">
                    <Zap className="h-4 w-4 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium">VIP workflow triggered</p>
                      <p className="text-xs text-muted-foreground">15 minutes ago</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 border-l-2 border-orange-500 bg-orange-50 rounded">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <div>
                      <p className="text-sm font-medium">After hours entry processed</p>
                      <p className="text-xs text-muted-foreground">1 hour ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ReceptionLayout>
  );
};

export default ReceptionWorkflowsPage;