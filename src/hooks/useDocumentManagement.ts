import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';

export function useDocumentManagement() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [overview, setOverview] = useState<any>(null);
  const [documents, setDocuments] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [signatures, setSignatures] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!activeWorkspaceId) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      // Fetch real document counts from finance_documents or related tables
      const [docsRes, templatesRes] = await Promise.all([
        supabase.from('finance_documents' as any).select('id, document_type, status', { count: 'exact' }).eq('workspace_id', activeWorkspaceId),
        supabase.from('ai_templates').select('*').limit(50),
      ]);

      const docs = docsRes.data || [];
      const docCount = docsRes.count || docs.length;
      const tmpl = templatesRes.data || [];

      setDocuments(docs);
      setTemplates(tmpl);
      setSignatures([]);
      setOverview({
        totalDocuments: docCount,
        templates: { total: tmpl.length },
        pendingSignatures: 0,
        storageUsed: 0
      });
    } catch (err) {
      console.error('Document management error:', err);
      // Graceful fallback with zeros
      setOverview({
        totalDocuments: 0,
        templates: { total: 0 },
        pendingSignatures: 0,
        storageUsed: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeWorkspaceId]);

  return {
    overview,
    documents,
    templates,
    signatures,
    isLoading,
    error,
    refresh: fetchData
  };
}
