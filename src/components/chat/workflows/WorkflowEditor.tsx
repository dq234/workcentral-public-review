import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface WorkflowStep {
  id: string;
  type: 'trigger' | 'condition' | 'action';
  config: Record<string, any>;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  active: boolean;
  created_at: string;
  executions: number;
}

interface WorkflowEditorProps {
  workflow: Workflow | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (workflow: Workflow) => Promise<void>;
}

export const WorkflowEditor: React.FC<WorkflowEditorProps> = ({
  workflow,
  isOpen,
  onClose,
  onSave
}) => {
  const [editedWorkflow, setEditedWorkflow] = useState<Workflow | null>(workflow);
  const [isSaving, setIsSaving] = useState(false);

  React.useEffect(() => {
    setEditedWorkflow(workflow);
  }, [workflow]);

  if (!editedWorkflow) return null;

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await onSave(editedWorkflow);
      toast.success('Workflow saved successfully');
      onClose();
    } catch (error) {
      toast.error('Failed to save workflow');
      console.error('Error saving workflow:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const addStep = (type: 'trigger' | 'condition' | 'action') => {
    const newStep: WorkflowStep = {
      id: `step_${Date.now()}`,
      type,
      config: type === 'trigger' 
        ? { triggerType: 'keyword', keywords: '' }
        : type === 'action'
        ? { actionType: 'send_message', message: '' }
        : { conditionType: 'contains', value: '' }
    };

    setEditedWorkflow({
      ...editedWorkflow,
      steps: [...editedWorkflow.steps, newStep]
    });
  };

  const removeStep = (stepId: string) => {
    setEditedWorkflow({
      ...editedWorkflow,
      steps: editedWorkflow.steps.filter(s => s.id !== stepId)
    });
  };

  const updateStep = (stepId: string, config: Record<string, any>) => {
    setEditedWorkflow({
      ...editedWorkflow,
      steps: editedWorkflow.steps.map(s => 
        s.id === stepId ? { ...s, config } : s
      )
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Workflow: {editedWorkflow.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Workflow Name</Label>
              <Input
                id="name"
                value={editedWorkflow.name}
                onChange={(e) => setEditedWorkflow({ ...editedWorkflow, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={editedWorkflow.description}
                onChange={(e) => setEditedWorkflow({ ...editedWorkflow, description: e.target.value })}
              />
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Workflow Steps</h3>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => addStep('trigger')}>
                  <Plus className="h-3 w-3 mr-1" />
                  Trigger
                </Button>
                <Button size="sm" variant="outline" onClick={() => addStep('condition')}>
                  <Plus className="h-3 w-3 mr-1" />
                  Condition
                </Button>
                <Button size="sm" variant="outline" onClick={() => addStep('action')}>
                  <Plus className="h-3 w-3 mr-1" />
                  Action
                </Button>
              </div>
            </div>

            {editedWorkflow.steps.map((step, index) => (
              <Card key={step.id} className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{step.type}</Badge>
                    <span className="text-sm text-muted-foreground">Step {index + 1}</span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => removeStep(step.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {step.type === 'trigger' && (
                  <div className="space-y-3">
                    <div>
                      <Label>Trigger Type</Label>
                      <Select
                        value={step.config.triggerType}
                        onValueChange={(value) => updateStep(step.id, { ...step.config, triggerType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="keyword">Keyword</SelectItem>
                          <SelectItem value="event">Event</SelectItem>
                          <SelectItem value="schedule">Schedule</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {step.config.triggerType === 'keyword' && (
                      <div>
                        <Label>Keywords (comma separated)</Label>
                        <Input
                          value={step.config.keywords}
                          onChange={(e) => updateStep(step.id, { ...step.config, keywords: e.target.value })}
                          placeholder="hello, help, support"
                        />
                      </div>
                    )}
                  </div>
                )}

                {step.type === 'action' && (
                  <div className="space-y-3">
                    <div>
                      <Label>Action Type</Label>
                      <Select
                        value={step.config.actionType}
                        onValueChange={(value) => updateStep(step.id, { ...step.config, actionType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="send_message">Send Message</SelectItem>
                          <SelectItem value="send_email">Send Email</SelectItem>
                          <SelectItem value="create_task">Create Task</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    {step.config.actionType === 'send_message' && (
                      <div>
                        <Label>Message</Label>
                        <Textarea
                          value={step.config.message}
                          onChange={(e) => updateStep(step.id, { ...step.config, message: e.target.value })}
                          placeholder="Enter the message to send"
                        />
                      </div>
                    )}
                  </div>
                )}

                {step.type === 'condition' && (
                  <div className="space-y-3">
                    <div>
                      <Label>Condition Type</Label>
                      <Select
                        value={step.config.conditionType}
                        onValueChange={(value) => updateStep(step.id, { ...step.config, conditionType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="contains">Contains</SelectItem>
                          <SelectItem value="equals">Equals</SelectItem>
                          <SelectItem value="greater_than">Greater Than</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Value</Label>
                      <Input
                        value={step.config.value}
                        onChange={(e) => updateStep(step.id, { ...step.config, value: e.target.value })}
                      />
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose} disabled={isSaving}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? 'Saving...' : 'Save Workflow'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
