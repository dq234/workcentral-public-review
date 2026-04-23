import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  FileText, 
  Upload, 
  Download, 
  Share2, 
  Lock, 
  Users, 
  Clock, 
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  GitBranch,
  MessageSquare,
  Tag,
  Search,
  Filter,
  MoreVertical,
  FileImage,
  FileSpreadsheet
} from 'lucide-react';
import { toast } from 'sonner';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'image' | 'other';
  size: number;
  version: string;
  status: 'draft' | 'review' | 'approved' | 'archived';
  owner: User;
  collaborators: User[];
  lastModified: string;
  tags: string[];
  permissions: 'public' | 'private' | 'team';
  approvalWorkflow?: ApprovalWorkflow;
  comments: Comment[];
  versions: DocumentVersion[];
}

interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
}

interface ApprovalWorkflow {
  id: string;
  name: string;
  steps: ApprovalStep[];
  currentStep: number;
  status: 'pending' | 'approved' | 'rejected';
}

interface ApprovalStep {
  id: string;
  name: string;
  approver: User;
  status: 'pending' | 'approved' | 'rejected';
  comment?: string;
  completedAt?: string;
}

interface Comment {
  id: string;
  author: User;
  content: string;
  createdAt: string;
  replies?: Comment[];
}

interface DocumentVersion {
  id: string;
  version: string;
  createdAt: string;
  createdBy: User;
  changes: string;
  size: number;
}

