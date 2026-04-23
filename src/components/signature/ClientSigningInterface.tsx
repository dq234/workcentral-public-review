import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Download,
  Calendar,
  User,
  Mail,
  PenTool
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useSignatureDocuments } from '@/hooks/useSignatureDocuments';
import { SignatureCanvas } from './SignatureCanvas';
import { PDFViewer } from './PDFViewer';
import { toast } from 'sonner';

const ClientSigningInterface: React.FC = () => {
  const { documents, isLoading, updateDocumentStatus } = useSignatureDocuments();
  const [selectedDoc, setSelectedDoc] = useState<any>(null);
  const [currentSignature, setCurrentSignature] = useState<string | null>(null);
  const [showSignatureDialog, setShowSignatureDialog] = useState(false);

  const pendingDocuments = documents.filter(doc => 
    doc.status === 'sent' || doc.status === 'in_progress'
  );

  const handleSignDocument = async () => {
    if (!selectedDoc || !currentSignature) {
      toast.error('Please provide your signature');
      return;
    }

    try {
      await updateDocumentStatus(selectedDoc.id, 'completed');
      toast.success('Document signed successfully');
      setSelectedDoc(null);
      setCurrentSignature(null);
      setShowSignatureDialog(false);
    } catch (error) {
      toast.error('Failed to sign document');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-500/10 text-green-700 border-green-200';
      case 'sent': 
      case 'in_progress': return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'expired': return 'bg-red-500/10 text-red-700 border-red-200';
      default: return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'sent':
      case 'in_progress': return <Clock className="h-4 w-4" />;
      case 'expired': return <AlertCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Documents to Sign</h2>
        <p className="text-muted-foreground">
          Review and sign documents sent to you
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold">
                  {documents.filter(d => d.status === 'sent' || d.status === 'in_progress').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm text-muted-foreground">Signed</p>
                <p className="text-2xl font-bold">
                  {documents.filter(d => d.status === 'completed').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold">
                  {documents.filter(d => d.status === 'expired').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Documents List */}
      {pendingDocuments.length > 0 ? (
        <div className="space-y-4">
          {pendingDocuments.map((doc) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6 text-primary" />
                    <div>
                      <CardTitle className="text-lg">{doc.title}</CardTitle>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>Created: {new Date(doc.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className={`gap-1 ${getStatusColor(doc.status)}`}>
                      {getStatusIcon(doc.status)}
                      {doc.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    {doc.expires_at && (
                      <p>Expires: {new Date(doc.expires_at).toLocaleDateString()}</p>
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-1">
                      <Download className="h-3 w-3" />
                      Download
                    </Button>
                    
                    <Button 
                      size="sm" 
                      onClick={() => {
                        setSelectedDoc(doc);
                        setShowSignatureDialog(true);
                      }}
                    >
                      <PenTool className="h-4 w-4 mr-1" />
                      Review & Sign
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <FileText className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Documents Pending</h3>
          <p className="text-muted-foreground">
            You don't have any documents waiting for your signature.
          </p>
        </div>
      )}

      {/* Signature Dialog */}
      <Dialog open={showSignatureDialog} onOpenChange={setShowSignatureDialog}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Sign Document: {selectedDoc?.title}</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <PDFViewer
                fileUrl={selectedDoc?.document_url}
                signatureFields={selectedDoc?.signature_fields || []}
                editable={false}
              />
            </div>
            
            <div className="space-y-4">
              <SignatureCanvas
                onSave={setCurrentSignature}
              />
              
              <div className="flex gap-2 justify-end">
                <Button 
                  variant="outline" 
                  onClick={() => setShowSignatureDialog(false)}
                >
                  Cancel
                </Button>
                <Button 
                  onClick={handleSignDocument}
                  disabled={!currentSignature}
                >
                  <PenTool className="h-4 w-4 mr-2" />
                  Sign Document
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientSigningInterface;