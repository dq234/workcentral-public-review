import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  FileText, 
  Calendar, 
  Clock, 
  DollarSign, 
  User, 
  Edit,
  Trash2,
  Upload,
  Download,
  Plus
} from 'lucide-react';
import { useLegalCases, LegalCase } from '../hooks/useLegalCases';
import { useCaseDocuments } from '../hooks/useCaseDocuments';
import { CaseTimelineView } from './CaseTimelineView';
import { DocumentUploadModal } from './DocumentUploadModal';
import { EditCaseModal } from './EditCaseModal';

interface CaseDetailsModalProps {
  caseId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: () => void;
}

export const CaseDetailsModal: React.FC<CaseDetailsModalProps> = ({
  caseId,
  open,
  onOpenChange,
  onUpdate
}) => {
  const { getCaseById, deleteCase } = useLegalCases();
  const { documents, uploading, uploadDocument, deleteDocument, downloadDocument } = useCaseDocuments(caseId);
  const [caseData, setCaseData] = useState<LegalCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (caseId && open) {
      loadCaseData();
    }
  }, [caseId, open]);

  const loadCaseData = async () => {
    setLoading(true);
    const data = await getCaseById(caseId);
    setCaseData(data);
    setLoading(false);
  };

  const handleDeleteCase = async () => {
    if (confirm('Are you sure you want to delete this case? This action cannot be undone.')) {
      await deleteCase(caseId);
      onUpdate();
      onOpenChange(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      case 'settled': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <div className="flex items-center justify-center py-8">
            Loading case details...
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!caseData) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <div className="flex items-center justify-center py-8">
            Case not found
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-2xl">{caseData.title}</DialogTitle>
              <p className="text-muted-foreground mt-1">Case #{caseData.case_number}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => setShowEditModal(true)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button size="sm" variant="destructive" onClick={handleDeleteCase}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            </div>
          </div>
        </DialogHeader>

        {/* Case Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Badge className={getStatusColor(caseData.status)}>
                  {caseData.status}
                </Badge>
                <Badge className={getPriorityColor(caseData.priority)}>
                  {caseData.priority} priority
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Type: {caseData.case_type}
              </p>
            </CardContent>
          </Card>

          {caseData.case_value && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-semibold">
                    {caseData.currency} {caseData.case_value.toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">Case Value</p>
              </CardContent>
            </Card>
          )}

          {caseData.next_hearing && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className="font-semibold">
                    {new Date(caseData.next_hearing).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">Next Hearing</p>
              </CardContent>
            </Card>
          )}
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="documents">Documents ({documents.length})</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="calendar">Calendar</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Case Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold">Description</h4>
                    <p className="text-sm text-muted-foreground">
                      {caseData.description || 'No description provided'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Court Jurisdiction</h4>
                    <p className="text-sm text-muted-foreground">
                      {caseData.court_jurisdiction || 'Not specified'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold">Opposing Party</h4>
                    <p className="text-sm text-muted-foreground">
                      {caseData.opposing_party || 'Not specified'}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-semibold">Assigned Counsel</h4>
                    <p className="text-sm text-muted-foreground">
                      {caseData.assigned_counsel || 'Not assigned'}
                    </p>
                  </div>
                </div>

                {caseData.filing_date && (
                  <div>
                    <h4 className="font-semibold">Filing Date</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(caseData.filing_date).toLocaleDateString()}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Case Documents</h3>
              <Button onClick={() => setShowUploadModal(true)}>
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {documents.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-8">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium">No documents uploaded</p>
                    <p className="text-muted-foreground">Upload your first document to get started</p>
                  </CardContent>
                </Card>
              ) : (
                documents.map((doc) => (
                  <Card key={doc.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5" />
                          <div>
                            <h4 className="font-medium">{doc.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              {doc.document_type} • {doc.file_name} • 
                              {doc.file_size && ` ${(doc.file_size / 1024 / 1024).toFixed(1)} MB`}
                            </p>
                            {doc.tags && doc.tags.length > 0 && (
                              <div className="flex gap-1 mt-1">
                                {doc.tags.map((tag, idx) => (
                                  <Badge key={idx} variant="secondary" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => downloadDocument(doc.id)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => deleteDocument(doc.id)}>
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

          <TabsContent value="timeline" className="space-y-4">
            <CaseTimelineView caseId={caseId} />
          </TabsContent>

          <TabsContent value="calendar" className="space-y-4">
            <Card>
              <CardContent className="text-center py-8">
                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-lg font-medium">Court Calendar Integration</p>
                <p className="text-muted-foreground">Calendar integration is being progressively rolled out</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modals */}
        <DocumentUploadModal
          open={showUploadModal}
          onOpenChange={setShowUploadModal}
          caseId={caseId}
          onSuccess={() => {
            setShowUploadModal(false);
            // Documents will auto-refresh via the hook
          }}
        />

        <EditCaseModal
          open={showEditModal}
          onOpenChange={setShowEditModal}
          caseData={caseData}
          onSuccess={() => {
            loadCaseData();
            onUpdate();
            setShowEditModal(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
};