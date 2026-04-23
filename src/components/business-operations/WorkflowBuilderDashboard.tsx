import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { businessProcessService, type AutomationWorkflow, type WorkflowTemplate } from '@/services/businessProcessService';
import { useToast } from '@/hooks/use-toast';
import { 
  Plus, 
  Play, 
  Pause, 
  Edit, 
  Copy, 
  Trash2,
  GitBranch,
  Mail,
  CheckSquare,
  Link,
  Users,
  Clock,
  Zap,
  Settings,
  FileText,
  Download,
  Star,
  Eye,
  Activity
} from 'lucide-react';

interface WorkflowBuilderDashboardProps {
  workspaceId: string;
}

export const WorkflowBuilderDashboard: React.FC<WorkflowBuilderDashboardProps> = ({
  workspaceId
}) => {
  const { toast } = useToast();
  const [workflows, setWorkflows] = useState<AutomationWorkflow[]>([]);
  const [templates, setTemplates] = useState<WorkflowTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<AutomationWorkflow | null>(null);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    category: 'general',
    trigger_type: 'manual'
  });

  useEffect(() => {
    loadWorkflows();
    loadTemplates();
  }, [workspaceId]);

  const loadWorkflows = async () => {
    try {
      const data = await businessProcessService.getWorkflows(workspaceId);
      setWorkflows(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load workflows.",
        variant: "destructive"
      });
    }
  };

  const loadTemplates = async () => {
    try {
      const data = await businessProcessService.getWorkflowTemplates();
      setTemplates(data);
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  };

  const handleCreateWorkflow = async () => {
    try {
      setLoading(true);
      
      const workflowData = {
        ...newWorkflow,
        workspace_id: workspaceId,
        workflow_definition: {
          nodes: [],
          edges: [],
          variables: {}
        },
        visual_layout: {
          zoom: 1,
          position: { x: 0, y: 0 }
        }
      };

      const workflowId = await businessProcessService.createWorkflow(workflowData);
      
      toast({
        title: "Workflow Created",
        description: "New workflow has been created successfully."
      });
      
      loadWorkflows();
      setNewWorkflow({
        name: '',
        description: '',
        category: 'general',
        trigger_type: 'manual'
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create workflow.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFromTemplate = async (templateId: string) => {
    try {
      const workflowId = await businessProcessService.createWorkflowFromTemplate(templateId, workspaceId);
      
      toast({
        title: "Workflow Created",
        description: "Workflow created from template successfully."
      });
      
      loadWorkflows();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create workflow from template.",
        variant: "destructive"
      });
    }
  };

  const handleToggleWorkflow = async (workflow: AutomationWorkflow) => {
    try {
      await businessProcessService.updateWorkflow(workflow.id, {
        is_active: !workflow.is_active
      });
      
      toast({
        title: workflow.is_active ? "Workflow Paused" : "Workflow Activated",
        description: `Workflow has been ${workflow.is_active ? 'paused' : 'activated'}.`
      });
      
      loadWorkflows();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update workflow status.",
        variant: "destructive"
      });
    }
  };

  const handleExecuteWorkflow = async (workflow: AutomationWorkflow) => {
    try {
      const executionId = await businessProcessService.executeWorkflow(workflow.id, {
        manual_trigger: true,
        triggered_by: 'user'
      }, workspaceId);
      
      toast({
        title: "Workflow Executed",
        description: "Workflow execution has been started."
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to execute workflow.",
        variant: "destructive"
      });
    }
  };

  const getNodeIcon = (nodeType: string) => {
    const nodeTypes = businessProcessService.getWorkflowNodeTypes();
    const nodeConfig = nodeTypes.find(n => n.type === nodeType);
    
    switch (nodeConfig?.icon) {
      case 'Play': return Play;
      case 'GitBranch': return GitBranch;
      case 'Mail': return Mail;
      case 'CheckSquare': return CheckSquare;
      case 'Link': return Link;
      case 'Users': return Users;
      case 'Clock': return Clock;
      default: return Zap;
    }
  };

  const WorkflowCard = ({ workflow }: { workflow: AutomationWorkflow }) => {
    const nodeCount = workflow.workflow_definition?.nodes?.length || 0;
    const Icon = getNodeIcon(workflow.trigger_type);

    return (
      <Card className="relative hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className={`p-2 rounded-lg ${
                workflow.is_active ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
              }`}>
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-lg">{workflow.name}</CardTitle>
                <CardDescription>{workflow.description}</CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant={workflow.is_active ? 'default' : 'secondary'}>
                {workflow.is_active ? 'Active' : 'Paused'}
              </Badge>
              <Switch 
                checked={workflow.is_active}
                onCheckedChange={() => handleToggleWorkflow(workflow)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Nodes:</span>
              <div className="font-medium">{nodeCount}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Category:</span>
              <div className="font-medium capitalize">{workflow.category}</div>
            </div>
            <div>
              <span className="text-muted-foreground">Version:</span>
              <div className="font-medium">v{workflow.version}</div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex space-x-2">
              <Button variant="outline" size="sm">
                <Edit className="h-4 w-4 mr-1" />
                Edit
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => handleExecuteWorkflow(workflow)}
                disabled={!workflow.is_active}
              >
                <Play className="h-4 w-4 mr-1" />
                Run
              </Button>
            </div>
            <div className="flex space-x-1">
              <Button variant="ghost" size="sm">
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Eye className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
        
        {workflow.is_active && (
          <div className="absolute top-3 right-3">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        )}
      </Card>
    );
  };

  const TemplateCard = ({ template }: { template: WorkflowTemplate }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-base">{template.name}</CardTitle>
            <CardDescription className="text-sm">{template.description}</CardDescription>
          </div>
          <div className="flex items-center space-x-1 text-sm text-muted-foreground">
            <Star className="h-3 w-3" />
            <span>{template.rating.toFixed(1)}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-xs text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Download className="h-3 w-3" />
              <span>{template.download_count}</span>
            </div>
            <Badge variant="outline" className="text-xs">
              {template.category}
            </Badge>
            {template.industry && (
              <Badge variant="outline" className="text-xs">
                {template.industry}
              </Badge>
            )}
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => handleCreateFromTemplate(template.id)}
          >
            <Plus className="h-4 w-4 mr-1" />
            Use
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const QuickStats = () => {
    const activeWorkflows = workflows.filter(w => w.is_active).length;
    const totalNodes = workflows.reduce((sum, w) => sum + (w.workflow_definition?.nodes?.length || 0), 0);

    return (
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold">{workflows.length}</div>
            <p className="text-xs text-muted-foreground">Total Workflows</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{activeWorkflows}</div>
            <p className="text-xs text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{totalNodes}</div>
            <p className="text-xs text-muted-foreground">Total Nodes</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{templates.length}</div>
            <p className="text-xs text-muted-foreground">Templates Available</p>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Workflow Builder</h2>
          <p className="text-muted-foreground">
            Create and manage automated business processes with visual workflow builder
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Browse Templates
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Workflow
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Workflow</DialogTitle>
                <DialogDescription>
                  Start building a new automated workflow
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label>Workflow Name</Label>
                  <Input
                    value={newWorkflow.name}
                    onChange={(e) => setNewWorkflow(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Lead Nurturing Workflow"
                  />
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newWorkflow.description}
                    onChange={(e) => setNewWorkflow(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this workflow does..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Category</Label>
                    <Select 
                      value={newWorkflow.category}
                      onValueChange={(value) => setNewWorkflow(prev => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="sales">Sales</SelectItem>
                        <SelectItem value="marketing">Marketing</SelectItem>
                        <SelectItem value="support">Support</SelectItem>
                        <SelectItem value="hr">Human Resources</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Trigger Type</Label>
                    <Select 
                      value={newWorkflow.trigger_type}
                      onValueChange={(value) => setNewWorkflow(prev => ({ ...prev, trigger_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">Manual</SelectItem>
                        <SelectItem value="scheduled">Scheduled</SelectItem>
                        <SelectItem value="webhook">Webhook</SelectItem>
                        <SelectItem value="form_submission">Form Submission</SelectItem>
                        <SelectItem value="email_received">Email Received</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  onClick={handleCreateWorkflow} 
                  disabled={loading || !newWorkflow.name}
                  className="w-full"
                >
                  {loading ? 'Creating...' : 'Create Workflow'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <QuickStats />

      <Tabs defaultValue="workflows" className="space-y-4">
        <TabsList>
          <TabsTrigger value="workflows">My Workflows</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-4">
          {workflows.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <Zap className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No workflows yet</h3>
                <p className="text-muted-foreground text-center">
                  Create your first workflow to automate business processes
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {workflows.map(workflow => (
                <WorkflowCard key={workflow.id} workflow={workflow} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map(template => (
              <TemplateCard key={template.id} template={template} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="executions" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Workflow Executions</h3>
              <p className="text-muted-foreground">
                Track and monitor workflow execution history and performance
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};