import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface SignatureDocument {
  id: string;
  title: string;
  status: 'draft' | 'sent' | 'in_progress' | 'completed' | 'expired';
  document_url?: string;
  signature_fields?: any[];
  created_at: string;
  updated_at: string;
  expires_at?: string;
  recipient_email?: string;
  sender_id?: string;
  workspace_id?: string;
  description?: string;
  is_active?: boolean;
  category?: string;
  created_by?: string;
}

export const useSignatureDocuments = () => {
  const [documents, setDocuments] = useState<SignatureDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [templates, setTemplates] = useState<SignatureDocument[]>([]);

  // Fetch real documents from database
  const fetchDocuments = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Get current user's workspace
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Fetch signature documents
      const { data: sigDocuments, error: docError } = await supabase
        .from('signature_documents')
        .select(`
          id,
          title,
          status,
          document_url,
          created_at,
          updated_at,
          expires_at,
          workspace_id,
          created_by,
          signers,
          signature_fields,
          completed_at,
          sent_at,
          metadata
        `)
        .order('created_at', { ascending: false });

      if (docError) throw docError;

      // Transform database documents to match interface
      const transformedDocuments: SignatureDocument[] = (sigDocuments || []).map(doc => {
        const signersArray = Array.isArray(doc.signers) ? doc.signers : [];
        const signatureFieldsArray = Array.isArray(doc.signature_fields) ? doc.signature_fields : [];
        const metadata = typeof doc.metadata === 'object' && doc.metadata !== null ? doc.metadata as any : {};
        
        return {
          id: doc.id,
          title: doc.title,
          status: doc.status as SignatureDocument['status'],
          document_url: doc.document_url,
          created_at: doc.created_at,
          updated_at: doc.updated_at,
          expires_at: doc.expires_at,
          workspace_id: doc.workspace_id,
          created_by: doc.created_by,
          signature_fields: signatureFieldsArray,
          // Extract recipient email from signers array
          recipient_email: signersArray.length > 0 
            ? (signersArray[0] as any)?.email || 'No recipient'
            : 'No recipient',
          sender_id: doc.created_by,
          is_active: true,
          category: metadata.category || 'general',
          description: metadata.description || ''
        };
      });

      setDocuments(transformedDocuments);

      // Fetch document templates
      const { data: templatesData, error: templatesError } = await supabase
        .from('document_templates')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (templatesError) throw templatesError;

      const transformedTemplates: SignatureDocument[] = (templatesData || []).map(template => {
        const templateData = typeof template.template_data === 'object' && template.template_data !== null ? template.template_data as any : {};
        const documentFieldsArray = Array.isArray(template.document_fields) ? template.document_fields : [];
        
        return {
          id: template.id,
          title: template.title,
          status: 'draft' as const,
          document_url: templateData.document_url || '',
          created_at: template.created_at,
          updated_at: template.updated_at,
          workspace_id: template.workspace_id,
          created_by: template.created_by,
          signature_fields: documentFieldsArray,
          description: template.description || '',
          category: template.category || 'general',
          is_active: template.is_active
        };
      });

      setTemplates(transformedTemplates);

    } catch (error) {
      console.error('Error fetching signature documents:', error);
      toast.error('Failed to load documents');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const updateDocumentStatus = async (documentId: string, status: SignatureDocument['status']) => {
    try {
      const { error } = await supabase
        .from('signature_documents')
        .update({ 
          status,
          updated_at: new Date().toISOString(),
          ...(status === 'completed' && { completed_at: new Date().toISOString() }),
          ...(status === 'sent' && { sent_at: new Date().toISOString() })
        })
        .eq('id', documentId);

      if (error) throw error;

      // Update local state
      setDocuments(prev => 
        prev.map(doc => 
          doc.id === documentId 
            ? { ...doc, status, updated_at: new Date().toISOString() }
            : doc
        )
      );
      
      toast.success('Document status updated');
      return true;
    } catch (error) {
      console.error('Error updating document status:', error);
      toast.error('Failed to update document status');
      return false;
    }
  };

  const createDocument = async (documentData: Partial<SignatureDocument>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('User workspace not found');
      }

      const { data: newDoc, error } = await supabase
        .from('signature_documents')
        .insert({
          title: documentData.title || 'Untitled Document',
          status: 'draft',
          document_url: documentData.document_url || '',
          workspace_id: profile.workspace_id,
          created_by: user.id,
          signers: documentData.recipient_email ? [{ email: documentData.recipient_email }] : [],
          signature_fields: documentData.signature_fields || [],
          expires_at: documentData.expires_at,
          metadata: {
            description: documentData.description || '',
            category: documentData.category || 'general'
          }
        })
        .select()
        .single();

      if (error) throw error;

      const signersArray = Array.isArray(newDoc.signers) ? newDoc.signers : [];
      const signatureFieldsArray = Array.isArray(newDoc.signature_fields) ? newDoc.signature_fields : [];
      const metadata = typeof newDoc.metadata === 'object' && newDoc.metadata !== null ? newDoc.metadata as any : {};

      const transformedDoc: SignatureDocument = {
        id: newDoc.id,
        title: newDoc.title,
        status: newDoc.status as SignatureDocument['status'],
        document_url: newDoc.document_url,
        created_at: newDoc.created_at,
        updated_at: newDoc.updated_at,
        expires_at: newDoc.expires_at,
        workspace_id: newDoc.workspace_id,
        created_by: newDoc.created_by,
        signature_fields: signatureFieldsArray,
        recipient_email: signersArray.length > 0 ? (signersArray[0] as any)?.email || '' : '',
        sender_id: newDoc.created_by,
        description: metadata.description || '',
        category: metadata.category || 'general',
        is_active: true
      };

      setDocuments(prev => [transformedDoc, ...prev]);
      toast.success('Document created successfully');
      return transformedDoc;
    } catch (error) {
      console.error('Error creating document:', error);
      toast.error('Failed to create document');
      return null;
    }
  };

  const deleteDocument = async (documentId: string) => {
    try {
      const { error } = await supabase
        .from('signature_documents')
        .delete()
        .eq('id', documentId);

      if (error) throw error;

      setDocuments(prev => prev.filter(doc => doc.id !== documentId));
      setTemplates(prev => prev.filter(template => template.id !== documentId));
      toast.success('Document deleted successfully');
      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      toast.error('Failed to delete document');
      return false;
    }
  };

  const sendDocumentForSignature = async (documentId: string, recipientEmail: string) => {
    try {
      const { error } = await supabase
        .from('signature_documents')
        .update({ 
          status: 'sent',
          sent_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          signers: [{ email: recipientEmail, status: 'pending' }]
        })
        .eq('id', documentId);

      if (error) throw error;

      setDocuments(prev => 
        prev.map(doc => 
          doc.id === documentId 
            ? { 
                ...doc, 
                status: 'sent', 
                recipient_email: recipientEmail,
                updated_at: new Date().toISOString() 
              }
            : doc
        )
      );
      
      toast.success('Document sent for signature');
      return true;
    } catch (error) {
      console.error('Error sending document:', error);
      toast.error('Failed to send document');
      return false;
    }
  };

  const createTemplate = async (templateData: Partial<SignatureDocument>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('User workspace not found');
      }

      const { data: newTemplate, error } = await supabase
        .from('document_templates')
        .insert({
          title: templateData.title || 'Untitled Template',
          description: templateData.description || '',
          category: templateData.category || 'general',
          workspace_id: profile.workspace_id,
          created_by: user.id,
          document_fields: templateData.signature_fields || [],
          template_data: {
            document_url: templateData.document_url || ''
          },
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      const newTemplateData = typeof newTemplate.template_data === 'object' && newTemplate.template_data !== null ? newTemplate.template_data as any : {};
      const documentFieldsArray = Array.isArray(newTemplate.document_fields) ? newTemplate.document_fields : [];

      const transformedTemplate: SignatureDocument = {
        id: newTemplate.id,
        title: newTemplate.title,
        status: 'draft',
        document_url: newTemplateData.document_url || '',
        created_at: newTemplate.created_at,
        updated_at: newTemplate.updated_at,
        workspace_id: newTemplate.workspace_id,
        created_by: newTemplate.created_by,
        signature_fields: documentFieldsArray,
        description: newTemplate.description || '',
        category: newTemplate.category || 'general',
        is_active: newTemplate.is_active
      };

      setTemplates(prev => [transformedTemplate, ...prev]);
      toast.success('Template created successfully');
      return transformedTemplate;
    } catch (error) {
      console.error('Error creating template:', error);
      toast.error('Failed to create template');
      return null;
    }
  };

  const deleteTemplate = async (templateId: string) => {
    try {
      const { error } = await supabase
        .from('document_templates')
        .delete()
        .eq('id', templateId);

      if (error) throw error;

      setTemplates(prev => prev.filter(template => template.id !== templateId));
      toast.success('Template deleted successfully');
      return true;
    } catch (error) {
      console.error('Error deleting template:', error);
      toast.error('Failed to delete template');
      return false;
    }
  };

  return {
    documents,
    isLoading,
    updateDocumentStatus,
    createDocument,
    deleteDocument,
    sendDocumentForSignature,
    templates,
    createTemplate,
    deleteTemplate,
    fetchDocuments
  };
};