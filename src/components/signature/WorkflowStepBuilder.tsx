import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Plus, 
  Trash2, 
  Clock, 
  Mail, 
  Users, 
  GitBranch, 
  AlertCircle, 
  CheckCircle2,
  ArrowDown,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';

interface WorkflowStep {
  id: string;
  type: 'send' | 'reminder' | 'escalation' | 'approval' | 'conditional' | 'wait' | 'notification';
  name: string;
  description: string;
  delay?: number;
  recipients?: string[];
  conditions?: { field: string; operator: string; value: any }[];
  isActive: boolean;
  config?: {
    reminderFrequency?: 'daily' | 'weekly' | 'custom';
    escalationLevel?: 'manager' | 'executive' | 'external';
    approvalType?: 'single' | 'multiple' | 'majority';
    waitDuration?: number;
    waitUnit?: 'hours' | 'days' | 'weeks';
  };
}

interface WorkflowBuilderProps {
  initialSteps?: WorkflowStep[];
  onSave: (steps: WorkflowStep[]) => void;
  onCancel: () => void;
}

const WorkflowStepBuilder: React.FC<WorkflowBuilderProps> = ({
  initialSteps = [],
  onSave,
  onCancel
}) => {
  const [steps, setSteps] = useState<WorkflowStep[]>(initialSteps);
  const [selectedStep, setSelectedStep] = useState<string | null>(null);

  const stepTypes = [
    { value: 'send', label: 'Send Document', icon: Mail, description: 'Send document to recipients' },
    { value: 'reminder', label: 'Send Reminder', icon: Clock, description: 'Send reminder notification' },
    { value: 'escalation', label: 'Escalate', icon: AlertCircle, description: 'Escalate to higher authority' },
    { value: 'approval', label: 'Require Approval', icon: CheckCircle2, description: 'Request manual approval' },
    { value: 'conditional', label: 'Conditional Logic', icon: GitBranch, description: 'Branch based on conditions' },
    { value: 'wait', label: 'Wait/Delay', icon: Clock, description: 'Wait for specified duration' },
    { value: 'notification', label: 'Notification', icon: Mail, description: 'Send notification to stakeholders' }
  ];

  const addStep = (type: string) => {
    const stepType = stepTypes.find(st => st.value === type);
    const newStep: WorkflowStep = {
      id: `step-${Date.now()}`,
      type: type as any,
      name: stepType?.label || 'New Step',
      description: stepType?.description || '',
      isActive: true,
      recipients: [],
      conditions: [],
      config: {}
    };

    setSteps(prev => [...prev, newStep]);
    setSelectedStep(newStep.id);
    toast.success('Step added successfully');
  };

  const updateStep = (stepId: string, updates: Partial<WorkflowStep>) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, ...updates } : step
    ));
  };

  const removeStep = (stepId: string) => {
    setSteps(prev => prev.filter(step => step.id !== stepId));
    if (selectedStep === stepId) {
      setSelectedStep(null);
    }
    toast.success('Step removed');
  };

  const moveStep = (stepId: string, direction: 'up' | 'down') => {
    const currentIndex = steps.findIndex(step => step.id === stepId);
    if (currentIndex === -1) return;

    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= steps.length) return;

    const newSteps = [...steps];
    [newSteps[currentIndex], newSteps[newIndex]] = [newSteps[newIndex], newSteps[currentIndex]];
    setSteps(newSteps);
  };

  const getStepIcon = (type: string) => {
    const stepType = stepTypes.find(st => st.value === type);
    const Icon = stepType?.icon || Settings;
    return <Icon className="h-4 w-4" />;
  };

  const renderStepConfig = (step: WorkflowStep) => {
    switch (step.type) {
      case 'send':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Recipients</Label>
              <Textarea
                value={step.recipients?.join(', ') || ''}
                onChange={(e) => updateStep(step.id, { 
                  recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                })}
                placeholder="Enter email addresses separated by commas"
                rows={3}
              />
            </div>
          </div>
        );

      case 'reminder':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Delay (hours)</Label>
              <Input
                type="number"
                value={step.delay || 24}
                onChange={(e) => updateStep(step.id, { delay: parseInt(e.target.value) })}
                placeholder="24"
              />
            </div>
            <div className="space-y-2">
              <Label>Reminder Frequency</Label>
              <Select 
                value={step.config?.reminderFrequency || 'daily'}
                onValueChange={(value) => updateStep(step.id, { 
                  config: { ...step.config, reminderFrequency: value as any }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case 'escalation':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Escalation Level</Label>
              <Select 
                value={step.config?.escalationLevel || 'manager'}
                onValueChange={(value) => updateStep(step.id, { 
                  config: { ...step.config, escalationLevel: value as any }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="executive">Executive</SelectItem>
                  <SelectItem value="external">External Authority</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Escalation Recipients</Label>
              <Textarea
                value={step.recipients?.join(', ') || ''}
                onChange={(e) => updateStep(step.id, { 
                  recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                })}
                placeholder="manager@company.com, exec@company.com"
                rows={2}
              />
            </div>
          </div>
        );

      case 'approval':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Approval Type</Label>
              <Select 
                value={step.config?.approvalType || 'single'}
                onValueChange={(value) => updateStep(step.id, { 
                  config: { ...step.config, approvalType: value as any }
                })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single Approver</SelectItem>
                  <SelectItem value="multiple">All Approvers</SelectItem>
                  <SelectItem value="majority">Majority Vote</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Approvers</Label>
              <Textarea
                value={step.recipients?.join(', ') || ''}
                onChange={(e) => updateStep(step.id, { 
                  recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                })}
                placeholder="approver1@company.com, approver2@company.com"
                rows={2}
              />
            </div>
          </div>
        );

      case 'wait':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input
                  type="number"
                  value={step.config?.waitDuration || 1}
                  onChange={(e) => updateStep(step.id, { 
                    config: { ...step.config, waitDuration: parseInt(e.target.value) }
                  })}
                  placeholder="1"
                />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select 
                  value={step.config?.waitUnit || 'days'}
                  onValueChange={(value) => updateStep(step.id, { 
                    config: { ...step.config, waitUnit: value as any }
                  })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hours">Hours</SelectItem>
                    <SelectItem value="days">Days</SelectItem>
                    <SelectItem value="weeks">Weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        );

      case 'conditional':
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Conditions</Label>
              <div className="border rounded-lg p-4 space-y-3">
                {step.conditions?.map((condition, index) => (
                  <div key={index} className="grid grid-cols-3 gap-2">
                    <Input
                      value={condition.field}
                      onChange={(e) => {
                        const newConditions = [...(step.conditions || [])];
                        newConditions[index] = { ...condition, field: e.target.value };
                        updateStep(step.id, { conditions: newConditions });
                      }}
                      placeholder="Field name"
                    />
                    <Select 
                      value={condition.operator}
                      onValueChange={(value) => {
                        const newConditions = [...(step.conditions || [])];
                        newConditions[index] = { ...condition, operator: value };
                        updateStep(step.id, { conditions: newConditions });
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="equals">Equals</SelectItem>
                        <SelectItem value="not_equals">Not Equals</SelectItem>
                        <SelectItem value="greater">Greater Than</SelectItem>
                        <SelectItem value="less">Less Than</SelectItem>
                        <SelectItem value="contains">Contains</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      value={condition.value}
                      onChange={(e) => {
                        const newConditions = [...(step.conditions || [])];
                        newConditions[index] = { ...condition, value: e.target.value };
                        updateStep(step.id, { conditions: newConditions });
                      }}
                      placeholder="Value"
                    />
                  </div>
                )) || []}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newConditions = [
                      ...(step.conditions || []),
                      { field: '', operator: 'equals', value: '' }
                    ];
                    updateStep(step.id, { conditions: newConditions });
                  }}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Condition
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Recipients (Optional)</Label>
              <Textarea
                value={step.recipients?.join(', ') || ''}
                onChange={(e) => updateStep(step.id, { 
                  recipients: e.target.value.split(',').map(email => email.trim()).filter(Boolean)
                })}
                placeholder="Enter email addresses"
                rows={2}
              />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
      {/* Step Types Palette */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Step Types</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {stepTypes.map((stepType) => {
            const Icon = stepType.icon;
            return (
              <Button
                key={stepType.value}
                variant="outline"
                className="w-full justify-start h-auto p-3"
                onClick={() => addStep(stepType.value)}
              >
                <div className="flex items-start gap-3">
                  <Icon className="h-5 w-5 mt-0.5" />
                  <div className="text-left">
                    <p className="font-medium">{stepType.label}</p>
                    <p className="text-xs text-muted-foreground">{stepType.description}</p>
                  </div>
                </div>
              </Button>
            );
          })}
        </CardContent>
      </Card>

      {/* Workflow Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Workflow Steps ({steps.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
          {steps.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <GitBranch className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No steps added yet</p>
              <p className="text-sm">Add steps from the palette on the left</p>
            </div>
          ) : (
            steps.map((step, index) => (
              <div key={step.id}>
                <Card 
                  className={`cursor-pointer transition-colors ${
                    selectedStep === step.id ? 'ring-2 ring-primary' : ''
                  }`}
                  onClick={() => setSelectedStep(step.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                          {index + 1}
                        </span>
                        {getStepIcon(step.type)}
                        <div>
                          <p className="font-medium text-sm">{step.name}</p>
                          <p className="text-xs text-muted-foreground">{step.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Switch 
                          checked={step.isActive} 
                          onCheckedChange={(checked) => updateStep(step.id, { isActive: checked })}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeStep(step.id);
                          }}
                          className="h-7 w-7 p-0"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                {index < steps.length - 1 && (
                  <div className="flex justify-center py-2">
                    <ArrowDown className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Step Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            {selectedStep ? 'Configure Step' : 'Select a Step'}
          </CardTitle>
        </CardHeader>
        <CardContent className="max-h-[500px] overflow-y-auto">
          {selectedStep ? (
            (() => {
              const step = steps.find(s => s.id === selectedStep);
              if (!step) return null;

              return (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Step Name</Label>
                    <Input
                      value={step.name}
                      onChange={(e) => updateStep(step.id, { name: e.target.value })}
                      placeholder="Enter step name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Description</Label>
                    <Textarea
                      value={step.description}
                      onChange={(e) => updateStep(step.id, { description: e.target.value })}
                      placeholder="Describe what this step does"
                      rows={3}
                    />
                  </div>

                  {renderStepConfig(step)}

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Badge variant="secondary">{step.type}</Badge>
                    <div className="flex items-center gap-2">
                      <Label className="text-sm">Active</Label>
                      <Switch 
                        checked={step.isActive} 
                        onCheckedChange={(checked) => updateStep(step.id, { isActive: checked })}
                      />
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Select a step to configure it</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="lg:col-span-3 flex justify-end gap-2">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={() => onSave(steps)} disabled={steps.length === 0}>
          Save Workflow
        </Button>
      </div>
    </div>
  );
};

export default WorkflowStepBuilder;