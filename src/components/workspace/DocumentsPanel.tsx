import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { FileText, Search, Calendar, Filter, Eye, CheckCircle, XCircle, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

export const DocumentsPanel: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const { activeWorkspace } = useWorkspace();

  // Load documents from database
  useEffect(() => {
    if (activeWorkspace?.id) {
      loadDocuments();
    }
  }, [activeWorkspace?.id]);

  const loadDocuments = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('document-management', {
        body: {
          action: 'list_documents',
          workspace_id: activeWorkspace?.id
        }
      });

      if (error) throw error;

      if (data.success) {
        const formattedDocs = data.documents.map((doc: any) => ({
          id: doc.id,
          name: doc.document_name,
          type: doc.document_type,
          dateIssued: doc.date_issued,
          size: formatFileSize(doc.file_size),
          format: doc.file_format,
          status: doc.status,
          downloadCount: doc.download_count
        }));
        setDocuments(formattedDocs);
      }
    } catch (error) {
      console.error('Error loading documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const documentTypes = [
    { value: 'all', label: 'All KYC Documents' },
    { value: 'identity', label: 'Identity Documents' },
    { value: 'address_proof', label: 'Address Proof' },
    { value: 'business_registration', label: 'Business Registration' },
    { value: 'financial_statement', label: 'Financial Statements' },
    { value: 'director_info', label: 'Director Information' }
  ];

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || doc.type === selectedType;
    return matchesSearch && matchesType;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'verified':
        return <Badge className="bg-green-100 text-green-700 border-green-200">
          <CheckCircle className="h-3 w-3 mr-1" />
          Verified
        </Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-700 border-red-200">
          <XCircle className="h-3 w-3 mr-1" />
          Rejected
        </Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200">
          <Clock className="h-3 w-3 mr-1" />
          Pending Review
        </Badge>;
      case 'submitted':
        return <Badge variant="secondary">
          <Clock className="h-3 w-3 mr-1" />
          Submitted
        </Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const handleViewDocument = async (document: any) => {
    try {
      toast.loading('Opening document...', { id: 'view' });
      
      const { data, error } = await supabase.functions.invoke('document-management', {
        body: {
          action: 'download_document',
          document_id: document.id
        }
      });

      if (error) throw error;

      if (data.success) {
        // Open document in new tab for review
        window.open(data.download_url, '_blank');
        toast.success('Document opened for review', { id: 'view' });
      }
    } catch (error) {
      console.error('View error:', error);
      toast.error('Failed to open document', { id: 'view' });
    }
  };

  const handleVerifyDocument = async (documentId: string, status: 'verified' | 'rejected', notes?: string) => {
    try {
      toast.loading('Updating verification status...', { id: 'verify' });
      
      const { data, error } = await supabase.functions.invoke('document-management', {
        body: {
          action: 'verify_document',
          document_id: documentId,
          verification_status: status,
          verification_notes: notes
        }
      });

      if (error) throw error;

      if (data.success) {
        toast.success(`Document ${status} successfully`, { id: 'verify' });
        loadDocuments(); // Refresh the list
      }
    } catch (error) {
      console.error('Verification error:', error);
      toast.error('Failed to update verification status', { id: 'verify' });
    }
  };


  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            KYC Document Verification
          </CardTitle>
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle className="h-4 w-4 text-green-500" />
              {documents.filter(d => d.status === 'verified').length} Verified
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4 text-yellow-500" />
              {documents.filter(d => d.status === 'pending').length} Pending
            </span>
            <span className="flex items-center gap-1">
              <XCircle className="h-4 w-4 text-red-500" />
              {documents.filter(d => d.status === 'rejected').length} Rejected
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search documents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 border rounded-md bg-background"
            >
              {documentTypes.map(type => (
                <option key={type.value} value={type.value}>{type.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Documents List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 animate-pulse" />
              <p className="text-muted-foreground">Loading documents...</p>
            </div>
          ) : filteredDocuments.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No KYC documents found for verification</p>
              <p className="text-xs text-muted-foreground mt-2">
                Submitted KYC documents will appear here for verification
              </p>
            </div>
          ) : (
            filteredDocuments.map((document) => (
              <div
                key={document.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">{document.name}</h3>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(document.dateIssued).toLocaleDateString()}
                      </span>
                      <span>{document.format}</span>
                      <span>{document.size}</span>
                      {document.downloadCount > 0 && (
                        <span className="text-xs text-primary">
                          Downloaded {document.downloadCount} times
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {getStatusBadge(document.status)}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewDocument(document)}
                    className="hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    Review
                  </Button>
                  {document.status === 'pending' && (
                    <>
                      <Button
                        size="sm"
                        onClick={() => handleVerifyDocument(document.id, 'verified')}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleVerifyDocument(document.id, 'rejected')}
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Verification Summary */}
        {documents.length > 0 && (
          <div className="pt-4 border-t">
            <h4 className="font-medium text-sm mb-3">Verification Summary</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-700">
                  {documents.filter(d => d.status === 'verified').length}
                </div>
                <div className="text-sm text-green-600">Verified</div>
              </div>
              <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-2xl font-bold text-yellow-700">
                  {documents.filter(d => d.status === 'pending').length}
                </div>
                <div className="text-sm text-yellow-600">Pending Review</div>
              </div>
              <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="text-2xl font-bold text-red-700">
                  {documents.filter(d => d.status === 'rejected').length}
                </div>
                <div className="text-sm text-red-600">Rejected</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};