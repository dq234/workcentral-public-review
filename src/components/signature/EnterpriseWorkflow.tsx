import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Workflow, 
  Plus, 
  Play, 
  Pause, 
  Settings, 
  Users, 
  Clock, 
  Mail, 
  Bell, 
  Zap, 
  GitBranch, 
  Filter, 
  Calendar,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowRight,
  Copy,
  Edit3,
  Trash2,
  Eye
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import WorkflowStepBuilder from './WorkflowStepBuilder';
import { toast } from 'sonner';

interface WorkflowStep {
  id: string;
  type: 'send' | 'reminder' | 'escalation' | 'approval' | 'conditional';
  name: string;
  description: string;
  delay?: number;
  conditions?: any[];
  recipients?: string[];
  isActive: boolean;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  status: 'active' | 'draft' | 'paused';
  steps: WorkflowStep[];
  usage: number;
  successRate: number;
  lastModified: string;
}

const EnterpriseWorkflow: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([
    {
      id: '1',
      name: 'Contract Approval Process',
      description: 'Multi-stage approval workflow for high-value contracts',
      trigger: 'document_value > $50000',
      status: 'active',
      steps: [
        {
          id: 's1',
          type: 'send',
          name: 'Send to Legal Review',
          description: 'Route to legal team for compliance check',
          recipients: ['legal@company.com'],
          isActive: true
        },
        {
          id: 's2',
          type: 'approval',
          name: 'Finance Approval',
          description: 'Require CFO approval for high-value contracts',
          delay: 24,
          recipients: ['cfo@company.com'],
          isActive: true
        },
        {
          id: 's3',
          type: 'conditional',
          name: 'Executive Sign-off',
          description: 'CEO approval required for contracts > $100K',
          conditions: [{ field: 'value', operator: '>', value: 100000 }],
          recipients: ['ceo@company.com'],
          isActive: true
        }
      ],
      usage: 247,
      successRate: 94.3,
      lastModified: '2024-01-10'
    },
    {
      id: '2',
      name: 'HR Document Workflow',
      description: 'Automated employee onboarding document flow',
      trigger: 'document_type = "employment"',
      status: 'active',
      steps: [
        {
          id: 's4',
          type: 'send',
          name: 'Send to Employee',
          description: 'Initial document delivery',
          recipients: [],
          isActive: true
        },
        {
          id: 's5',
          type: 'reminder',
          name: 'First Reminder',
          description: 'Gentle reminder after 2 days',
          delay: 48,
          isActive: true
        },
        {
          id: 's6',
          type: 'escalation',
          name: 'HR Escalation',
          description: 'Escalate to HR manager after 5 days',
          delay: 120,
          recipients: ['hr-manager@company.com'],
          isActive: true
        }
      ],
      usage: 1834,
      successRate: 97.8,
      lastModified: '2024-01-08'
    }
  ]);

  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildingWorkflow, setBuildingWorkflow] = useState<Workflow | null>(null);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    category: 'all',
    sortBy: 'usage'
  });
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger: 'manual'
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      case 'paused': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getStepIcon = (type: string) => {
    switch (type) {
      case 'send': return <Mail className="h-4 w-4" />;
      case 'reminder': return <Clock className="h-4 w-4" />;
      case 'escalation': return <AlertCircle className="h-4 w-4" />;
      case 'approval': return <CheckCircle2 className="h-4 w-4" />;
      case 'conditional': return <GitBranch className="h-4 w-4" />;
      default: return <Workflow className="h-4 w-4" />;
    }
  };

  const handleCreateWorkflow = () => {
    if (!newWorkflow.name) {
      toast.error('Please enter a workflow name');
      return;
    }

    const workflow: Workflow = {
      id: Date.now().toString(),
      name: newWorkflow.name,
      description: newWorkflow.description,
      trigger: newWorkflow.trigger,
      status: 'draft',
      steps: [],
      usage: 0,
      successRate: 0,
      lastModified: new Date().toISOString().split('T')[0]
    };

    setWorkflows(prev => [workflow, ...prev]);
    setNewWorkflow({ name: '', description: '', trigger: 'manual' });
    setIsCreating(false);
    toast.success('Workflow created successfully');
  };

  const toggleWorkflowStatus = (workflowId: string) => {
    setWorkflows(prev => prev.map(w => 
      w.id === workflowId 
        ? { ...w, status: w.status === 'active' ? 'paused' : 'active' }
        : w
    ));
    toast.success('Workflow status updated');
  };

  const duplicateWorkflow = (workflow: Workflow) => {
    const duplicated: Workflow = {
      ...workflow,
      id: Date.now().toString(),
      name: `${workflow.name} (Copy)`,
      status: 'draft',
      usage: 0,
      lastModified: new Date().toISOString().split('T')[0]
    };
    setWorkflows(prev => [duplicated, ...prev]);
    toast.success('Workflow duplicated successfully');
  };

  const deleteWorkflow = (workflowId: string) => {
    if (window.confirm('Are you sure you want to delete this workflow?')) {
      setWorkflows(prev => prev.filter(w => w.id !== workflowId));
      toast.success('Workflow deleted successfully');
    }
  };

  const openWorkflowBuilder = (workflow?: Workflow) => {
    setBuildingWorkflow(workflow || null);
    setIsBuilding(true);
  };

  const handleWorkflowSave = (steps: any[]) => {
    if (buildingWorkflow) {
      // Update existing workflow
      setWorkflows(prev => prev.map(w => 
        w.id === buildingWorkflow.id 
          ? { ...w, steps, lastModified: new Date().toISOString().split('T')[0] }
          : w
      ));
      toast.success('Workflow updated successfully');
    } else {
      // This shouldn't happen as we create workflows first, then edit them
      toast.error('No workflow selected for editing');
    }
    setIsBuilding(false);
    setBuildingWorkflow(null);
  };

  const handleBuilderCancel = () => {
    setIsBuilding(false);
    setBuildingWorkflow(null);
  };

  // Filter and sort workflows
  const filteredWorkflows = workflows
    .filter(workflow => {
      if (filters.status !== 'all' && workflow.status !== filters.status) return false;
      return true;
    })
    .sort((a, b) => {
      switch (filters.sortBy) {
        case 'usage':
          return b.usage - a.usage;
        case 'success':
          return b.successRate - a.successRate;
        case 'name':
          return a.name.localeCompare(b.name);
        case 'created':
          return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
        default:
          return 0;
      }
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Enterprise Workflows
          </h2>
          <p className="text-muted-foreground">Advanced automation and approval processes</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Filter Workflows</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="paused">Paused</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Sort By</Label>
                  <Select value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usage">Usage Count</SelectItem>
                      <SelectItem value="success">Success Rate</SelectItem>
                      <SelectItem value="name">Name (A-Z)</SelectItem>
                      <SelectItem value="created">Recently Modified</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => {
                    setFilters({ status: 'all', category: 'all', sortBy: 'usage' });
                  }}>
                    Reset
                  </Button>
                  <Button onClick={() => setIsFilterOpen(false)}>
                    Apply Filters
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Workflow
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Workflow</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Workflow Name</Label>
                  <Input
                    value={newWorkflow.name}
                    onChange={(e) => setNewWorkflow(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter workflow name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    value={newWorkflow.description}
                    onChange={(e) => setNewWorkflow(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this workflow does"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Trigger Condition</Label>
                  <Select value={newWorkflow.trigger} onValueChange={(value) => setNewWorkflow(prev => ({ ...prev, trigger: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="manual">Manual Trigger</SelectItem>
                      <SelectItem value="document_uploaded">Document Uploaded</SelectItem>
                      <SelectItem value="document_sent">Document Sent</SelectItem>
                      <SelectItem value="high_value">High Value Contract</SelectItem>
                      <SelectItem value="specific_type">Specific Document Type</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setIsCreating(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateWorkflow}>
                    Create Workflow
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList>
          <TabsTrigger value="workflows">All Workflows</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-6">
          {/* Workflow Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredWorkflows.map((workflow) => (
              <Card key={workflow.id} className="relative group hover:shadow-lg transition-all duration-200">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{workflow.name}</CardTitle>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {workflow.description}
                      </p>
                    </div>
                    <Badge className={getStatusColor(workflow.status)}>
                      {workflow.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Workflow Steps Preview */}
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Steps ({workflow.steps.length})
                    </p>
                    <div className="flex items-center gap-2 overflow-x-auto">
                      {workflow.steps.slice(0, 4).map((step, index) => (
                        <div key={step.id} className="flex items-center gap-1 flex-shrink-0">
                          <div className={`p-1.5 rounded-full ${step.isActive ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'}`}>
                            {getStepIcon(step.type)}
                          </div>
                          {index < Math.min(workflow.steps.length - 1, 3) && (
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                      {workflow.steps.length > 4 && (
                        <span className="text-xs text-muted-foreground">+{workflow.steps.length - 4} more</span>
                      )}
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                    <div className="text-center">
                      <p className="text-lg font-bold">{workflow.usage}</p>
                      <p className="text-xs text-muted-foreground">Usage</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-green-600">{workflow.successRate}%</p>
                      <p className="text-xs text-muted-foreground">Success Rate</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleWorkflowStatus(workflow.id)}
                        className="h-8 w-8 p-0"
                      >
                        {workflow.status === 'active' ? 
                          <Pause className="h-4 w-4" /> : 
                          <Play className="h-4 w-4" />
                        }
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedWorkflow(workflow)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => duplicateWorkflow(workflow)}
                        className="h-8 w-8 p-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openWorkflowBuilder(workflow)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit3 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteWorkflow(workflow.id)}
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Empty State */}
          {workflows.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Workflow className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No workflows yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first automated workflow to streamline document processes
                </p>
                <Button onClick={() => setIsCreating(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Your First Workflow
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[
              {
                name: 'Contract Approval',
                description: 'Multi-stage approval process for contracts',
                category: 'Legal',
                steps: 4,
                usage: 156
              },
              {
                name: 'Employee Onboarding',
                description: 'Automated new hire document workflow',
                category: 'HR',
                steps: 6,
                usage: 234
              },
              {
                name: 'Vendor Agreement',
                description: 'Vendor contract processing workflow',
                category: 'Procurement',
                steps: 3,
                usage: 89
              }
            ].map((template, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{template.description}</p>
                    </div>
                    <Badge variant="secondary">{template.category}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      {template.steps} steps • {template.usage} uses
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => {
                        // Create workflow from template
                        const templateWorkflow: Workflow = {
                          id: Date.now().toString(),
                          name: template.name,
                          description: template.description,
                          trigger: 'manual',
                          status: 'draft',
                          steps: Array.from({ length: template.steps }, (_, i) => ({
                            id: `step-${i}`,
                            type: ['send', 'approval', 'reminder', 'escalation'][i % 4] as any,
                            name: `Step ${i + 1}`,
                            description: `Template step ${i + 1}`,
                            isActive: true
                          })),
                          usage: 0,
                          successRate: 0,
                          lastModified: new Date().toISOString().split('T')[0]
                        };
                        setWorkflows(prev => [templateWorkflow, ...prev]);
                        toast.success(`Created workflow from ${template.name} template`);
                      }}
                    >
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Workflow Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {workflows.map((workflow) => (
                    <div key={workflow.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{workflow.name}</p>
                        <p className="text-sm text-muted-foreground">{workflow.usage} executions</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-green-600">{workflow.successRate}%</p>
                        <p className="text-xs text-muted-foreground">Success rate</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Automation Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">2,341</p>
                    <p className="text-sm text-muted-foreground">Hours Saved</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">94.7%</p>
                    <p className="text-sm text-muted-foreground">Automation Rate</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Manual Processing Eliminated</span>
                    <span className="font-medium">87%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Average Processing Time</span>
                    <span className="font-medium text-green-600">-68%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Error Rate Reduction</span>
                    <span className="font-medium text-green-600">-92%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Workflow Detail Modal */}
      {selectedWorkflow && (
        <Dialog open={!!selectedWorkflow} onOpenChange={() => setSelectedWorkflow(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>{selectedWorkflow.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-2xl font-bold">{selectedWorkflow.usage}</p>
                  <p className="text-sm text-muted-foreground">Total Executions</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{selectedWorkflow.successRate}%</p>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <p className="text-2xl font-bold">{selectedWorkflow.steps.length}</p>
                  <p className="text-sm text-muted-foreground">Steps</p>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-4">Workflow Steps</h4>
                <div className="space-y-3">
                  {selectedWorkflow.steps.map((step, index) => (
                    <div key={step.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center">
                          {index + 1}
                        </span>
                        {getStepIcon(step.type)}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-medium">{step.name}</h5>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                        {step.delay && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Delay: {step.delay} hours
                          </p>
                        )}
                      </div>
                      <Switch checked={step.isActive} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Workflow Builder Dialog */}
      <Dialog open={isBuilding} onOpenChange={setIsBuilding}>
        <DialogContent className="max-w-7xl h-[90vh]">
          <DialogHeader>
            <DialogTitle>
              {buildingWorkflow ? `Edit ${buildingWorkflow.name}` : 'Create Workflow'}
            </DialogTitle>
          </DialogHeader>
          <WorkflowStepBuilder
            initialSteps={buildingWorkflow?.steps || []}
            onSave={handleWorkflowSave}
            onCancel={handleBuilderCancel}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EnterpriseWorkflow;