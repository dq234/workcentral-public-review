import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import type { KYCDocument, KYCDocumentCategory } from '@/types/kyc';

export const useKYCDocuments = (customerId?: string) => {
  const [documents, setDocuments] = useState<KYCDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  const fetchDocuments = useCallback(async () => {
    if (!customerId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('vo_kyc_documents')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDocuments((data as KYCDocument[]) || []);
    } catch (error) {
      console.error('Error fetching KYC documents:', error);
      toast({
        title: 'Error',
        description: 'Failed to load documents',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  }, [customerId, toast]);

  const uploadDocument = useCallback(async (
    file: File,
    category: KYCDocumentCategory,
    documentType: string,
    documentNumber?: string,
    subscriptionId?: string,
    metadata?: Record<string, unknown>
  ): Promise<KYCDocument | null> => {
    if (!customerId) {
      toast({
        title: 'Error',
        description: 'Customer ID not found',
        variant: 'destructive'
      });
      return null;
    }

    setUploading(true);
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Generate unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${category}_${documentType}_${Date.now()}.${fileExt}`;
      const storagePath = `${user.id}/${customerId}/${fileName}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('kyc-documents')
        .upload(storagePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      // Create document record
      const { data: doc, error: insertError } = await supabase
        .from('vo_kyc_documents')
        .insert([{
          customer_id: customerId,
          subscription_id: subscriptionId,
          document_category: category,
          document_type: documentType,
          document_number: documentNumber,
          file_name: file.name,
          storage_path: storagePath,
          file_size_bytes: file.size,
          mime_type: file.type,
          metadata: (metadata || {}) as Record<string, never>
        }])
        .select()
        .single();

      if (insertError) {
        // Cleanup orphaned storage object on DB insert failure
        console.error('DB insert failed, cleaning up storage object:', storagePath);
        await supabase.storage.from('kyc-documents').remove([storagePath]);
        throw insertError;
      }

      setDocuments(prev => [doc as KYCDocument, ...prev]);
      
      toast({
        title: 'Document Uploaded',
        description: `${file.name} has been uploaded successfully`
      });

      return doc as KYCDocument;
    } catch (error) {
      console.error('Error uploading document:', error);
      toast({
        title: 'Upload Failed',
        description: error instanceof Error ? error.message : 'Failed to upload document',
        variant: 'destructive'
      });
      return null;
    } finally {
      setUploading(false);
    }
  }, [customerId, toast]);

  const deleteDocument = useCallback(async (documentId: string): Promise<boolean> => {
    try {
      const doc = documents.find(d => d.id === documentId);
      if (!doc) return false;

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('kyc-documents')
        .remove([doc.storage_path]);

      if (storageError) throw storageError;

      // Delete record
      const { error: deleteError } = await supabase
        .from('vo_kyc_documents')
        .delete()
        .eq('id', documentId);

      if (deleteError) throw deleteError;

      setDocuments(prev => prev.filter(d => d.id !== documentId));
      
      toast({
        title: 'Document Deleted',
        description: 'Document has been removed'
      });

      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      toast({
        title: 'Delete Failed',
        description: 'Failed to delete document',
        variant: 'destructive'
      });
      return false;
    }
  }, [documents, toast]);

  const getDocumentUrl = useCallback(async (storagePath: string): Promise<string | null> => {
    try {
      const { data, error } = await supabase.storage
        .from('kyc-documents')
        .createSignedUrl(storagePath, 3600); // 1 hour expiry

      if (error) throw error;
      return data.signedUrl;
    } catch (error) {
      console.error('Error getting document URL:', error);
      return null;
    }
  }, []);

  const getDocumentsByCategory = useCallback((category: KYCDocumentCategory): KYCDocument[] => {
    return documents.filter(d => d.document_category === category);
  }, [documents]);

  return {
    documents,
    loading,
    uploading,
    fetchDocuments,
    uploadDocument,
    deleteDocument,
    getDocumentUrl,
    getDocumentsByCategory
  };
};