const AdvancedDocumentManagement: React.FC = () => {
  const [documents, setDocuments] = useState<Document[]>([
    {
      id: '1',
      name: 'Project Proposal - Q1 2024',
      type: 'pdf',
      size: 2456789,
      version: '2.1',
      status: 'review',
      owner: { id: '1', name: 'John Doe', email: 'john@company.com', role: 'Manager' },
      collaborators: [
        { id: '2', name: 'Jane Smith', email: 'jane@company.com', role: 'Designer' },
        { id: '3', name: 'Bob Wilson', email: 'bob@company.com', role: 'Developer' }
      ],
      lastModified: '2024-01-20T10:30:00Z',
      tags: ['proposal', 'q1', 'priority'],
      permissions: 'team',
      approvalWorkflow: {
        id: '1',
        name: 'Standard Approval',
        currentStep: 1,
        status: 'pending',
        steps: [
          {
            id: '1',
            name: 'Team Lead Review',
            approver: { id: '4', name: 'Alice Johnson', email: 'alice@company.com', role: 'Team Lead' },
            status: 'approved',
            completedAt: '2024-01-19T15:00:00Z'
          },
          {
            id: '2',
            name: 'Director Approval',
            approver: { id: '5', name: 'Mike Brown', email: 'mike@company.com', role: 'Director' },
            status: 'pending'
          }
        ]
      },
      comments: [
        {
          id: '1',
          author: { id: '2', name: 'Jane Smith', email: 'jane@company.com', role: 'Designer' },
          content: 'The design section looks great! Just need to update the timeline.',
          createdAt: '2024-01-20T08:15:00Z'
        }
      ],
      versions: [
        {
          id: '1',
          version: '2.1',
          createdAt: '2024-01-20T10:30:00Z',
          createdBy: { id: '1', name: 'John Doe', email: 'john@company.com', role: 'Manager' },
          changes: 'Updated budget calculations and timeline',
          size: 2456789
        },
        {
          id: '2',
          version: '2.0',
          createdAt: '2024-01-19T14:20:00Z',
          createdBy: { id: '1', name: 'John Doe', email: 'john@company.com', role: 'Manager' },
          changes: 'Added executive summary and risk analysis',
          size: 2134567
        }
      ]
    }
  ]);

  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [activeTab, setActiveTab] = useState('library');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return FileText;
      case 'image': return FileImage;
      case 'xlsx': return FileSpreadsheet;
      default: return FileText;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800';
      case 'review': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const handleFileUpload = async (files: FileList) => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          toast.success('Documents uploaded successfully!');
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const approveDocument = (documentId: string, stepId: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === documentId && doc.approvalWorkflow) {
        const updatedSteps = doc.approvalWorkflow.steps.map(step =>
          step.id === stepId ? { ...step, status: 'approved' as const, completedAt: new Date().toISOString() } : step
        );
        
        const nextStep = updatedSteps.find(step => step.status === 'pending');
        const allApproved = updatedSteps.every(step => step.status === 'approved');
        
        return {
          ...doc,
          status: allApproved ? 'approved' as const : 'review' as const,
          approvalWorkflow: {
            ...doc.approvalWorkflow,
            steps: updatedSteps,
            status: allApproved ? 'approved' as const : 'pending' as const,
            currentStep: nextStep ? updatedSteps.indexOf(nextStep) : updatedSteps.length
          }
        };
      }
      return doc;
    }));
    
    toast.success('Document step approved');
  };

  const rejectDocument = (documentId: string, stepId: string, comment: string) => {
    setDocuments(prev => prev.map(doc => {
      if (doc.id === documentId && doc.approvalWorkflow) {
        const updatedSteps = doc.approvalWorkflow.steps.map(step =>
          step.id === stepId ? { ...step, status: 'rejected' as const, comment, completedAt: new Date().toISOString() } : step
        );
        
        return {
          ...doc,
          status: 'draft',
          approvalWorkflow: {
            ...doc.approvalWorkflow,
            steps: updatedSteps,
            status: 'rejected'
          }
        };
      }
      return doc;
    }));
    
    toast.success('Document rejected');
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesFilter = filterStatus === 'all' || doc.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Advanced Document Management</h1>
          <p className="text-muted-foreground">
            Collaborate, version control, and manage document approvals
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export All
          </Button>
          <Button>
            <Upload className="h-4 w-4 mr-2" />
            Upload Documents
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {documents.length}
              </div>
              <div className="text-sm text-muted-foreground">Total Documents</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {documents.filter(d => d.status === 'review').length}
              </div>
              <div className="text-sm text-muted-foreground">Pending Review</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {documents.filter(d => d.status === 'approved').length}
              </div>
              <div className="text-sm text-muted-foreground">Approved</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-2xl font-bold">
                {documents.reduce((sum, d) => sum + d.collaborators.length, 0)}
              </div>
              <div className="text-sm text-muted-foreground">Collaborators</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="library">Document Library</TabsTrigger>
          <TabsTrigger value="approvals">Approval Workflows</TabsTrigger>
          <TabsTrigger value="versions">Version Control</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="space-y-6">
          {isUploading && (
            <Card>
              <CardContent className="p-6">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading documents...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <Progress value={uploadProgress} />
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents, tags..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-input rounded-md bg-background"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="review">In Review</option>
              <option value="approved">Approved</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="grid gap-4">
            {filteredDocuments.map((document) => {
              const FileIcon = getFileIcon(document.type);
              
              return (
                <Card key={document.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <FileIcon className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{document.name}</h3>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
                            <span>v{document.version}</span>
                            <span>{formatFileSize(document.size)}</span>
                            <span>{new Date(document.lastModified).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge className={getStatusColor(document.status)}>
                              {document.status}
                            </Badge>
                            {document.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <div className="flex -space-x-2">
                          {document.collaborators.slice(0, 3).map((collaborator) => (
                            <Avatar key={collaborator.id} className="w-8 h-8 border-2 border-background">
                              <AvatarImage src={collaborator.avatar} />
                              <AvatarFallback className="text-xs">
                                {collaborator.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                          ))}
                          {document.collaborators.length > 3 && (
                            <div className="w-8 h-8 rounded-full bg-gray-100 border-2 border-background flex items-center justify-center">
                              <span className="text-xs text-gray-600">+{document.collaborators.length - 3}</span>
                            </div>
                          )}
                        </div>
                        
                        <Button size="sm" variant="outline" onClick={() => setSelectedDocument(document)}>
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        
                        <Button size="sm" variant="outline">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {document.approvalWorkflow && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Approval Progress</span>
                          <span className="text-sm text-muted-foreground">
                            {document.approvalWorkflow.currentStep + 1} of {document.approvalWorkflow.steps.length}
                          </span>
                        </div>
                        <Progress 
                          value={(document.approvalWorkflow.currentStep / document.approvalWorkflow.steps.length) * 100} 
                          className="mb-2"
                        />
                        <div className="flex space-x-2">
                          {document.approvalWorkflow.steps.map((step, index) => (
                            <div key={step.id} className="flex items-center space-x-1">
                              {step.status === 'approved' ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                              ) : step.status === 'rejected' ? (
                                <XCircle className="h-4 w-4 text-red-600" />
                              ) : (
                                <Clock className="h-4 w-4 text-yellow-600" />
                              )}
                              <span className="text-xs">{step.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="approvals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {documents
                  .filter(doc => doc.approvalWorkflow?.status === 'pending')
                  .map((document) => (
                    <div key={document.id} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold">{document.name}</h4>
                        <Badge className={getStatusColor(document.status)}>
                          {document.status}
                        </Badge>
                      </div>
                      
                      {document.approvalWorkflow?.steps.map((step) => (
                        <div key={step.id} className="flex items-center justify-between py-2 border-t">
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-8 h-8">
                              <AvatarImage src={step.approver.avatar} />
                              <AvatarFallback>
                                {step.approver.name.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{step.name}</p>
                              <p className="text-xs text-muted-foreground">{step.approver.name}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2">
                            {step.status === 'approved' ? (
                              <Badge className="bg-green-100 text-green-800">Approved</Badge>
                            ) : step.status === 'rejected' ? (
                              <Badge variant="destructive">Rejected</Badge>
                            ) : (
                              <div className="flex space-x-2">
                                <Button 
                                  size="sm" 
                                  onClick={() => approveDocument(document.id, step.id)}
                                >
                                  Approve
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  onClick={() => rejectDocument(document.id, step.id, 'Needs revision')}
                                >
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="versions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Version History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <GitBranch className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Advanced Version Control</h3>
                <p className="text-muted-foreground mb-4">
                  Track changes, compare versions, and manage document evolution
                </p>
                <Button variant="outline">
                  View Version Timeline
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Document Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">Usage Analytics</h3>
                <p className="text-muted-foreground mb-4">
                  Track document usage, collaboration patterns, and approval metrics
                </p>
                <Button variant="outline">
                  Generate Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {selectedDocument && (
        <Card className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{selectedDocument.name}</h2>
                <Button variant="outline" onClick={() => setSelectedDocument(null)}>
                  Close
                </Button>
              </div>
            </div>
            <div className="p-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h3 className="font-semibold mb-3">Document Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Version:</span>
                      <span>v{selectedDocument.version}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Size:</span>
                      <span>{formatFileSize(selectedDocument.size)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <Badge className={getStatusColor(selectedDocument.status)}>
                        {selectedDocument.status}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Owner:</span>
                      <span>{selectedDocument.owner.name}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold mb-3">Recent Comments</h3>
                  <div className="space-y-3">
                    {selectedDocument.comments.map((comment) => (
                      <div key={comment.id} className="flex space-x-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={comment.author.avatar} />
                          <AvatarFallback>
                            {comment.author.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="text-sm font-medium">{comment.author.name}</p>
                          <p className="text-sm text-muted-foreground">{comment.content}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default AdvancedDocumentManagement;