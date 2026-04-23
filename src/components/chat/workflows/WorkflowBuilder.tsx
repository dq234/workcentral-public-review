
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Save, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'condition' | 'action';
  config: Record<string, any>;
}

interface WorkflowBuilderProps {
  workflowId?: string | null;
  sessionId?: string;
  onSave: (workflow: any) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({
  workflowId,
  sessionId,
  onSave,
  onCancel,
  isLoading = false
}) => {
  const [workflowName, setWorkflowName] = useState('');
  const [workflowDescription, setWorkflowDescription] = useState('');
  const [steps, setSteps] = useState<WorkflowStep[]>([]);

  const triggerTypes = [
    { value: 'keyword', label: 'Keyword Detected', description: 'Trigger when specific keywords are mentioned' },
    { value: 'sentiment', label: 'Sentiment Change', description: 'Trigger on positive/negative sentiment' },
    { value: 'channel', label: 'Channel Switch', description: 'Trigger when user switches communication channel' },
    { value: 'time', label: 'Time-based', description: 'Trigger at specific times or intervals' }
  ];

  const actionTypes = [
    { value: 'send_message', label: 'Send Message', description: 'Send automated response' },
    { value: 'escalate', label: 'Escalate to Human', description: 'Transfer to human agent' },
    { value: 'switch_channel', label: 'Switch Channel', description: 'Move conversation to different channel' },
    { value: 'webhook', label: 'Call Webhook', description: 'Send data to external system' },
    { value: 'email', label: 'Send Email', description: 'Send notification email' }
  ];

  const addStep = (type: 'trigger' | 'condition' | 'action') => {
    const newStep: WorkflowStep = {
      id: `step_${Date.now()}`,
      type,
      config: {}
    };
    setSteps([...steps, newStep]);
  };

  const updateStep = (stepId: string, config: Record<string, any>) => {
    setSteps(steps.map(step => 
      step.id === stepId ? { ...step, config } : step
    ));
  };

  const removeStep = (stepId: string) => {
    setSteps(steps.filter(step => step.id !== stepId));
  };

  const handleSave = () => {
    if (!workflowName.trim()) {
      toast.error('Please enter a workflow name');
      return;
    }

    if (steps.length === 0) {
      toast.error('Please add at least one step to the workflow');
      return;
    }

    const workflow = {
      id: workflowId || `workflow_${Date.now()}`,
      name: workflowName,
      description: workflowDescription,
      steps,
      active: true,
      created_at: new Date().toISOString()
    };

    onSave(workflow);
    toast.success('Workflow saved successfully');
  };

  const renderStepConfig = (step: WorkflowStep) => {
    switch (step.type) {
      case 'trigger':
        return (
          <div className="space-y-3">
            <div>
              <Label>Trigger Type</Label>
              <Select 
                value={step.config.triggerType || ''} 
                onValueChange={(value) => updateStep(step.id, { ...step.config, triggerType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select trigger" />
                </SelectTrigger>
                <SelectContent>
                  {triggerTypes.map((trigger) => (
                    <SelectItem key={trigger.value} value={trigger.value}>
                      <div>
                        <div className="font-medium">{trigger.label}</div>
                        <div className="text-xs text-muted-foreground">{trigger.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {step.config.triggerType === 'keyword' && (
              <div>
                <Label>Keywords (comma-separated)</Label>
                <Input
                  placeholder="pricing, help, support"
                  value={step.config.keywords || ''}
                  onChange={(e) => updateStep(step.id, { ...step.config, keywords: e.target.value })}
                />
              </div>
            )}
            
            {step.config.triggerType === 'sentiment' && (
              <div>
                <Label>Sentiment</Label>
                <Select 
                  value={step.config.sentiment || ''} 
                  onValueChange={(value) => updateStep(step.id, { ...step.config, sentiment: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select sentiment" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="positive">Positive</SelectItem>
                    <SelectItem value="negative">Negative</SelectItem>
                    <SelectItem value="neutral">Neutral</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
        );

      case 'action':
        return (
          <div className="space-y-3">
            <div>
              <Label>Action Type</Label>
              <Select 
                value={step.config.actionType || ''} 
                onValueChange={(value) => updateStep(step.id, { ...step.config, actionType: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  {actionTypes.map((action) => (
                    <SelectItem key={action.value} value={action.value}>
                      <div>
                        <div className="font-medium">{action.label}</div>
                        <div className="text-xs text-muted-foreground">{action.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {step.config.actionType === 'send_message' && (
              <div>
                <Label>Message Template</Label>
                <Textarea
                  placeholder="Hello! I can help you with that..."
                  value={step.config.message || ''}
                  onChange={(e) => updateStep(step.id, { ...step.config, message: e.target.value })}
                />
              </div>
            )}
            
            {step.config.actionType === 'webhook' && (
              <div>
                <Label>Webhook URL</Label>
                <Input
                  placeholder="https://api.example.com/webhook"
                  value={step.config.webhookUrl || ''}
                  onChange={(e) => updateStep(step.id, { ...step.config, webhookUrl: e.target.value })}
                />
              </div>
            )}
          </div>
        );

      default:
        return (
          <div className="text-sm text-muted-foreground">
            Configure conditions for workflow execution
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div>
          <Label>Workflow Name</Label>
          <Input
            placeholder="Enter workflow name"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
          />
        </div>
        
        <div>
          <Label>Description</Label>
          <Textarea
            placeholder="Describe what this workflow does"
            value={workflowDescription}
            onChange={(e) => setWorkflowDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-medium">Workflow Steps</h3>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => addStep('trigger')}>
              Add Trigger
            </Button>
            <Button size="sm" variant="outline" onClick={() => addStep('action')}>
              Add Action
            </Button>
          </div>
        </div>

        {steps.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center">
              <div className="text-muted-foreground">
                No steps added yet. Start by adding a trigger.
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {steps.map((step, index) => (
              <Card key={step.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Badge variant={step.type === 'trigger' ? 'default' : 'secondary'}>
                        {step.type}
                      </Badge>
                      <span className="font-medium">Step {index + 1}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeStep(step.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {renderStepConfig(step)}
                </CardContent>
                {index < steps.length - 1 && (
                  <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2 bg-background border rounded-full p-1">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isLoading}>
          <Save className="h-4 w-4 mr-2" />
          Save Workflow
        </Button>
      </div>
    </div>
  );
};

export default WorkflowBuilder;
