import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { FileText, Send, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { SignatureDocument } from '@/hooks/useSignatureDocuments';

interface BulkSendDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documents: SignatureDocument[];
}

const BulkSendDialog: React.FC<BulkSendDialogProps> = ({
  open,
  onOpenChange,
  documents
}) => {
  const [selectedDocuments, setSelectedDocuments] = useState<Set<string>>(new Set());
  const [isSending, setIsSending] = useState(false);

  const handleSelectDocument = (documentId: string) => {
    const newSelected = new Set(selectedDocuments);
    if (newSelected.has(documentId)) {
      newSelected.delete(documentId);
    } else {
      newSelected.add(documentId);
    }
    setSelectedDocuments(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedDocuments.size === documents.length) {
      setSelectedDocuments(new Set());
    } else {
      setSelectedDocuments(new Set(documents.map(doc => doc.id)));
    }
  };

  const handleBulkSend = async () => {
    if (selectedDocuments.size === 0) {
      toast.error('Please select at least one document to send');
      return;
    }

    setIsSending(true);
    
    try {
      // Simulate bulk sending - in a real implementation, this would call an API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast.success(`Successfully sent ${selectedDocuments.size} document${selectedDocuments.size > 1 ? 's' : ''} for signature`);
      setSelectedDocuments(new Set());
      onOpenChange(false);
    } catch (error) {
      toast.error('Failed to send documents. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const getDocumentsWithoutRecipient = () => {
    return Array.from(selectedDocuments)
      .map(id => documents.find(doc => doc.id === id))
      .filter(doc => doc && !doc.recipient_email);
  };

  const documentsWithoutRecipient = getDocumentsWithoutRecipient();
  const canSend = selectedDocuments.size > 0 && documentsWithoutRecipient.length === 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="h-5 w-5" />
            Bulk Send Documents
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {documents.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No draft documents available</p>
              <p className="text-sm">Create some documents first to use bulk send</p>
            </div>
          ) : (
            <>
              {/* Selection Controls */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedDocuments.size === documents.length}
                    onCheckedChange={handleSelectAll}
                  />
                  <span className="font-medium">
                    Select All ({documents.length} documents)
                  </span>
                </div>
                <Badge variant="secondary">
                  {selectedDocuments.size} selected
                </Badge>
              </div>

              {/* Document List */}
              <ScrollArea className="max-h-96">
                <div className="space-y-2">
                  {documents.map((doc) => {
                    const isSelected = selectedDocuments.has(doc.id);
                    const hasRecipient = !!doc.recipient_email;
                    
                    return (
                      <div
                        key={doc.id}
                        className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                          isSelected ? 'border-primary bg-primary/5' : 'hover:bg-muted/50'
                        }`}
                        onClick={() => handleSelectDocument(doc.id)}
                      >
                        <Checkbox
                          checked={isSelected}
                          onChange={() => {}}
                        />
                        
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        
                        <div className="flex-1">
                          <h4 className="font-medium">{doc.title}</h4>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Mail className="h-3 w-3" />
                            <span>{doc.recipient_email || 'No recipient email'}</span>
                            <span>•</span>
                            <span>{new Date(doc.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {hasRecipient ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <AlertCircle className="h-4 w-4 text-yellow-600" />
                          )}
                          <Badge variant={doc.status === 'draft' ? 'secondary' : 'default'}>
                            {doc.status}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>

              {/* Warning for documents without recipients */}
              {documentsWithoutRecipient.length > 0 && (
                <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="font-medium text-yellow-800 dark:text-yellow-200">
                        Action Required
                      </p>
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        {documentsWithoutRecipient.length} selected document{documentsWithoutRecipient.length > 1 ? 's' : ''} 
                        {documentsWithoutRecipient.length > 1 ? ' don\'t have' : ' doesn\'t have'} recipient email addresses. 
                        Please add recipient emails before sending.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <Separator />

              {/* Action Buttons */}
              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  {selectedDocuments.size > 0 && (
                    <span>
                      Ready to send {selectedDocuments.size} document{selectedDocuments.size > 1 ? 's' : ''}
                    </span>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleBulkSend}
                    disabled={!canSend || isSending}
                    className="min-w-24"
                  >
                    {isSending ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Sending...
                      </div>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Send Documents
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BulkSendDialog;