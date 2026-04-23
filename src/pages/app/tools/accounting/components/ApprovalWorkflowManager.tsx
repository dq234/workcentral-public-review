import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CheckCircle, Clock, XCircle, Plus, Edit, Trash2, Users, FileText } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfile } from '@/hooks/useProfile';

interface ApprovalWorkflow {
  id: string;
  name: string;
  description?: string;
  trigger_type: string;
  steps: any;
  roles_required?: string[];
  is_active: boolean;
  estimated_duration: number;
  created_at: string;
}

interface ApprovalRequest {
  id: string;
  workflow_id: string;
  resource_type: string;
  resource_id: string;
  current_step: number;
  status: string;
  priority: string;
  requested_by: string;
  requested_at: string;
  completed_at?: string;
  metadata: Record<string, any>;
  workflow?: ApprovalWorkflow;
}

export function ApprovalWorkflowManager() {
  const { profile } = useProfile();
  const [workflows, setWorkflows] = useState<ApprovalWorkflow[]>([]);
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger_type: 'manual',
    steps: [{ name: 'Initial Review', approver_role: 'manager', required: true }],
    estimated_duration: 24
  });

  useEffect(() => {
    if (profile?.workspace_id) {
      loadWorkflows();
      loadRequests();
    }
  }, [profile?.workspace_id]);

  const loadWorkflows = async () => {
    try {
      const { data, error } = await supabase
        .from('approval_workflows')
        .select('*')
        .eq('workspace_id', profile?.workspace_id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWorkflows((data as any[])?.map(w => ({
        ...w,
        steps: Array.isArray(w.steps) ? w.steps : []
      })) || []);
    } catch (error) {
      console.error('Error loading workflows:', error);
      toast.error('Failed to load approval workflows');
    }
  };

  const loadRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('approval_requests')
        .select('*')
        .eq('workspace_id', profile?.workspace_id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;

      setRequests((data || []).map((req: any): ApprovalRequest => ({
        id: req.id,
        workflow_id: req.workflow_step_id,
        resource_type: (req.request_data as any)?.resource_type || 'invoice',
        resource_id: (req.request_data as any)?.resource_id || req.id,
        current_step: (req.request_data as any)?.current_step || 1,
        status: req.status || 'pending',
        priority: req.priority || 'medium',
        requested_by: req.requested_by || '',
        requested_at: req.created_at,
        completed_at: req.approved_at || undefined,
        metadata: (req.request_data as Record<string, any>) || {}
      })));
    } catch (error) {
      console.error('Error loading approval requests:', error);
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWorkflow = async () => {
    if (!newWorkflow.name) {
      toast.error('Please provide a workflow name');
      return;
    }

    try {
      const { error } = await supabase
        .from('approval_workflows')
        .insert({
          workspace_id: profile?.workspace_id,
          name: newWorkflow.name,
          description: newWorkflow.description,
          trigger_type: newWorkflow.trigger_type,
          steps: newWorkflow.steps,
          estimated_duration: newWorkflow.estimated_duration,
          is_active: true
        });

      if (error) throw error;

      toast.success('Approval workflow created successfully');
      setShowCreateForm(false);
      setNewWorkflow({
        name: '',
        description: '',
        trigger_type: 'manual',
        steps: [{ name: 'Initial Review', approver_role: 'manager', required: true }],
        estimated_duration: 24
      });
      loadWorkflows();
    } catch (error) {
      console.error('Error creating workflow:', error);
      toast.error('Failed to create approval workflow');
    }
  };

  const toggleWorkflowStatus = async (workflowId: string, isActive: boolean) => {
    try {
      const { error } = await supabase
        .from('approval_workflows')
        .update({ is_active: isActive })
        .eq('id', workflowId);

      if (error) throw error;

      toast.success(`Workflow ${isActive ? 'activated' : 'deactivated'}`);
      loadWorkflows();
    } catch (error) {
      console.error('Error updating workflow status:', error);
      toast.error('Failed to update workflow status');
    }
  };

  const deleteWorkflow = async (workflowId: string) => {
    if (!confirm('Are you sure you want to delete this workflow?')) return;

    try {
      const { error } = await supabase
        .from('approval_workflows')
        .delete()
        .eq('id', workflowId);

      if (error) throw error;

      toast.success('Workflow deleted successfully');
      loadWorkflows();
    } catch (error) {
      console.error('Error deleting workflow:', error);
      toast.error('Failed to delete workflow');
    }
  };

  const addWorkflowStep = () => {
    setNewWorkflow({
      ...newWorkflow,
      steps: [...newWorkflow.steps, { name: '', approver_role: 'manager', required: true }]
    });
  };

  const removeWorkflowStep = (index: number) => {
    if (newWorkflow.steps.length > 1) {
      setNewWorkflow({
        ...newWorkflow,
        steps: newWorkflow.steps.filter((_, i) => i !== index)
      });
    }
  };

  const updateWorkflowStep = (index: number, field: string, value: any) => {
    const updatedSteps = [...newWorkflow.steps];
    updatedSteps[index] = { ...updatedSteps[index], [field]: value };
    setNewWorkflow({ ...newWorkflow, steps: updatedSteps });
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Approval Workflow Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Approval Workflow Manager
        </CardTitle>
        <CardDescription>
          Create and manage approval workflows for financial transactions and operations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="workflows" className="space-y-4">
          <TabsList>
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
            <TabsTrigger value="requests">Pending Requests</TabsTrigger>
          </TabsList>

          <TabsContent value="workflows" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">Approval Workflows</h3>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Workflow
              </Button>
            </div>

            {showCreateForm && (
              <Card>
                <CardHeader>
                  <CardTitle>Create New Approval Workflow</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="workflow-name">Workflow Name</Label>
                      <Input
                        id="workflow-name"
                        value={newWorkflow.name}
                        onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
                        placeholder="e.g., Expense Approval Process"
                      />
                    </div>
                    <div>
                      <Label htmlFor="trigger-type">Trigger Type</Label>
                      <Select value={newWorkflow.trigger_type} onValueChange={(value) => setNewWorkflow({ ...newWorkflow, trigger_type: value })}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manual">Manual</SelectItem>
                          <SelectItem value="automatic">Automatic</SelectItem>
                          <SelectItem value="threshold">Threshold-based</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={newWorkflow.description}
                      onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
                      placeholder="Describe when and how this workflow should be used"
                    />
                  </div>

                  <div>
                    <Label htmlFor="duration">Estimated Duration (hours)</Label>
                    <Input
                      id="duration"
                      type="number"
                      value={newWorkflow.estimated_duration}
                      onChange={(e) => setNewWorkflow({ ...newWorkflow, estimated_duration: parseInt(e.target.value) })}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <Label>Approval Steps</Label>
                      <Button type="button" variant="outline" size="sm" onClick={addWorkflowStep}>
                        <Plus className="h-4 w-4 mr-2" />
                        Add Step
                      </Button>
                    </div>

                    <div className="space-y-3">
                      {newWorkflow.steps.map((step, index) => (
                        <div key={index} className="flex gap-3 items-end">
                          <div className="flex-1">
                            <Label htmlFor={`step-${index}-name`}>Step Name</Label>
                            <Input
                              id={`step-${index}-name`}
                              value={step.name}
                              onChange={(e) => updateWorkflowStep(index, 'name', e.target.value)}
                              placeholder="e.g., Manager Review"
                            />
                          </div>
                          <div className="flex-1">
                            <Label htmlFor={`step-${index}-role`}>Approver Role</Label>
                            <Select 
                              value={step.approver_role} 
                              onValueChange={(value) => updateWorkflowStep(index, 'approver_role', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="manager">Manager</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                                <SelectItem value="finance_team">Finance Team</SelectItem>
                                <SelectItem value="executive">Executive</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          {newWorkflow.steps.length > 1 && (
                            <Button 
                              type="button" 
                              variant="outline" 
                              size="sm" 
                              onClick={() => removeWorkflowStep(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={handleCreateWorkflow}>Create Workflow</Button>
                    <Button variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {workflows.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No approval workflows configured. Create one to get started.
                </div>
              ) : (
                workflows.map((workflow) => (
                  <Card key={workflow.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{workflow.name}</h4>
                          <p className="text-sm text-muted-foreground">{workflow.description}</p>
                          <div className="flex gap-2 mt-2">
                            <Badge variant={workflow.is_active ? "secondary" : "destructive"}>
                              {workflow.is_active ? "Active" : "Inactive"}
                            </Badge>
                            <Badge variant="outline">
                              {workflow.steps.length} steps
                            </Badge>
                            <Badge variant="outline">
                              ~{workflow.estimated_duration}h
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toggleWorkflowStatus(workflow.id, !workflow.is_active)}
                          >
                            {workflow.is_active ? 'Deactivate' : 'Activate'}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteWorkflow(workflow.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="requests" className="space-y-4">
            <h3 className="text-lg font-medium">Pending Approval Requests</h3>
            
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No pending approval requests.
                </div>
              ) : (
                requests.map((request) => (
                  <Card key={request.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            {request.status === 'approved' ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : request.status === 'rejected' ? (
                              <XCircle className="h-5 w-5 text-red-500" />
                            ) : (
                              <Clock className="h-5 w-5 text-yellow-500" />
                            )}
                            <div>
                              <h4 className="font-medium">{request.workflow.name}</h4>
                              <p className="text-sm text-muted-foreground">
                                {request.resource_type} • Step {request.current_step + 1} of {request.workflow.steps.length}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Badge 
                              variant={
                                request.status === 'pending' ? 'default' :
                                request.status === 'approved' ? 'secondary' : 'destructive'
                              }
                            >
                              {request.status}
                            </Badge>
                            <Badge variant="outline" className={
                              request.priority === 'high' ? 'border-red-500 text-red-500' :
                              request.priority === 'medium' ? 'border-yellow-500 text-yellow-500' :
                              'border-green-500 text-green-500'
                            }>
                              {request.priority} priority
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="text-sm text-muted-foreground">
                          {new Date(request.requested_at).toLocaleString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}