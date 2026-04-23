import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  Trash2, 
  ArrowRight, 
  Zap,
  GitBranch,
  CheckSquare,
  User,
  Brain,
  Mail,
  MessageSquare,
  Database,
  Timer,
  Code,
  Webhook,
  Copy,
  Save
} from 'lucide-react';
import { useReceptionWorkflows } from '@/hooks/useReceptionWorkflows';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'condition' | 'action' | 'ai_decision' | 'human_approval' | 'email' | 'sms' | 'webhook' | 'delay';
  title: string;
  config: any;
  position: { x: number; y: number };
  connections: string[];
}

interface VisualWorkflowBuilderProps {
  className?: string;
  workflowId?: string;
  onSave?: (workflow: any) => void;
}

const stepTypes = [
  { type: 'trigger', icon: Zap, label: 'Trigger', color: 'text-yellow-500', category: 'start' },
  { type: 'condition', icon: GitBranch, label: 'Condition', color: 'text-blue-500', category: 'logic' },
  { type: 'action', icon: CheckSquare, label: 'Action', color: 'text-green-500', category: 'action' },
  { type: 'ai_decision', icon: Brain, label: 'AI Decision', color: 'text-purple-500', category: 'logic' },
  { type: 'human_approval', icon: User, label: 'Human Approval', color: 'text-orange-500', category: 'action' },
  { type: 'email', icon: Mail, label: 'Send Email', color: 'text-red-500', category: 'communication' },
  { type: 'sms', icon: MessageSquare, label: 'Send SMS', color: 'text-pink-500', category: 'communication' },
  { type: 'webhook', icon: Webhook, label: 'Webhook', color: 'text-indigo-500', category: 'integration' },
  { type: 'delay', icon: Timer, label: 'Delay', color: 'text-gray-500', category: 'utility' },
  { type: 'database', icon: Database, label: 'Database', color: 'text-cyan-500', category: 'data' }
];

