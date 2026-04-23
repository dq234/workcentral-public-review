
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Zap, Mail, Clock, Users, Plus, Edit, Trash2, Play, Pause } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface WorkflowAction {
  id: string;
  type: 'email' | 'reminder' | 'status_update' | 'assignment';
  delay: number; // in hours
  emailTemplate?: string;
  assignTo?: string;
  newStatus?: string;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: 'application_received' | 'interview_scheduled' | 'interview_completed' | 'offer_sent';
  isActive: boolean;
  actions: WorkflowAction[];
  applicationsProcessed: number;
}

const AutomatedWorkflows: React.FC = () => {
  const { toast } = useToast();
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Application Acknowledgment',
      description: 'Send confirmation email to candidates when they apply',
      trigger: 'application_received',
      isActive: true,
      actions: [
        {
          id: '1',
          type: 'email',
          delay: 0,
          emailTemplate: 'Thank you for your application. We will review it and get back to you soon.'
        }
      ],
      applicationsProcessed: 45
    },
    {
      id: '2',
      name: 'Interview Follow-up',
      description: 'Send reminder and feedback request after interviews',
      trigger: 'interview_completed',
      isActive: true,
      actions: [
        {
          id: '2',
          type: 'reminder',
          delay: 24,
          emailTemplate: 'Please provide feedback for the interview completed yesterday.'
        }
      ],
      applicationsProcessed: 12
    }
  ]);

  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger: 'application_received' as Workflow['trigger'],
    actions: [] as WorkflowAction[]
  });

  const handleCreateWorkflow = () => {
    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      ...formData,
      isActive: true,
      applicationsProcessed: 0
    };

    setWorkflows(prev => [...prev, newWorkflow]);
    setIsCreateDialogOpen(false);
    setFormData({
      name: '',
      description: '',
      trigger: 'application_received',
      actions: []
    });

    toast({
      title: "Workflow Created",
      description: `Workflow "${formData.name}" has been created successfully.`,
    });
  };

  const handleToggleWorkflow = (id: string) => {
    setWorkflows(prev =>
      prev.map(workflow =>
        workflow.id === id ? { ...workflow, isActive: !workflow.isActive } : workflow
      )
    );

    toast({
      title: "Workflow Updated",
      description: "Workflow status has been updated.",
    });
  };

  const handleDeleteWorkflow = (id: string) => {
    setWorkflows(prev => prev.filter(workflow => workflow.id !== id));
    toast({
      title: "Workflow Deleted",
      description: "Workflow has been deleted successfully.",
    });
  };

  const getTriggerLabel = (trigger: Workflow['trigger']) => {
    switch (trigger) {
      case 'application_received': return 'Application Received';
      case 'interview_scheduled': return 'Interview Scheduled';
      case 'interview_completed': return 'Interview Completed';
      case 'offer_sent': return 'Offer Sent';
      default: return trigger;
    }
  };

  const getActionIcon = (type: WorkflowAction['type']) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'reminder': return <Clock className="h-4 w-4" />;
      case 'status_update': return <Zap className="h-4 w-4" />;
      case 'assignment': return <Users className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const workflowTemplates = [
    {
      name: 'New Application Workflow',
      description: 'Automatically process new job applications',
      trigger: 'application_received' as const,
      actions: [
        { id: '1', type: 'email' as const, delay: 0, emailTemplate: 'Thank you for applying!' },
        { id: '2', type: 'reminder' as const, delay: 72, emailTemplate: 'Review new application' }
      ]
    },
    {
      name: 'Interview Reminder Workflow',
      description: 'Send reminders before scheduled interviews',
      trigger: 'interview_scheduled' as const,
      actions: [
        { id: '1', type: 'email' as const, delay: 24, emailTemplate: 'Interview reminder - 24 hours' },
        { id: '2', type: 'email' as const, delay: 2, emailTemplate: 'Interview reminder - 2 hours' }
      ]
    }
  ];

  const createFromTemplate = (template: typeof workflowTemplates[0]) => {
    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      ...template,
      isActive: true,
      applicationsProcessed: 0
    };

    setWorkflows(prev => [...prev, newWorkflow]);
    toast({
      title: "Workflow Created",
      description: `Workflow "${template.name}" has been created from template.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Automated Workflows</h2>
          <p className="text-muted-foreground">
            Automate your recruitment process with smart workflows
          </p>
        </div>
        <div className="flex space-x-2">
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Create Custom
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Custom Workflow</DialogTitle>
                <DialogDescription>
                  Build a custom automated workflow for your recruitment process
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Workflow Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter workflow name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this workflow does"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trigger">Trigger Event</Label>
                  <Select value={formData.trigger} onValueChange={(value: Workflow['trigger']) => setFormData(prev => ({ ...prev, trigger: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="application_received">Application Received</SelectItem>
                      <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                      <SelectItem value="interview_completed">Interview Completed</SelectItem>
                      <SelectItem value="offer_sent">Offer Sent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateWorkflow}>
                  Create Workflow
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Workflow Templates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Quick Start Templates
          </CardTitle>
          <CardDescription>
            Get started quickly with pre-built workflow templates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {workflowTemplates.map((template, index) => (
              <Card key={index} className="border-dashed">
                <CardContent className="p-4">
                  <h4 className="font-medium mb-2">{template.name}</h4>
                  <p className="text-sm text-muted-foreground mb-3">{template.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">
                      {getTriggerLabel(template.trigger)}
                    </Badge>
                    <Button size="sm" onClick={() => createFromTemplate(template)}>
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Workflows */}
      <div className="grid gap-4">
        {workflows.map((workflow) => (
          <Card key={workflow.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="font-semibold text-lg">{workflow.name}</h3>
                    <Badge variant={workflow.isActive ? "default" : "secondary"}>
                      {workflow.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant="outline">
                      {getTriggerLabel(workflow.trigger)}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground mb-4">{workflow.description}</p>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Actions ({workflow.actions.length})</h4>
                    <div className="flex flex-wrap gap-2">
                      {workflow.actions.map((action) => (
                        <div key={action.id} className="flex items-center space-x-1 bg-muted rounded-md px-2 py-1 text-sm">
                          {getActionIcon(action.type)}
                          <span>{action.type.replace('_', ' ')}</span>
                          {action.delay > 0 && (
                            <span className="text-muted-foreground">
                              (after {action.delay}h)
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-muted-foreground">
                    Processed {workflow.applicationsProcessed} applications
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor={`switch-${workflow.id}`} className="text-sm">
                      {workflow.isActive ? 'Active' : 'Inactive'}
                    </Label>
                    <Switch
                      id={`switch-${workflow.id}`}
                      checked={workflow.isActive}
                      onCheckedChange={() => handleToggleWorkflow(workflow.id)}
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDeleteWorkflow(workflow.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {workflows.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No workflows created</h3>
            <p className="text-muted-foreground mb-6">
              Automate your recruitment process with intelligent workflows
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Workflow
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AutomatedWorkflows;
