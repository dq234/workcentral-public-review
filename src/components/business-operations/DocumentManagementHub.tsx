import React, { useState, useEffect } from 'react';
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
import { Progress } from '@/components/ui/progress';
import { businessProcessService, type DocumentWorkflow } from '@/services/businessProcessService';
import { useToast } from '@/hooks/use-toast';
import { 
  FileText, 
  Plus, 
  Edit, 
  Eye, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Share2,
  Download,
  Upload,
  PenTool,
  Send,
  Signature,
  UserCheck,
  Calendar,
  History,
  ArrowRight,
  Settings
} from 'lucide-react';

interface DocumentManagementHubProps {
  workspaceId: string;
}

export const DocumentManagementHub: React.FC<DocumentManagementHubProps> = ({
  workspaceId
}) => {
  const { toast } = useToast();
  const [documentWorkflows, setDocumentWorkflows] = useState<DocumentWorkflow[]>([]);
  const [loading, setLoading] = useState(false);
  const [newDocument, setNewDocument] = useState({
    title: '',
    description: '',
    document_type: 'contract',
    workflow_stage: 'draft',
    priority: 'medium',
    assigned_to: ''
  });

  useEffect(() => {
    loadDocumentWorkflows();
  }, [workspaceId]);

  const loadDocumentWorkflows = async () => {
    try {
      const data = await businessProcessService.getDocumentWorkflows(workspaceId);
      setDocumentWorkflows(data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load document workflows.",
        variant: "destructive"
      });
    }
  };

  const handleCreateDocumentWorkflow = async () => {
    try {
      setLoading(true);
      
      // First create the document
      // In a real implementation, this would create the actual document
      const documentId = 'new-document-id'; // Replace with actual document creation
      
      const workflowData = {
        document_id: documentId,
        current_stage: newDocument.workflow_stage,
        priority: newDocument.priority,
        assigned_to: newDocument.assigned_to || undefined,
        status: 'active'
      };

      await businessProcessService.createDocumentWorkflow(workflowData);
      
      toast({
        title: "Document Workflow Created",
        description: "New document workflow has been created successfully."
      });
      
      loadDocumentWorkflows();
      setNewDocument({
        title: '',
        description: '',
        document_type: 'contract',
        workflow_stage: 'draft',
        priority: 'medium',
        assigned_to: ''
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create document workflow.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStageChange = async (workflowId: string, newStage: string) => {
    try {
      await businessProcessService.updateDocumentWorkflowStage(workflowId, { current_stage: newStage });
      
      toast({
        title: "Stage Updated",
        description: `Document moved to ${newStage} stage.`
      });
      
      loadDocumentWorkflows();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update document stage.",
        variant: "destructive"
      });
    }
  };

  const getStageColor = (stage: string) => {
    switch (stage) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'review': return 'bg-yellow-100 text-yellow-800';
      case 'approval': return 'bg-blue-100 text-blue-800';
      case 'signature': return 'bg-purple-100 text-purple-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStageIcon = (stage: string) => {
    switch (stage) {
      case 'draft': return Edit;
      case 'review': return Eye;
      case 'approval': return CheckCircle;
      case 'signature': return Signature;
      case 'completed': return UserCheck;
      case 'rejected': return AlertTriangle;
      default: return FileText;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getStageProgress = (stage: string) => {
    switch (stage) {
      case 'draft': return 20;
      case 'review': return 40;
      case 'approval': return 60;
      case 'signature': return 80;
      case 'completed': return 100;
      case 'rejected': return 0;
      default: return 0;
    }
  };

  const DocumentWorkflowCard = ({ workflow }: { workflow: DocumentWorkflow }) => {
    const StageIcon = getStageIcon(workflow.current_stage);
    const progress = getStageProgress(workflow.current_stage);

    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-base">{workflow.document?.title || workflow.document?.name || 'Untitled Document'}</CardTitle>
                <CardDescription>
                  {workflow.document?.document_type || workflow.document?.type || 'Document'} • {workflow.priority} priority
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={getStageColor(workflow.current_stage)}>
                <StageIcon className="h-3 w-3 mr-1" />
                {workflow.current_stage}
              </Badge>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Assigned to:</span>
              <div className="font-medium">
                {workflow.assignee ? 
                  `${workflow.assignee.first_name} ${workflow.assignee.last_name}` : 
                  workflow.assigned_to || 'Unassigned'
                }
              </div>
            </div>
            <div>
              <span className="text-muted-foreground">Due date:</span>
              <div className="font-medium">
                {workflow.due_date ? 
                  new Date(workflow.due_date).toLocaleDateString() : 
                  'No deadline'
                }
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="flex space-x-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <ArrowRight className="h-4 w-4 mr-1" />
                    Move Stage
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Move Document Stage</DialogTitle>
                    <DialogDescription>
                      Select the next stage for this document workflow
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="space-y-4">
                    <div>
                      <Label>New Stage</Label>
                      <Select onValueChange={(stage) => handleStageChange(workflow.id, stage)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select stage" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="review">Review</SelectItem>
                          <SelectItem value="approval">Approval</SelectItem>
                          <SelectItem value="signature">Signature</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              
              <Button variant="outline" size="sm">
                <Eye className="h-4 w-4 mr-1" />
                View
              </Button>
            </div>
            
            <div className="flex space-x-1">
              <Button variant="ghost" size="sm">
                <Users className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <History className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const QuickActions = () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      <Card className="cursor-pointer hover:shadow-md transition-shadow">
        <CardContent className="p-4 text-center">
          <Upload className="h-8 w-8 mx-auto mb-2 text-primary" />
          <h4 className="font-medium">Upload Document</h4>
          <p className="text-xs text-muted-foreground">Add new files</p>
        </CardContent>
      </Card>
      
      <Card className="cursor-pointer hover:shadow-md transition-shadow">
        <CardContent className="p-4 text-center">
          <PenTool className="h-8 w-8 mx-auto mb-2 text-primary" />
          <h4 className="font-medium">Create Contract</h4>
          <p className="text-xs text-muted-foreground">Start from template</p>
        </CardContent>
      </Card>
      
      <Card className="cursor-pointer hover:shadow-md transition-shadow">
        <CardContent className="p-4 text-center">
          <Send className="h-8 w-8 mx-auto mb-2 text-primary" />
          <h4 className="font-medium">Send for Signature</h4>
          <p className="text-xs text-muted-foreground">E-signature workflow</p>
        </CardContent>
      </Card>
      
      <Card className="cursor-pointer hover:shadow-md transition-shadow">
        <CardContent className="p-4 text-center">
          <Share2 className="h-8 w-8 mx-auto mb-2 text-primary" />
          <h4 className="font-medium">Share & Collaborate</h4>
          <p className="text-xs text-muted-foreground">Team collaboration</p>
        </CardContent>
      </Card>
    </div>
  );

  const StageOverview = () => {
    const stageCounts = documentWorkflows.reduce((acc, workflow) => {
      acc[workflow.current_stage] = (acc[workflow.current_stage] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const stages = [
      { key: 'draft', name: 'Draft', icon: Edit },
      { key: 'review', name: 'Review', icon: Eye },
      { key: 'approval', name: 'Approval', icon: CheckCircle },
      { key: 'signature', name: 'Signature', icon: Signature },
      { key: 'completed', name: 'Completed', icon: UserCheck }
    ];

    return (
      <div className="grid grid-cols-5 gap-4 mb-6">
        {stages.map(stage => {
          const Icon = stage.icon;
          const count = stageCounts[stage.key] || 0;
          
          return (
            <Card key={stage.key}>
              <CardContent className="p-4 text-center">
                <Icon className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">{count}</div>
                <p className="text-xs text-muted-foreground">{stage.name}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Document Management</h2>
          <p className="text-muted-foreground">
            Manage document workflows, collaboration, and e-signature processes
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Upload Documents
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Document Workflow
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Document Workflow</DialogTitle>
                <DialogDescription>
                  Start a new document workflow process
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <Label>Document Title</Label>
                  <Input
                    value={newDocument.title}
                    onChange={(e) => setNewDocument(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="e.g., Service Agreement Contract"
                  />
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Textarea
                    value={newDocument.description}
                    onChange={(e) => setNewDocument(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the document..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Document Type</Label>
                    <Select 
                      value={newDocument.document_type}
                      onValueChange={(value) => setNewDocument(prev => ({ ...prev, document_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="proposal">Proposal</SelectItem>
                        <SelectItem value="agreement">Agreement</SelectItem>
                        <SelectItem value="invoice">Invoice</SelectItem>
                        <SelectItem value="policy">Policy</SelectItem>
                        <SelectItem value="report">Report</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Priority</Label>
                    <Select 
                      value={newDocument.priority}
                      onValueChange={(value) => setNewDocument(prev => ({ ...prev, priority: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <Button 
                  onClick={handleCreateDocumentWorkflow} 
                  disabled={loading || !newDocument.title}
                  className="w-full"
                >
                  {loading ? 'Creating...' : 'Create Workflow'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <StageOverview />
      <QuickActions />

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active">Active Workflows</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="signatures">E-Signatures</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {documentWorkflows.filter(w => w.status === 'active').length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No active workflows</h3>
                <p className="text-muted-foreground text-center">
                  Create a new document workflow to get started
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {documentWorkflows
                .filter(workflow => workflow.status === 'active')
                .map(workflow => (
                  <DocumentWorkflowCard key={workflow.id} workflow={workflow} />
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Completed Documents</h3>
              <p className="text-muted-foreground">
                View and manage completed document workflows
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Document Templates</h3>
              <p className="text-muted-foreground">
                Create and manage reusable document templates
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="signatures" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Signature className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">E-Signature Workflows</h3>
              <p className="text-muted-foreground">
                Manage digital signature processes and approvals
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};