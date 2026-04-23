import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  Trash2, 
  ArrowRight, 
  ArrowDown,
  Zap,
  GitBranch,
  CheckSquare,
  User,
  Brain
} from 'lucide-react';
import { useAdvancedAutomation } from '@/hooks/useAdvancedAutomation';
import { cn } from '@/lib/utils';

interface WorkflowStep {
  id: string;
  type: 'condition' | 'action' | 'ai_decision' | 'human_approval';
  title: string;
  config: any;
  position: { x: number; y: number };
  dependencies: string[];
}

interface WorkflowBuilderProps {
  className?: string;
}

const stepTypes = [
  { type: 'condition', icon: GitBranch, label: 'Condition', color: 'text-blue-500' },
  { type: 'action', icon: Zap, label: 'Action', color: 'text-green-500' },
  { type: 'ai_decision', icon: Brain, label: 'AI Decision', color: 'text-purple-500' },
  { type: 'human_approval', icon: User, label: 'Human Approval', color: 'text-orange-500' }
];

const WorkflowBuilder: React.FC<WorkflowBuilderProps> = ({ className }) => {
  const [workflowName, setWorkflowName] = useState('');
  const [workflowDescription, setWorkflowDescription] = useState('');
  const [triggerType, setTriggerType] = useState('');
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [selectedStep, setSelectedStep] = useState<WorkflowStep | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);

  const { createWorkflow, workflows, executeWorkflow, getWorkflowAnalytics } = useAdvancedAutomation();

  const addStep = useCallback((type: string) => {
    const newStep: WorkflowStep = {
      id: `step_${Date.now()}`,
      type: type as any,
      title: `New ${type.replace('_', ' ')}`,
      config: getDefaultConfig(type),
      position: { x: 50 + steps.length * 200, y: 100 },
      dependencies: []
    };
    setSteps(prev => [...prev, newStep]);
  }, [steps.length]);

  const updateStep = useCallback((stepId: string, updates: Partial<WorkflowStep>) => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, ...updates } : step
    ));
  }, []);

  const deleteStep = useCallback((stepId: string) => {
    setSteps(prev => prev.filter(step => step.id !== stepId));
    if (selectedStep?.id === stepId) {
      setSelectedStep(null);
    }
  }, [selectedStep]);

  const saveWorkflow = useCallback(async () => {
    if (!workflowName.trim() || steps.length === 0) {
      return;
    }

    setIsBuilding(true);
    
    await createWorkflow({
      name: workflowName,
      description: workflowDescription,
      trigger_type: triggerType,
      steps: steps.map(step => ({
        id: step.id,
        type: step.type,
        config: step.config,
        dependencies: step.dependencies
      }))
    });

    // Reset form
    setWorkflowName('');
    setWorkflowDescription('');
    setTriggerType('');
    setSteps([]);
    setIsBuilding(false);
  }, [workflowName, workflowDescription, triggerType, steps, createWorkflow]);

  const testWorkflow = useCallback(async () => {
    if (steps.length === 0) return;

    await executeWorkflow('test', {
      test: true,
      steps: steps.map(step => ({
        id: step.id,
        type: step.type,
        config: step.config
      }))
    }, 'low');
  }, [steps, executeWorkflow]);

  const getStepIcon = (type: string) => {
    const stepType = stepTypes.find(st => st.type === type);
    return stepType ? stepType.icon : Zap;
  };

  const getStepColor = (type: string) => {
    const stepType = stepTypes.find(st => st.type === type);
    return stepType ? stepType.color : 'text-gray-500';
  };

  return (
    <Card className={cn("h-[700px] flex flex-col", className)}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" />
          Workflow Builder
        </CardTitle>
        <CardDescription>
          Design and build intelligent automation workflows
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col space-y-4">
        {/* Workflow Settings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
          <Input
            placeholder="Workflow name"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
          />
          <Select value={triggerType} onValueChange={setTriggerType}>
            <SelectTrigger>
              <SelectValue placeholder="Trigger type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="manual">Manual</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="webhook">Webhook</SelectItem>
              <SelectItem value="database_change">Database Change</SelectItem>
              <SelectItem value="user_action">User Action</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex gap-2">
            <Button onClick={saveWorkflow} disabled={isBuilding} className="flex-1">
              Save Workflow
            </Button>
            <Button variant="outline" onClick={testWorkflow} disabled={steps.length === 0}>
              <Play className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Textarea
          placeholder="Workflow description"
          value={workflowDescription}
          onChange={(e) => setWorkflowDescription(e.target.value)}
          rows={2}
        />

        {/* Step Palette */}
        <div className="flex gap-2 p-2 bg-muted/30 rounded-lg">
          <span className="text-sm font-medium self-center">Add Step:</span>
          {stepTypes.map((stepType) => {
            const Icon = stepType.icon;
            return (
              <Button
                key={stepType.type}
                variant="outline"
                size="sm"
                onClick={() => addStep(stepType.type)}
                className="flex items-center gap-1"
              >
                <Icon className={cn("h-4 w-4", stepType.color)} />
                {stepType.label}
              </Button>
            );
          })}
        </div>

        {/* Visual Workflow Designer */}
        <div className="flex-1 border rounded-lg relative overflow-auto bg-gradient-to-br from-muted/10 to-muted/30">
          {steps.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
              <div className="text-center">
                <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Add steps to start building your workflow</p>
              </div>
            </div>
          ) : (
            <div className="p-4 min-h-full">
              {/* Steps */}
              {steps.map((step, index) => {
                const Icon = getStepIcon(step.type);
                return (
                  <div key={step.id} className="relative mb-6">
                    <div
                      className={cn(
                        "inline-block bg-background border rounded-lg p-3 cursor-pointer transition-all hover-scale",
                        selectedStep?.id === step.id && "ring-2 ring-primary"
                      )}
                      onClick={() => setSelectedStep(step)}
                      style={{
                        marginLeft: step.position.x,
                        marginTop: index * 20
                      }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={cn("h-4 w-4", getStepColor(step.type))} />
                        <span className="font-medium text-sm">{step.title}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteStep(step.id);
                          }}
                          className="h-6 w-6 p-0 ml-auto"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {step.type.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    {/* Connection Arrow */}
                    {index < steps.length - 1 && (
                      <div className="flex items-center justify-center mt-2">
                        <ArrowDown className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Step Configuration Panel */}
        {selectedStep && (
          <Card className="border-t">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                {React.createElement(getStepIcon(selectedStep.type), {
                  className: cn("h-4 w-4", getStepColor(selectedStep.type))
                })}
                Configure {selectedStep.type.replace('_', ' ')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Step title"
                value={selectedStep.title}
                onChange={(e) => updateStep(selectedStep.id, { title: e.target.value })}
              />
              
              <StepConfigForm 
                step={selectedStep} 
                onUpdate={(config) => updateStep(selectedStep.id, { config })}
              />
            </CardContent>
          </Card>
        )}

        {/* Existing Workflows */}
        {workflows.length > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Existing Workflows</h4>
            <div className="grid gap-2 max-h-32 overflow-y-auto">
              {workflows.slice(0, 3).map((workflow) => (
                <div key={workflow.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <span className="font-medium text-sm">{workflow.name}</span>
                    <Badge variant={workflow.is_active ? "default" : "secondary"} className="ml-2">
                      {workflow.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{workflow.execution_count} runs</span>
                    <span>{workflow.success_rate}% success</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Step Configuration Form Component
const StepConfigForm: React.FC<{
  step: WorkflowStep;
  onUpdate: (config: any) => void;
}> = ({ step, onUpdate }) => {
  const [config, setConfig] = useState(step.config);

  const updateConfig = (key: string, value: any) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onUpdate(newConfig);
  };

  switch (step.type) {
    case 'condition':
      return (
        <div className="space-y-3">
          <Input
            placeholder="Field to check"
            value={config.field || ''}
            onChange={(e) => updateConfig('field', e.target.value)}
          />
          <Select value={config.operator || 'none'} onValueChange={(value) => updateConfig('operator', value === 'none' ? '' : value)}>
            <SelectTrigger>
              <SelectValue placeholder="Operator" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Select operator</SelectItem>
              <SelectItem value="equals">Equals</SelectItem>
              <SelectItem value="not_equals">Not Equals</SelectItem>
              <SelectItem value="greater_than">Greater Than</SelectItem>
              <SelectItem value="less_than">Less Than</SelectItem>
              <SelectItem value="contains">Contains</SelectItem>
            </SelectContent>
          </Select>
          <Input
            placeholder="Value to compare"
            value={config.value || ''}
            onChange={(e) => updateConfig('value', e.target.value)}
          />
        </div>
      );

    case 'action':
      return (
        <div className="space-y-3">
          <Select value={config.actionType || 'none'} onValueChange={(value) => updateConfig('actionType', value === 'none' ? '' : value)}>
            <SelectTrigger>
              <SelectValue placeholder="Action type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Select action type</SelectItem>
              <SelectItem value="send_notification">Send Notification</SelectItem>
              <SelectItem value="update_record">Update Record</SelectItem>
              <SelectItem value="create_task">Create Task</SelectItem>
              <SelectItem value="send_email">Send Email</SelectItem>
            </SelectContent>
          </Select>
          <Textarea
            placeholder="Action configuration (JSON)"
            value={JSON.stringify(config.actionConfig || {}, null, 2)}
            onChange={(e) => {
              try {
                const parsed = JSON.parse(e.target.value);
                updateConfig('actionConfig', parsed);
              } catch (e) {
                // Invalid JSON, don't update
              }
            }}
            rows={4}
          />
        </div>
      );

    case 'ai_decision':
      return (
        <div className="space-y-3">
          <Textarea
            placeholder="Decision criteria and instructions for AI"
            value={config.prompt || ''}
            onChange={(e) => updateConfig('prompt', e.target.value)}
            rows={3}
          />
          <Input
            placeholder="Confidence threshold (0-100)"
            type="number"
            value={config.confidenceThreshold || 80}
            onChange={(e) => updateConfig('confidenceThreshold', parseInt(e.target.value))}
          />
        </div>
      );

    case 'human_approval':
      return (
        <div className="space-y-3">
          <Input
            placeholder="Approval title"
            value={config.title || ''}
            onChange={(e) => updateConfig('title', e.target.value)}
          />
          <Textarea
            placeholder="Approval description"
            value={config.description || ''}
            onChange={(e) => updateConfig('description', e.target.value)}
            rows={2}
          />
          <Select value={config.priority || 'medium'} onValueChange={(value) => updateConfig('priority', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        </div>
      );

    default:
      return (
        <div className="text-sm text-muted-foreground">
          No configuration options for this step type.
        </div>
      );
  }
};

function getDefaultConfig(type: string) {
  switch (type) {
    case 'condition':
      return { field: '', operator: 'equals', value: '' };
    case 'action':
      return { actionType: '', actionConfig: {} };
    case 'ai_decision':
      return { prompt: '', confidenceThreshold: 80 };
    case 'human_approval':
      return { title: '', description: '', priority: 'medium', approvers: [] };
    default:
      return {};
  }
}

export default WorkflowBuilder;
