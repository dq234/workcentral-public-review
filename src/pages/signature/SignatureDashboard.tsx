import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Upload, 
  FileText, 
  Users, 
  Send, 
  CheckCircle, 
  Clock, 
  Plus,
  Settings,
  Mail,
  Link2,
  Eye,
  Trash2,
  TrendingUp,
  Calendar,
  Search,
  Filter,
  Download,
  BarChart3,
  AlertCircle,
  RefreshCw,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import ClientSigningInterface from '@/components/signature/ClientSigningInterface';
import { useSignatureDocuments } from '@/hooks/useSignatureDocuments';
import DocumentTemplateManager from '@/components/signature/DocumentTemplateManager';
import { DocumentUpload } from '@/components/signature/DocumentUpload';
import BulkSendDialog from '@/components/signature/BulkSendDialog';
import AdvancedAnalytics from '@/components/signature/AdvancedAnalytics';
import EnterpriseWorkflow from '@/components/signature/EnterpriseWorkflow';
import AIDocumentProcessor from '@/components/signature/AIDocumentProcessor';
import ComplianceCenter from '@/components/signature/ComplianceCenter';
import WhiteLabelManager from '@/components/signature/WhiteLabelManager';
import BlockchainValidator from '@/components/signature/BlockchainValidator';
import GlobalizationManager from '@/components/signature/GlobalizationManager';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Helmet } from 'react-helmet-async';

