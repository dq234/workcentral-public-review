import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Workflow, 
  Plus, 
  Settings, 
  Play, 
  Pause,
  Edit,
  Trash2,
  Clock,
  User,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Mail,
  Bell,
  Shield
} from 'lucide-react';

interface WorkflowStep {
  id: string;
  type: 'approval' | 'notification' | 'action' | 'condition';
  name: string;
  config: Record<string, any>;
  position: { x: number; y: number };
}

interface VisitorWorkflow {
  id: string;
  name: string;
  description: string;
  trigger: 'visitor_register' | 'visitor_checkin' | 'badge_request' | 'manual';
  isActive: boolean;
  steps: WorkflowStep[];
  conditions: {
    visitorType?: string[];
    purpose?: string[];
    timeOfDay?: { start: string; end: string };
  };
  createdAt: Date;
  lastUsed?: Date;
}

export const CustomWorkflows: React.FC = () => {
  const { toast } = useToast();
  const [workflows, setWorkflows] = useState<VisitorWorkflow[]>([
    {
      id: '1',
      name: 'VIP Visitor Approval',
      description: 'Special approval process for VIP visitors',
      trigger: 'visitor_register',
      isActive: true,
      steps: [
        {
          id: 'step1',
          type: 'condition',
          name: 'Check VIP Status',
          config: { field: 'visitor_type', operator: 'equals', value: 'VIP' },
          position: { x: 100, y: 100 }
        },
        {
          id: 'step2',
          type: 'approval',
          name: 'Manager Approval',
          config: { approver: 'manager', timeout: 3600 },
          position: { x: 300, y: 100 }
        },
        {
          id: 'step3',
          type: 'notification',
          name: 'Notify Security',
          config: { recipient: 'security', message: 'VIP visitor approved' },
          position: { x: 500, y: 100 }
        }
      ],
      conditions: {
        visitorType: ['VIP', 'Executive'],
        purpose: ['Meeting', 'Presentation']
      },
      createdAt: new Date('2024-01-15'),
      lastUsed: new Date('2024-01-22')
    },
    {
      id: '2',
      name: 'After Hours Access',
      description: 'Additional security checks for after-hours visitors',
      trigger: 'visitor_checkin',
      isActive: true,
      steps: [
        {
          id: 'step1',
          type: 'condition',
          name: 'Check Time',
          config: { field: 'time', operator: 'outside', value: '09:00-17:00' },
          position: { x: 100, y: 100 }
        },
        {
          id: 'step2',
          type: 'approval',
          name: 'Security Approval',
          config: { approver: 'security', timeout: 1800 },
          position: { x: 300, y: 100 }
        }
      ],
      conditions: {
        timeOfDay: { start: '17:00', end: '09:00' }
      },
      createdAt: new Date('2024-01-10'),
      lastUsed: new Date('2024-01-20')
    }
  ]);

  const [selectedWorkflow, setSelectedWorkflow] = useState<VisitorWorkflow | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState<Partial<VisitorWorkflow>>({
    name: '',
    description: '',
    trigger: 'visitor_register',
    isActive: true,
    steps: [],
    conditions: {}
  });

  const toggleWorkflow = (id: string) => {
    setWorkflows(prev =>
      prev.map(workflow =>
        workflow.id === id
          ? { ...workflow, isActive: !workflow.isActive }
          : workflow
      )
    );

    const workflow = workflows.find(w => w.id === id);
    toast({
      title: "Workflow Updated",
      description: `${workflow?.name} has been ${workflow?.isActive ? 'disabled' : 'enabled'}`,
    });
  };

  const createWorkflow = () => {
    if (!newWorkflow.name || !newWorkflow.description) {
      toast({
        title: "Error",
        description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    const workflow: VisitorWorkflow = {
      id: Date.now().toString(),
      name: newWorkflow.name!,
      description: newWorkflow.description!,
      trigger: newWorkflow.trigger!,
      isActive: true,
      steps: [],
      conditions: {},
      createdAt: new Date()
    };

    setWorkflows(prev => [...prev, workflow]);
    setNewWorkflow({
      name: '',
      description: '',
      trigger: 'visitor_register',
      isActive: true,
      steps: [],
      conditions: {}
    });
    setIsCreating(false);

    toast({
      title: "Workflow Created",
      description: "New workflow has been created successfully",
    });
  };

  const deleteWorkflow = (id: string) => {
    setWorkflows(prev => prev.filter(w => w.id !== id));
    toast({
      title: "Workflow Deleted",
      description: "Workflow has been deleted successfully",
    });
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'approval':
        return <CheckCircle className="h-4 w-4" />;
      case 'notification':
        return <Bell className="h-4 w-4" />;
      case 'action':
        return <Play className="h-4 w-4" />;
      case 'condition':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <Settings className="h-4 w-4" />;
    }
  };

  const getTriggerText = (trigger: string) => {
    switch (trigger) {
      case 'visitor_register':
        return 'Visitor Registration';
      case 'visitor_checkin':
        return 'Visitor Check-in';
      case 'badge_request':
        return 'Badge Request';
      case 'manual':
        return 'Manual Trigger';
      default:
        return trigger;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Custom Workflows</h2>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Workflow
        </Button>
      </div>

      {/* Workflow Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Workflow className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-muted-foreground">Total Workflows</p>
                <p className="text-2xl font-bold">{workflows.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Play className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">
                  {workflows.filter(w => w.isActive).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-muted-foreground">Executions Today</p>
                <p className="text-2xl font-bold">23</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-muted-foreground">Success Rate</p>
                <p className="text-2xl font-bold">98%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflow List */}
      <div className="space-y-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Workflow className="h-5 w-5" />
                  <div>
                    <CardTitle className="text-lg">{workflow.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{workflow.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={workflow.isActive ? 'default' : 'secondary'}>
                    {workflow.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setSelectedWorkflow(workflow)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => toggleWorkflow(workflow.id)}
                  >
                    {workflow.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => deleteWorkflow(workflow.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>Trigger: {getTriggerText(workflow.trigger)}</span>
                <span>•</span>
                <span>Steps: {workflow.steps.length}</span>
                <span>•</span>
                <span>Created: {workflow.createdAt.toLocaleDateString()}</span>
                {workflow.lastUsed && (
                  <>
                    <span>•</span>
                    <span>Last used: {workflow.lastUsed.toLocaleDateString()}</span>
                  </>
                )}
              </div>

              {/* Workflow Steps Preview */}
              <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                {workflow.steps.map((step, index) => (
                  <React.Fragment key={step.id}>
                    <div className="flex items-center space-x-2 px-3 py-1 bg-background rounded-md border">
                      {getStepIcon(step.type)}
                      <span className="text-sm">{step.name}</span>
                    </div>
                    {index < workflow.steps.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </React.Fragment>
                ))}
                {workflow.steps.length === 0 && (
                  <span className="text-sm text-muted-foreground">No steps configured</span>
                )}
              </div>

              {/* Conditions */}
              {Object.keys(workflow.conditions).length > 0 && (
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Conditions:</Label>
                  <div className="flex flex-wrap gap-2">
                    {workflow.conditions.visitorType?.map(type => (
                      <Badge key={type} variant="outline" className="text-xs">
                        Type: {type}
                      </Badge>
                    ))}
                    {workflow.conditions.purpose?.map(purpose => (
                      <Badge key={purpose} variant="outline" className="text-xs">
                        Purpose: {purpose}
                      </Badge>
                    ))}
                    {workflow.conditions.timeOfDay && (
                      <Badge variant="outline" className="text-xs">
                        Time: {workflow.conditions.timeOfDay.start} - {workflow.conditions.timeOfDay.end}
                      </Badge>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Create New Workflow Modal */}
      {isCreating && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Workflow</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Workflow Name</Label>
                <Input
                  value={newWorkflow.name}
                  onChange={(e) => setNewWorkflow({...newWorkflow, name: e.target.value})}
                  placeholder="e.g., Emergency Contact Workflow"
                />
              </div>
              <div className="space-y-2">
                <Label>Trigger Event</Label>
                <Select 
                  value={newWorkflow.trigger} 
                  onValueChange={(value: any) => setNewWorkflow({...newWorkflow, trigger: value})}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="visitor_register">Visitor Registration</SelectItem>
                    <SelectItem value="visitor_checkin">Visitor Check-in</SelectItem>
                    <SelectItem value="badge_request">Badge Request</SelectItem>
                    <SelectItem value="manual">Manual Trigger</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={newWorkflow.description}
                onChange={(e) => setNewWorkflow({...newWorkflow, description: e.target.value})}
                placeholder="Describe what this workflow does..."
                rows={3}
              />
            </div>

            <div className="flex space-x-2">
              <Button onClick={createWorkflow}>
                <Plus className="h-4 w-4 mr-2" />
                Create Workflow
              </Button>
              <Button variant="outline" onClick={() => setIsCreating(false)}>
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workflow Templates */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Templates</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Shield className="h-5 w-5 text-blue-600" />
                  <h4 className="font-medium">Security Clearance</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Multi-step approval for sensitive areas
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Mail className="h-5 w-5 text-green-600" />
                  <h4 className="font-medium">Guest Welcome</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Automated welcome messages and instructions
                </p>
              </CardContent>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-5 w-5 text-orange-600" />
                  <h4 className="font-medium">Time-based Access</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  Different rules for business vs after hours
                </p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};