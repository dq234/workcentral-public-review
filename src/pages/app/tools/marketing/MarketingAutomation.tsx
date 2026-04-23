import React, { useState } from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Play, Pause, Settings, Mail, MessageCircle, Bell, Users, Clock, Zap } from "lucide-react";
import { toast } from "sonner";

interface AutomationTrigger {
  id: string;
  type: 'email_opened' | 'link_clicked' | 'form_submitted' | 'page_visited' | 'segment_joined' | 'date_reached' | 'inactivity';
  conditions: Record<string, any>;
}

interface AutomationAction {
  id: string;
  type: 'send_email' | 'add_to_segment' | 'send_notification' | 'create_task' | 'wait' | 'send_sms';
  config: Record<string, any>;
  delay?: number;
}

interface MarketingWorkflow {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  trigger: AutomationTrigger;
  actions: AutomationAction[];
  stats: {
    triggered: number;
    completed: number;
    conversionRate: number;
  };
}

const MarketingAutomation: React.FC = () => {
  const [workflows, setWorkflows] = useState<MarketingWorkflow[]>([
    {
      id: '1',
      name: 'Welcome Series',
      description: 'Automated welcome emails for new subscribers',
      isActive: true,
      trigger: {
        id: 't1',
        type: 'segment_joined',
        conditions: { segment: 'new_subscribers' }
      },
      actions: [
        {
          id: 'a1',
          type: 'send_email',
          config: { template: 'welcome_email_1' },
          delay: 0
        },
        {
          id: 'a2',
          type: 'wait',
          config: { duration: 3, unit: 'days' },
          delay: 3
        },
        {
          id: 'a3',
          type: 'send_email',
          config: { template: 'welcome_email_2' },
          delay: 3
        }
      ],
      stats: {
        triggered: 245,
        completed: 189,
        conversionRate: 77.1
      }
    },
    {
      id: '2',
      name: 'Abandoned Cart Recovery',
      description: 'Re-engage users who abandoned their booking',
      isActive: true,
      trigger: {
        id: 't2',
        type: 'inactivity',
        conditions: { action: 'abandoned_booking', timeframe: 24 }
      },
      actions: [
        {
          id: 'a4',
          type: 'send_email',
          config: { template: 'cart_recovery_1' },
          delay: 24
        },
        {
          id: 'a5',
          type: 'wait',
          config: { duration: 2, unit: 'days' },
          delay: 2
        },
        {
          id: 'a6',
          type: 'send_email',
          config: { template: 'cart_recovery_2' },
          delay: 2
        }
      ],
      stats: {
        triggered: 89,
        completed: 34,
        conversionRate: 38.2
      }
    }
  ]);

  const [currentWorkflow, setCurrentWorkflow] = useState<Partial<MarketingWorkflow>>({
    name: '',
    description: '',
    isActive: false,
    actions: []
  });

  const triggerTypes = [
    { value: 'email_opened', label: 'Email Opened', icon: Mail },
    { value: 'link_clicked', label: 'Link Clicked', icon: MessageCircle },
    { value: 'form_submitted', label: 'Form Submitted', icon: MessageCircle },
    { value: 'page_visited', label: 'Page Visited', icon: MessageCircle },
    { value: 'segment_joined', label: 'Joined Segment', icon: Users },
    { value: 'date_reached', label: 'Date Reached', icon: Clock },
    { value: 'inactivity', label: 'Inactivity', icon: Pause },
  ];

  const actionTypes = [
    { value: 'send_email', label: 'Send Email', icon: Mail },
    { value: 'send_sms', label: 'Send SMS', icon: MessageCircle },
    { value: 'add_to_segment', label: 'Add to Segment', icon: Users },
    { value: 'send_notification', label: 'Send Notification', icon: Bell },
    { value: 'create_task', label: 'Create Task', icon: Plus },
    { value: 'wait', label: 'Wait/Delay', icon: Clock },
  ];

  const toggleWorkflow = (workflowId: string) => {
    setWorkflows(prev => prev.map(workflow => 
      workflow.id === workflowId 
        ? { ...workflow, isActive: !workflow.isActive }
        : workflow
    ));
    toast.success('Workflow status updated');
  };

  const addAction = () => {
    const newAction: AutomationAction = {
      id: `action_${Date.now()}`,
      type: 'send_email',
      config: {},
      delay: 0
    };

    setCurrentWorkflow(prev => ({
      ...prev,
      actions: [...(prev.actions || []), newAction]
    }));
  };

  const updateAction = (actionId: string, updates: Partial<AutomationAction>) => {
    setCurrentWorkflow(prev => ({
      ...prev,
      actions: prev.actions?.map(action => 
        action.id === actionId ? { ...action, ...updates } : action
      )
    }));
  };

  const removeAction = (actionId: string) => {
    setCurrentWorkflow(prev => ({
      ...prev,
      actions: prev.actions?.filter(action => action.id !== actionId)
    }));
  };

  const saveWorkflow = () => {
    // Implementation for saving workflow
    toast.success('Workflow saved successfully!');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Marketing Automation
          </CardTitle>
          <CardDescription>
            Create automated workflows to engage your customers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">12</div>
              <div className="text-sm text-muted-foreground">Active Workflows</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">1.2k</div>
              <div className="text-sm text-muted-foreground">Total Triggers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">68%</div>
              <div className="text-sm text-muted-foreground">Avg. Conversion</div>
            </div>
          </div>

          <Button onClick={() => setCurrentWorkflow({ name: '', description: '', isActive: false, actions: [] })}>
            <Plus className="h-4 w-4 mr-2" />
            Create New Workflow
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Workflow Builder</CardTitle>
            <CardDescription>
              Create and configure your automation workflow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="workflow-name">Workflow Name</Label>
              <Input
                id="workflow-name"
                placeholder="Enter workflow name"
                value={currentWorkflow.name}
                onChange={(e) => setCurrentWorkflow(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>

            <div>
              <Label htmlFor="workflow-description">Description</Label>
              <Textarea
                id="workflow-description"
                placeholder="Enter workflow description"
                value={currentWorkflow.description}
                onChange={(e) => setCurrentWorkflow(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div>
              <Label>Trigger</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select trigger type" />
                </SelectTrigger>
                <SelectContent>
                  {triggerTypes.map(trigger => (
                    <SelectItem key={trigger.value} value={trigger.value}>
                      <div className="flex items-center gap-2">
                        <trigger.icon className="h-4 w-4" />
                        {trigger.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Actions</Label>
                <Button variant="outline" size="sm" onClick={addAction}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Action
                </Button>
              </div>

              <div className="space-y-2">
                {currentWorkflow.actions?.map((action, index) => (
                  <div key={action.id} className="flex items-center gap-2 p-3 border rounded-lg">
                    <Badge variant="outline">{index + 1}</Badge>
                    
                    <Select
                      value={action.type}
                      onValueChange={(value: any) => updateAction(action.id, { type: value })}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {actionTypes.map(type => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex items-center gap-2">
                              <type.icon className="h-4 w-4" />
                              {type.label}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {action.type === 'wait' && (
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          placeholder="Duration"
                          className="w-20"
                          value={action.delay}
                          onChange={(e) => updateAction(action.id, { delay: parseInt(e.target.value) })}
                        />
                        <Select>
                          <SelectTrigger className="w-20">
                            <SelectValue placeholder="Unit" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="minutes">Min</SelectItem>
                            <SelectItem value="hours">Hours</SelectItem>
                            <SelectItem value="days">Days</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeAction(action.id)}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <Button onClick={saveWorkflow} className="w-full">
              <Play className="h-4 w-4 mr-2" />
              Save & Activate Workflow
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Active Workflows</CardTitle>
            <CardDescription>
              Manage your existing automation workflows
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {workflows.map((workflow) => (
                <div key={workflow.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium">{workflow.name}</h3>
                      <Badge variant={workflow.isActive ? 'default' : 'secondary'}>
                        {workflow.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleWorkflow(workflow.id)}
                    >
                      {workflow.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </Button>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">{workflow.description}</p>
                  
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <div className="font-medium">{workflow.stats.triggered}</div>
                      <div className="text-muted-foreground">Triggered</div>
                    </div>
                    <div>
                      <div className="font-medium">{workflow.stats.completed}</div>
                      <div className="text-muted-foreground">Completed</div>
                    </div>
                    <div>
                      <div className="font-medium">{workflow.stats.conversionRate}%</div>
                      <div className="text-muted-foreground">Conversion</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MarketingAutomation;