const SignatureDashboard: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialTab = searchParams.get('tab') || 'dashboard';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showBulkSendDialog, setShowBulkSendDialog] = useState(false);
  const [newDocumentData, setNewDocumentData] = useState({
    title: '',
    recipient_email: '',
    description: '',
    document_url: ''
  });

  const { 
    documents, 
    templates, 
    isLoading, 
    updateDocumentStatus, 
    deleteDocument,
    sendDocumentForSignature,
    createDocument,
    fetchDocuments
  } = useSignatureDocuments();

  // Enhanced statistics with growth metrics
  const stats = useMemo(() => {
    const totalSent = documents.filter(doc => doc.status === 'sent' || doc.status === 'completed' || doc.status === 'in_progress').length;
    const pending = documents.filter(doc => doc.status === 'sent' || doc.status === 'in_progress').length;
    const completed = documents.filter(doc => doc.status === 'completed').length;
    const templateCount = templates.length;
    const completionRate = totalSent > 0 ? Math.round((completed / totalSent) * 100) : 0;
    const averageSigningTime = '2.4 days'; // Mock data - would be calculated from actual signing times

    return [
      { 
        label: 'Documents Sent', 
        value: totalSent, 
        icon: Send, 
        color: 'text-blue-600',
        trend: '+12%',
        description: 'This month'
      },
      { 
        label: 'Pending Signatures', 
        value: pending, 
        icon: Clock, 
        color: 'text-yellow-600',
        trend: '-8%',
        description: 'Awaiting signature'
      },
      { 
        label: 'Completed', 
        value: completed, 
        icon: CheckCircle, 
        color: 'text-green-600',
        trend: '+15%',
        description: `${completionRate}% completion rate`
      },
      { 
        label: 'Avg. Signing Time', 
        value: averageSigningTime, 
        icon: TrendingUp, 
        color: 'text-purple-600',
        trend: '-1.2 days',
        description: 'Getting faster'
      },
    ];
  }, [documents, templates]);

  // Filter and search documents
  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (doc.recipient_email || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [documents, searchTerm, statusFilter]);

  const handleCreateDocument = () => {
    setActiveTab('documents');
    setShowUploadDialog(true);
  };

  const handleUploadComplete = async (url: string, path: string) => {
    if (!newDocumentData.title) {
      toast.error('Please enter a document title');
      return;
    }

    const result = await createDocument({
      ...newDocumentData,
      document_url: url
    });

    if (result) {
      setShowUploadDialog(false);
      setNewDocumentData({ title: '', recipient_email: '', description: '', document_url: '' });
      toast.success('Document created successfully');
    }
  };

  const generateSigningLink = (docId: string) => {
    const link = `${window.location.origin}/sign/${docId}`;
    navigator.clipboard.writeText(link);
    toast.success('Signing link copied to clipboard!');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'sent': 
      case 'pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'draft': return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
      case 'expired': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      await deleteDocument(docId);
    }
  };

  const handleSendDocument = async (docId: string) => {
    const doc = documents.find(d => d.id === docId);
    if (!doc?.recipient_email) {
      toast.error('No recipient email found for this document');
      return;
    }
    await sendDocumentForSignature(docId, doc.recipient_email);
  };

  const exportData = () => {
    const csvData = documents.map(doc => ({
      Title: doc.title,
      Status: doc.status,
      Recipient: doc.recipient_email || 'N/A',
      Created: new Date(doc.created_at).toLocaleDateString(),
      Updated: new Date(doc.updated_at).toLocaleDateString()
    }));
    
    const csvContent = "data:text/csv;charset=utf-8," + 
      Object.keys(csvData[0] || {}).join(",") + "\n" +
      csvData.map(row => Object.values(row).join(",")).join("\n");
    
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `signature_documents_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Document data exported successfully');
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Signature Dashboard | Professional Document Management</title>
        <meta name="description" content="Advanced electronic signature management platform with analytics, templates, and automated workflows" />
      </Helmet>

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Enhanced Header with Actions */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Signature Dashboard
            </h1>
            <p className="text-muted-foreground">
              Enterprise-grade document management with advanced analytics and automation
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => fetchDocuments()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" onClick={exportData}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            <Button onClick={handleCreateDocument} className="bg-gradient-to-r from-primary to-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              New Document
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="ai-processor">AI Processor</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="white-label">White-Label</TabsTrigger>
          <TabsTrigger value="blockchain">Blockchain</TabsTrigger>
          <TabsTrigger value="globalization">Global</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            {/* Enhanced Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => {
                const Icon = stat.icon;
                return (
                  <Card key={index} className="relative overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                          <p className="text-2xl font-bold">{stat.value}</p>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs font-medium ${
                              stat.trend?.startsWith('+') ? 'text-green-600' : 
                              stat.trend?.startsWith('-') && stat.label === 'Pending Signatures' ? 'text-green-600' :
                              stat.trend?.startsWith('-') ? 'text-red-600' : 'text-muted-foreground'
                            }`}>
                              {stat.trend}
                            </span>
                            <span className="text-xs text-muted-foreground">{stat.description}</span>
                          </div>
                        </div>
                        <div className={`p-3 rounded-full bg-background ${stat.color}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Quick Actions Grid */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-3 hover:bg-primary/5 hover:border-primary/20"
                    onClick={handleCreateDocument}
                  >
                    <Upload className="h-8 w-8" />
                    <span className="font-medium">Upload Document</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-3 hover:bg-primary/5 hover:border-primary/20"
                    onClick={() => setActiveTab('templates')}
                  >
                    <FileText className="h-8 w-8" />
                    <span className="font-medium">Create from Template</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-24 flex-col gap-3 hover:bg-primary/5 hover:border-primary/20"
                    onClick={() => setShowBulkSendDialog(true)}
                  >
                    <Users className="h-8 w-8" />
                    <span className="font-medium">Bulk Send</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity & Documents */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Documents</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="animate-pulse p-4 border rounded-lg">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      ))}
                    </div>
                  ) : documents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p className="text-lg font-medium mb-2">No documents yet</p>
                      <p className="text-sm">Create your first document to get started</p>
                      <Button className="mt-4" onClick={handleCreateDocument}>
                        <Plus className="h-4 w-4 mr-2" />
                        Create Document
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents.slice(0, 5).map((doc) => (
                        <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50">
                          <div className="flex items-center gap-3">
                            <FileText className="h-4 w-4 text-muted-foreground" />
                            <div>
                              <h4 className="font-medium text-sm">{doc.title}</h4>
                              <p className="text-xs text-muted-foreground">{doc.recipient_email || 'No recipient'}</p>
                            </div>
                          </div>
                          <Badge className={getStatusColor(doc.status)} variant="secondary">
                            {doc.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div>
                      <p className="font-medium text-green-900 dark:text-green-100">Signing Rate</p>
                      <p className="text-2xl font-bold text-green-600">92%</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div>
                      <p className="font-medium text-blue-900 dark:text-blue-100">Avg. Response Time</p>
                      <p className="text-2xl font-bold text-blue-600">1.8 days</p>
                    </div>
                    <Clock className="h-8 w-8 text-blue-600" />
                  </div>

                  <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div>
                      <p className="font-medium text-purple-900 dark:text-purple-100">Templates Used</p>
                      <p className="text-2xl font-bold text-purple-600">{templates.length}</p>
                    </div>
                    <FileText className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            {/* Advanced Filtering and Search */}
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <CardTitle>All Documents</CardTitle>
                  <div className="flex flex-wrap gap-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search documents..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-40">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Filter by status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="draft">Draft</SelectItem>
                        <SelectItem value="sent">Sent</SelectItem>
                        <SelectItem value="in_progress">In Progress</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="expired">Expired</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div key={i} className="animate-pulse p-4 border rounded-lg">
                        <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-muted rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : filteredDocuments.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-muted-foreground/25 rounded-lg">
                    {searchTerm || statusFilter !== 'all' ? (
                      <>
                        <AlertCircle className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No documents match your filters</h3>
                        <p className="text-muted-foreground mb-4">
                          Try adjusting your search or filter criteria
                        </p>
                        <Button variant="outline" onClick={() => { setSearchTerm(''); setStatusFilter('all'); }}>
                          Clear Filters
                        </Button>
                      </>
                    ) : (
                      <>
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold mb-2">No Documents Yet</h3>
                        <p className="text-muted-foreground mb-4">
                          Upload your first document to get started with electronic signatures
                        </p>
                        <Button onClick={handleCreateDocument}>
                          <Upload className="h-4 w-4 mr-2" />
                          Upload Document
                        </Button>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredDocuments.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex items-center gap-4">
                          <FileText className="h-5 w-5 text-muted-foreground" />
                          <div>
                            <h4 className="font-medium">{doc.title}</h4>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Mail className="h-3 w-3" />
                              <span>{doc.recipient_email || 'No recipient'}</span>
                              <span>•</span>
                              <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                              {doc.expires_at && (
                                <>
                                  <span>•</span>
                                  <span>Expires: {new Date(doc.expires_at).toLocaleDateString()}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(doc.status)}>
                            {doc.status.replace('_', ' ')}
                          </Badge>
                          {doc.status === 'draft' && (
                            <Button variant="outline" size="sm" onClick={() => handleSendDocument(doc.id)}>
                              <Send className="h-4 w-4 mr-1" />
                              Send
                            </Button>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => generateSigningLink(doc.id)}>
                            <Link2 className="h-4 w-4" />
                          </Button>
                          <Link to={`/sign/${doc.id}`} target="_blank">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

        <TabsContent value="templates" className="space-y-6">
          <DocumentTemplateManager />
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <AdvancedAnalytics />
        </TabsContent>

        <TabsContent value="workflows" className="space-y-6">
          <EnterpriseWorkflow />
        </TabsContent>

          <TabsContent value="ai-processor" className="space-y-6">
            <AIDocumentProcessor />
          </TabsContent>

          <TabsContent value="compliance" className="space-y-6">
            <ComplianceCenter />
          </TabsContent>

          <TabsContent value="white-label" className="space-y-6">
            <WhiteLabelManager />
          </TabsContent>

          <TabsContent value="blockchain" className="space-y-6">
            <BlockchainValidator />
          </TabsContent>

          <TabsContent value="globalization" className="space-y-6">
            <GlobalizationManager />
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Account Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Default Document Expiry</Label>
                    <Select defaultValue="30">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="7">7 days</SelectItem>
                        <SelectItem value="14">14 days</SelectItem>
                        <SelectItem value="30">30 days</SelectItem>
                        <SelectItem value="60">60 days</SelectItem>
                        <SelectItem value="90">90 days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Email Notifications</Label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Document signed</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" defaultChecked className="rounded" />
                        <span className="text-sm">Document expired</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm">Weekly digest</span>
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Team Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Team management features</p>
                    <p className="text-sm">Invite team members and manage permissions</p>
                    <Button 
                      className="mt-4" 
                      variant="outline"
                      onClick={() => navigate('/app/admin/team-management')}
                    >
                      <Users className="h-4 w-4 mr-2" />
                      Manage Team
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Upload Document Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload New Document</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Document Title</Label>
                <Input
                  id="title"
                  value={newDocumentData.title}
                  onChange={(e) => setNewDocumentData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter document title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipient">Recipient Email</Label>
                <Input
                  id="recipient"
                  type="email"
                  value={newDocumentData.recipient_email}
                  onChange={(e) => setNewDocumentData(prev => ({ ...prev, recipient_email: e.target.value }))}
                  placeholder="recipient@example.com"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={newDocumentData.description}
                onChange={(e) => setNewDocumentData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter document description"
                rows={3}
              />
            </div>

            <DocumentUpload
              workspaceId="default-workspace"
              onUploadComplete={handleUploadComplete}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Send Dialog */}
      <BulkSendDialog 
        open={showBulkSendDialog} 
        onOpenChange={setShowBulkSendDialog}
        documents={documents.filter(doc => doc.status === 'draft')}
      />
    </div>
  );
};

export default SignatureDashboard;