const VisualWorkflowBuilder: React.FC<VisualWorkflowBuilderProps> = ({ 
  className, 
  workflowId,
  onSave 
}) => {
  const [workflowName, setWorkflowName] = useState('');
  const [workflowDescription, setWorkflowDescription] = useState('');
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [selectedStep, setSelectedStep] = useState<WorkflowStep | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const [canvasSize, setCanvasSize] = useState({ width: 1200, height: 800 });
  const [zoom, setZoom] = useState(1);
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const { createWorkflow, updateWorkflow, workflows } = useReceptionWorkflows();

  // Load existing workflow if editing
  useEffect(() => {
    if (workflowId && workflows.length > 0) {
      const existingWorkflow = workflows.find(w => w.id === workflowId);
      if (existingWorkflow) {
        setWorkflowName(existingWorkflow.name);
        setWorkflowDescription(existingWorkflow.description || '');
        // Convert existing workflow to visual steps format
        setSteps(convertWorkflowToSteps(existingWorkflow));
      }
    }
  }, [workflowId, workflows]);

  const convertWorkflowToSteps = (workflow: any): WorkflowStep[] => {
    // Convert existing workflow actions to visual steps
    const convertedSteps: WorkflowStep[] = [];
    
    if (workflow.actions && workflow.actions.length > 0) {
      workflow.actions.forEach((action: any, index: number) => {
        convertedSteps.push({
          id: `step_${index}`,
          type: action.type || 'action',
          title: action.name || `Step ${index + 1}`,
          config: action.config || {},
          position: { x: 100 + index * 200, y: 100 },
          connections: index < workflow.actions.length - 1 ? [`step_${index + 1}`] : []
        });
      });
    }
    
    return convertedSteps;
  };

  const addStep = useCallback((type: string, position?: { x: number; y: number }) => {
    const stepType = stepTypes.find(st => st.type === type);
    const newStep: WorkflowStep = {
      id: `step_${Date.now()}`,
      type: type as any,
      title: stepType?.label || 'New Step',
      config: getDefaultConfig(type),
      position: position || { x: 50 + steps.length * 200, y: 100 },
      connections: []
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

  const connectSteps = useCallback((fromId: string, toId: string) => {
    setSteps(prev => prev.map(step => 
      step.id === fromId 
        ? { ...step, connections: [...step.connections, toId] }
        : step
    ));
  }, []);

  const onDragEnd = useCallback((result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;
    
    if (source.droppableId === 'canvas' && destination.droppableId === 'canvas') {
      // Reorder steps on canvas
      const newSteps = Array.from(steps);
      const [reorderedStep] = newSteps.splice(source.index, 1);
      newSteps.splice(destination.index, 0, reorderedStep);
      setSteps(newSteps);
    } else if (source.droppableId === 'palette' && destination.droppableId === 'canvas') {
      // Add new step from palette to canvas
      const stepType = stepTypes[source.index];
      addStep(stepType.type, { x: destination.index * 50, y: 100 });
    }
  }, [steps, addStep]);

  const saveWorkflow = useCallback(async () => {
    if (!workflowName.trim() || steps.length === 0) {
      toast.error('Please provide a workflow name and add at least one step');
      return;
    }

    setIsBuilding(true);
    
    try {
      const workflowData = {
        name: workflowName,
        description: workflowDescription,
        trigger_conditions: getWorkflowTriggers(),
        actions: steps.map(step => ({
          type: step.type,
          name: step.title,
          config: step.config,
          position: step.position,
          connections: step.connections
        })),
        is_active: true,
        workspace_id: '', // Will be set by the hook
        created_by: '' // Will be set by the hook
      };

      if (workflowId) {
        await updateWorkflow({ id: workflowId, ...workflowData });
      } else {
        await createWorkflow(workflowData);
      }

      if (onSave) {
        onSave(workflowData);
      }

      toast.success('Workflow saved successfully');
    } catch (error) {
      toast.error('Failed to save workflow');
    } finally {
      setIsBuilding(false);
    }
  }, [workflowName, workflowDescription, steps, workflowId, createWorkflow, updateWorkflow, onSave]);

  const getWorkflowTriggers = () => {
    const triggers = steps.filter(step => step.type === 'trigger');
    return triggers.reduce((acc, trigger) => {
      return { ...acc, ...trigger.config };
    }, {});
  };

  const duplicateStep = useCallback((stepId: string) => {
    const stepToDuplicate = steps.find(step => step.id === stepId);
    if (stepToDuplicate) {
      const duplicatedStep: WorkflowStep = {
        ...stepToDuplicate,
        id: `step_${Date.now()}`,
        title: `${stepToDuplicate.title} (Copy)`,
        position: {
          x: stepToDuplicate.position.x + 50,
          y: stepToDuplicate.position.y + 50
        },
        connections: []
      };
      setSteps(prev => [...prev, duplicatedStep]);
    }
  }, [steps]);

  const getStepIcon = (type: string) => {
    const stepType = stepTypes.find(st => st.type === type);
    return stepType ? stepType.icon : Zap;
  };

  const getStepColor = (type: string) => {
    const stepType = stepTypes.find(st => st.type === type);
    return stepType ? stepType.color : 'text-gray-500';
  };

  const groupedStepTypes = stepTypes.reduce((acc, stepType) => {
    const category = stepType.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(stepType);
    return acc;
  }, {} as Record<string, typeof stepTypes>);

  return (
    <div className={cn("h-[800px] flex flex-col bg-muted/30 rounded-lg overflow-hidden", className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between p-4 border-b bg-background/50">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            <h2 className="font-semibold">Visual Workflow Builder</h2>
          </div>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Workflow name"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              className="w-48"
            />
            <Button onClick={saveWorkflow} disabled={isBuilding} size="sm">
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant="outline">{steps.length} steps</Badge>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setZoom(zoom === 1 ? 0.75 : 1)}
          >
            Zoom {zoom === 1 ? '75%' : '100%'}
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Step Palette */}
        <div className="w-64 border-r bg-background/30 p-4 overflow-y-auto">
          <h3 className="font-medium mb-4">Components</h3>
          
          {Object.entries(groupedStepTypes).map(([category, types]) => (
            <div key={category} className="mb-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-2 capitalize">
                {category}
              </h4>
              <div className="space-y-1">
                {types.map((stepType) => {
                  const Icon = stepType.icon;
                  return (
                    <Button
                      key={stepType.type}
                      variant="ghost"
                      size="sm"
                      onClick={() => addStep(stepType.type)}
                      className="w-full justify-start gap-2 h-8"
                    >
                      <Icon className={cn("h-4 w-4", stepType.color)} />
                      {stepType.label}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-auto" ref={canvasRef}>
          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="canvas" direction="horizontal">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="relative min-w-full min-h-full p-8"
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                    width: canvasSize.width,
                    height: canvasSize.height,
                    backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)',
                    backgroundSize: '20px 20px'
                  }}
                >
                  {steps.length === 0 ? (
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Settings className="h-16 w-16 mx-auto mb-4 opacity-30" />
                        <p className="text-lg font-medium">Start Building Your Workflow</p>
                        <p className="text-sm">Drag components from the left panel or click to add</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Render connections */}
                      <svg className="absolute inset-0 w-full h-full pointer-events-none">
                        {steps.map(step => 
                          step.connections.map(connectionId => {
                            const connectedStep = steps.find(s => s.id === connectionId);
                            if (!connectedStep) return null;
                            
                            return (
                              <line
                                key={`${step.id}-${connectionId}`}
                                x1={step.position.x + 100}
                                y1={step.position.y + 30}
                                x2={connectedStep.position.x}
                                y2={connectedStep.position.y + 30}
                                stroke="hsl(var(--primary))"
                                strokeWidth="2"
                                markerEnd="url(#arrowhead)"
                              />
                            );
                          })
                        )}
                        <defs>
                          <marker
                            id="arrowhead"
                            markerWidth="10"
                            markerHeight="7"
                            refX="9"
                            refY="3.5"
                            orient="auto"
                          >
                            <polygon
                              points="0 0, 10 3.5, 0 7"
                              fill="hsl(var(--primary))"
                            />
                          </marker>
                        </defs>
                      </svg>

                      {/* Render steps */}
                      {steps.map((step, index) => {
                        const Icon = getStepIcon(step.type);
                        return (
                          <Draggable key={step.id} draggableId={step.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={cn(
                                  "absolute bg-background border-2 rounded-lg p-3 cursor-pointer transition-all hover:shadow-md min-w-[200px]",
                                  selectedStep?.id === step.id && "ring-2 ring-primary border-primary",
                                  snapshot.isDragging && "shadow-lg scale-105"
                                )}
                                style={{
                                  left: step.position.x,
                                  top: step.position.y,
                                  ...provided.draggableProps.style
                                }}
                                onClick={() => setSelectedStep(step)}
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  <Icon className={cn("h-4 w-4", getStepColor(step.type))} />
                                  <span className="font-medium text-sm flex-1">{step.title}</span>
                                  <div className="flex gap-1">
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        duplicateStep(step.id);
                                      }}
                                      className="h-6 w-6 p-0"
                                    >
                                      <Copy className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        deleteStep(step.id);
                                      }}
                                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  {step.type.replace('_', ' ')}
                                </Badge>
                                
                                {/* Connection handles */}
                                <div className="absolute -right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-primary rounded-full border-2 border-background opacity-0 hover:opacity-100 transition-opacity cursor-pointer" />
                                <div className="absolute -left-2 top-1/2 transform -translate-y-1/2 w-4 h-4 bg-primary rounded-full border-2 border-background opacity-0 hover:opacity-100 transition-opacity cursor-pointer" />
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                    </>
                  )}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
        </div>

        {/* Properties Panel */}
        {selectedStep && (
          <div className="w-80 border-l bg-background/30 p-4 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">Step Properties</h3>
                <Input
                  placeholder="Step title"
                  value={selectedStep.title}
                  onChange={(e) => updateStep(selectedStep.id, { title: e.target.value })}
                />
              </div>
              
              <StepConfigForm 
                step={selectedStep} 
                onUpdate={(config) => updateStep(selectedStep.id, { config })}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Step Configuration Form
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

  const renderConfigFields = () => {
    switch (step.type) {
      case 'trigger':
        return (
          <div className="space-y-3">
            <Select value={config.triggerType || 'none'} onValueChange={(value) => updateConfig('triggerType', value === 'none' ? '' : value)}>
              <SelectTrigger>
                <SelectValue placeholder="Trigger type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="visitor_checkin">Visitor Check-in</SelectItem>
                <SelectItem value="time_based">Time-based</SelectItem>
                <SelectItem value="webhook">Webhook</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
              </SelectContent>
            </Select>
            
            {config.triggerType === 'time_based' && (
              <Input
                placeholder="Cron expression (e.g., 0 9 * * *)"
                value={config.cronExpression || ''}
                onChange={(e) => updateConfig('cronExpression', e.target.value)}
              />
            )}
          </div>
        );

      case 'email':
        return (
          <div className="space-y-3">
            <Input
              placeholder="To email"
              value={config.to || ''}
              onChange={(e) => updateConfig('to', e.target.value)}
            />
            <Input
              placeholder="Subject"
              value={config.subject || ''}
              onChange={(e) => updateConfig('subject', e.target.value)}
            />
            <Textarea
              placeholder="Email template"
              value={config.template || ''}
              onChange={(e) => updateConfig('template', e.target.value)}
              rows={3}
            />
          </div>
        );

      case 'webhook':
        return (
          <div className="space-y-3">
            <Input
              placeholder="Webhook URL"
              value={config.url || ''}
              onChange={(e) => updateConfig('url', e.target.value)}
            />
            <Select value={config.method || 'POST'} onValueChange={(value) => updateConfig('method', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
              </SelectContent>
            </Select>
            <Textarea
              placeholder="Request payload (JSON)"
              value={config.payload || ''}
              onChange={(e) => updateConfig('payload', e.target.value)}
              rows={3}
            />
          </div>
        );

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

      case 'delay':
        return (
          <div className="space-y-3">
            <Input
              placeholder="Delay duration (minutes)"
              type="number"
              value={config.delayMinutes || 0}
              onChange={(e) => updateConfig('delayMinutes', parseInt(e.target.value))}
            />
            <Textarea
              placeholder="Delay reason"
              value={config.reason || ''}
              onChange={(e) => updateConfig('reason', e.target.value)}
              rows={2}
            />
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

  return (
    <div className="space-y-4">
      <div>
        <h4 className="font-medium mb-2">Configuration</h4>
        {renderConfigFields()}
      </div>
    </div>
  );
};

function getDefaultConfig(type: string) {
  switch (type) {
    case 'trigger':
      return { triggerType: 'manual' };
    case 'condition':
      return { field: '', operator: 'equals', value: '' };
    case 'email':
      return { to: '', subject: '', template: '' };
    case 'webhook':
      return { url: '', method: 'POST', payload: '{}' };
    case 'ai_decision':
      return { prompt: '', confidenceThreshold: 80 };
    case 'delay':
      return { delayMinutes: 5, reason: '' };
    case 'human_approval':
      return { title: '', description: '', priority: 'medium' };
    default:
      return {};
  }
}

export default VisualWorkflowBuilder;