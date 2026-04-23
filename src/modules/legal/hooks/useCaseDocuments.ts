import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface CaseDocument {
  id: string;
  case_id?: string;
  related_case_id?: string;
  title?: string;
  document_type: string;
  document_subtype?: string;
  file_name?: string;
  file_path?: string;
  file_size?: number;
  mime_type?: string;
  tags?: any;
  is_confidential?: boolean;
  version?: number;
  uploaded_by?: string;
  created_at: string;
  updated_at?: string;
  workspace_id?: string;
  category?: string;
}

export const useCaseDocuments = (caseId: string) => {
  const [documents, setDocuments] = useState<CaseDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .from('legal_documents')
        .select('*')
        .eq('related_case_id', caseId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments((data || []) as unknown as CaseDocument[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch documents');
      toast.error('Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  const uploadDocument = async (
    file: File,
    documentData: {
      title: string;
      document_type: string;
      document_subtype?: string;
      tags?: string[];
      is_confidential?: boolean;
    }
  ) => {
    try {
      setUploading(true);
      setError(null);

      // Upload file to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${caseId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('legal-documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Create document record
      const { data, error } = await supabase
        .from('legal_documents')
        .insert([{
          related_case_id: caseId,
          title: documentData.title,
          document_type: documentData.document_type,
          document_subtype: documentData.document_subtype,
          file_name: file.name,
          file_path: filePath,
          file_size: file.size,
          mime_type: file.type,
          tags: documentData.tags || [],
          is_confidential: documentData.is_confidential || false,
        }])
        .select()
        .single();

      if (error) throw error;

      setDocuments(prev => [data as unknown as CaseDocument, ...prev]);
      toast.success('Document uploaded successfully');
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload document');
      toast.error('Failed to upload document');
      throw err;
    } finally {
      setUploading(false);
    }
  };

  const deleteDocument = async (documentId: string) => {
    try {
      setError(null);

      // Get document info first
      const document = documents.find(d => d.id === documentId);
      if (!document) throw new Error('Document not found');

      // Delete from storage
      if (document.file_path) {
        const { error: storageError } = await supabase.storage
          .from('legal-documents')
          .remove([document.file_path]);

        if (storageError) throw storageError;
      }

      // Delete from database
      const { error } = await supabase
        .from('legal_documents')
        .delete()
        .eq('id', documentId);

      if (error) throw error;

      setDocuments(prev => prev.filter(d => d.id !== documentId));
      toast.success('Document deleted successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete document');
      toast.error('Failed to delete document');
      throw err;
    }
  };

  const downloadDocument = async (documentId: string) => {
    try {
      const document = documents.find(d => d.id === documentId);
      if (!document?.file_path) throw new Error('Document file not found');

      const { data, error } = await supabase.storage
        .from('legal-documents')
        .download(document.file_path);

      if (error) throw error;

      // Create download link
      const url = URL.createObjectURL(data);
      const a = window.document.createElement('a');
      a.href = url;
      a.download = document.file_name || 'document';
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to download document');
      toast.error('Failed to download document');
    }
  };

  useEffect(() => {
    if (caseId) {
      fetchDocuments();
    }
  }, [caseId]);

  return {
    documents,
    loading,
    uploading,
    error,
    uploadDocument,
    deleteDocument,
    downloadDocument,
    refreshDocuments: fetchDocuments
  };
};