import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  User,
  Users,
  Crown,
  UserCheck,
} from 'lucide-react';
import { ApprovalChainConfig, ApprovalChainStep, createDefaultApprovalChain } from '../hooks/useLeaveWorkflow';

interface ApprovalChainEditorProps {
  value: ApprovalChainConfig | null;
  onChange: (config: ApprovalChainConfig) => void;
  disabled?: boolean;
}

const STEP_TYPES = [
  { value: 'manager', label: 'Direct Manager', icon: User, description: 'Employee\'s reporting manager' },
  { value: 'hr', label: 'HR Admin', icon: Users, description: 'Workspace HR administrator' },
  { value: 'founder', label: 'Owner/Founder', icon: Crown, description: 'Workspace owner' },
  { value: 'explicit', label: 'Specific User', icon: UserCheck, description: 'Named approver' },
];

const ApprovalChainEditor: React.FC<ApprovalChainEditorProps> = ({
  value,
  onChange,
  disabled = false,
}) => {
  const config = value || createDefaultApprovalChain();

  const updateStep = (index: number, updates: Partial<ApprovalChainStep>) => {
    const newSteps = [...config.steps];
    newSteps[index] = { ...newSteps[index], ...updates };
    onChange({ ...config, steps: newSteps });
  };

  const addStep = () => {
    const newStep: ApprovalChainStep = {
      type: 'hr',
      mode: 'role',
      required: true,
    };
    onChange({ ...config, steps: [...config.steps, newStep] });
  };

  const removeStep = (index: number) => {
    if (config.steps.length <= 1) return;
    const newSteps = config.steps.filter((_, i) => i !== index);
    onChange({ ...config, steps: newSteps });
  };

  const moveStep = (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= config.steps.length) return;
    
    const newSteps = [...config.steps];
    [newSteps[index], newSteps[newIndex]] = [newSteps[newIndex], newSteps[index]];
    onChange({ ...config, steps: newSteps });
  };

  const updateOptions = (key: keyof ApprovalChainConfig['options'], value: boolean) => {
    onChange({
      ...config,
      options: { ...config.options, [key]: value },
    });
  };

  const getStepIcon = (type: string) => {
    const stepType = STEP_TYPES.find(s => s.value === type);
    return stepType?.icon || User;
  };

  return (
    <div className="space-y-4">
      {/* Steps */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Approval Steps</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addStep}
            disabled={disabled}
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Step
          </Button>
        </div>

        {config.steps.map((step, index) => {
          const StepIcon = getStepIcon(step.type);
          
          return (
            <Card key={index} className="relative">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Badge variant="secondary" className="h-6 w-6 p-0 flex items-center justify-center">
                      {index + 1}
                    </Badge>
                    <StepIcon className="h-4 w-4" />
                    {STEP_TYPES.find(s => s.value === step.type)?.label || step.type}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => moveStep(index, 'up')}
                      disabled={disabled || index === 0}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => moveStep(index, 'down')}
                      disabled={disabled || index === config.steps.length - 1}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-destructive"
                      onClick={() => removeStep(index)}
                      disabled={disabled || config.steps.length <= 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Approver Type</Label>
                    <Select
                      value={step.type}
                      onValueChange={(value: ApprovalChainStep['type']) => {
                        const mode = value === 'manager' ? 'direct_manager' : 
                                    value === 'explicit' ? 'explicit_user' : 'role';
                        updateStep(index, { type: value, mode });
                      }}
                      disabled={disabled}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STEP_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            <div className="flex items-center gap-2">
                              <type.icon className="h-4 w-4" />
                              <span>{type.label}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      {STEP_TYPES.find(s => s.value === step.type)?.description}
                    </p>
                  </div>

                  {step.type === 'explicit' && (
                    <div className="space-y-1">
                      <Label className="text-xs">User ID</Label>
                      <Input
                        placeholder="Enter user UUID"
                        value={step.user_id || ''}
                        onChange={(e) => updateStep(index, { user_id: e.target.value })}
                        disabled={disabled}
                      />
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2">
                    <Switch
                      id={`required-${index}`}
                      checked={step.required}
                      onCheckedChange={(checked) => updateStep(index, { required: checked })}
                      disabled={disabled}
                    />
                    <Label htmlFor={`required-${index}`} className="text-xs cursor-pointer">
                      Required step
                    </Label>
                  </div>
                  {!step.required && (
                    <Badge variant="outline" className="text-xs">Optional</Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Options */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Workflow Options</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm">Auto-skip missing approvers</Label>
              <p className="text-xs text-muted-foreground">
                Automatically skip steps if no approver is found (e.g., no manager assigned)
              </p>
            </div>
            <Switch
              checked={config.options.auto_skip_if_missing_approver}
              onCheckedChange={(checked) => updateOptions('auto_skip_if_missing_approver', checked)}
              disabled={disabled}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div>
              <Label className="text-sm">Require all steps</Label>
              <p className="text-xs text-muted-foreground">
                All approval steps must complete before final approval
              </p>
            </div>
            <Switch
              checked={config.options.require_all_steps}
              onCheckedChange={(checked) => updateOptions('require_all_steps', checked)}
              disabled={disabled}
            />
          </div>
        </CardContent>
      </Card>

      {/* Preview */}
      <div className="p-3 bg-muted rounded-lg">
        <Label className="text-xs text-muted-foreground">Workflow Preview</Label>
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {config.steps.map((step, index) => {
            const StepIcon = getStepIcon(step.type);
            return (
              <React.Fragment key={index}>
                <Badge variant={step.required ? 'default' : 'secondary'} className="flex items-center gap-1">
                  <StepIcon className="h-3 w-3" />
                  {STEP_TYPES.find(s => s.value === step.type)?.label}
                </Badge>
                {index < config.steps.length - 1 && (
                  <span className="text-muted-foreground">→</span>
                )}
              </React.Fragment>
            );
          })}
          <span className="text-muted-foreground">→</span>
          <Badge variant="outline" className="bg-success/10 text-success">Approved</Badge>
        </div>
      </div>
    </div>
  );
};

export default ApprovalChainEditor;
