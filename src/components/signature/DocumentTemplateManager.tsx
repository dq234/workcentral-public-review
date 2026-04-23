import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useDocumentUpload } from '@/hooks/useDocumentUpload';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  Plus, 
  Edit3, 
  Trash2, 
  Copy,
  Eye,
  Users,
  Clock,
  CheckCircle,
  Upload
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSignatureDocuments } from '@/hooks/useSignatureDocuments';
import { DocumentUpload } from './DocumentUpload';
import { PDFViewer } from './PDFViewer';
import { toast } from 'sonner';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useAuth } from '@/hooks/useAuth';

const DocumentTemplateManager: React.FC = () => {
  const { templates, isLoading, createTemplate, deleteTemplate } = useSignatureDocuments();
  const { uploadDocument } = useDocumentUpload();
  const { activeWorkspace } = useWorkspace();
  const { user } = useAuth();
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTemplate, setNewTemplate] = useState({
    title: '',
    description: '',
    category: 'contracts'
  });

  const handleCreateTemplate = async () => {
    if (!activeWorkspace?.id || !user?.id) {
      toast.error('Please select a workspace first');
      return;
    }

    try {
      await createTemplate({
        title: newTemplate.title,
        description: newTemplate.description,
        category: newTemplate.category,
        workspace_id: activeWorkspace.id,
        created_by: user.id
      });
      toast.success('Template created successfully');
      setNewTemplate({ title: '', description: '', category: 'contracts' });
      setIsCreateDialogOpen(false);
    } catch (error) {
      toast.error('Failed to create template');
    }
  };

  const handleUploadComplete = async (url: string, path: string) => {
    if (!activeWorkspace?.id) {
      toast.error('Please select a workspace first');
      return;
    }

    try {
      const result = await uploadDocument(
        new File([], 'uploaded-document'), // This would be handled by DocumentUpload
        activeWorkspace.id
      );
      
      if (result) {
        toast.success('Document uploaded successfully');
        setShowUpload(false);
      }
    } catch (error) {
      toast.error('Failed to upload document');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'draft': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'archived': return 'bg-gray-500/10 text-gray-700 border-gray-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'contracts': return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'legal': return 'bg-purple-500/10 text-purple-700 border-purple-200';
      case 'hr': return 'bg-orange-500/10 text-orange-700 border-orange-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Document Templates</h2>
          <p className="text-muted-foreground">
            Create and manage reusable document templates for electronic signatures
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button onClick={() => setShowUpload(true)} variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Upload Document
          </Button>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                Create Template
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create New Template</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Template Title</Label>
                  <Input
                    id="title"
                    value={newTemplate.title}
                    onChange={(e) => setNewTemplate({...newTemplate, title: e.target.value})}
                    placeholder="Enter template title"
                  />
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newTemplate.description}
                    onChange={(e) => setNewTemplate({...newTemplate, description: e.target.value})}
                    placeholder="Describe what this template is for"
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={newTemplate.category} 
                    onValueChange={(value) => setNewTemplate({...newTemplate, category: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="contracts">Contracts</SelectItem>
                      <SelectItem value="legal">Legal Documents</SelectItem>
                      <SelectItem value="hr">HR Documents</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex justify-end gap-2 pt-4">
                  <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTemplate}>
                    Create Template
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map((template) => (
          <Card key={template.id} className="group hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">{template.title}</CardTitle>
                </div>
                <div className="flex gap-1">
                  <Badge variant="outline" className={getStatusColor(template.is_active ? 'active' : 'draft')}>
                    {template.is_active ? 'active' : 'draft'}
                  </Badge>
                  <Badge variant="outline" className={getCategoryColor(template.category)}>
                    {template.category}
                  </Badge>
                </div>
              </div>
              <p className="text-sm text-muted-foreground line-clamp-2">
                {template.description}
              </p>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>0 uses</span>
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{new Date(template.updated_at).toLocaleDateString()}</span>
                </div>
              </div>
              
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="flex-1 gap-1"
                  onClick={() => setSelectedTemplate(template)}
                >
                  <Eye className="h-3 w-3" />
                  Preview
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-1">
                  <Edit3 className="h-3 w-3" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" className="gap-1">
                  <Copy className="h-3 w-3" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-1 text-destructive hover:text-destructive"
                  onClick={() => deleteTemplate(template.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {templates.length === 0 && !isLoading && (
        <Card className="text-center py-12">
          <CardContent>
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Templates Yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first document template to start sending documents for signature
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Create Your First Template
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Upload Document Dialog */}
      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Upload Document</DialogTitle>
          </DialogHeader>
          <DocumentUpload
            workspaceId={activeWorkspace?.id || 'default-workspace'}
            onUploadComplete={handleUploadComplete}
            className="mb-4"
          />
        </DialogContent>
      </Dialog>

      {/* Template Preview Dialog */}
      {selectedTemplate && (
        <Dialog open={!!selectedTemplate} onOpenChange={() => setSelectedTemplate(null)}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>{selectedTemplate.title}</DialogTitle>
            </DialogHeader>
            <PDFViewer
              fileUrl={selectedTemplate.template_data?.document_url || ''}
              signatureFields={selectedTemplate.document_fields || []}
              editable={true}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default DocumentTemplateManager;