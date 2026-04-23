import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface FinanceDocument {
  name: string;
  id: string | null;
  created_at: string;
  metadata: Record<string, any> | null;
}

export function useFinanceDocuments() {
  const { activeWorkspaceId } = useTenantIsolation();
  const qc = useQueryClient();
  const [currentFolder, setCurrentFolder] = useState('');
  const bucketName = 'finance-documents';
  const basePath = activeWorkspaceId ? `${activeWorkspaceId}/${currentFolder}` : '';

  const { data: files = [], isLoading } = useQuery({
    queryKey: ['finance_documents', activeWorkspaceId, currentFolder],
    enabled: !!activeWorkspaceId,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from(bucketName)
        .list(basePath, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } });
      if (error) throw error;
      return (data || []) as FinanceDocument[];
    },
  });

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const filePath = `${basePath}${file.name}`;
      const { error } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file, { upsert: true });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['finance_documents', activeWorkspaceId, currentFolder] });
      toast.success('File uploaded');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteFile = useMutation({
    mutationFn: async (fileName: string) => {
      const { error } = await supabase.storage
        .from(bucketName)
        .remove([`${basePath}${fileName}`]);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['finance_documents', activeWorkspaceId, currentFolder] });
      toast.success('File deleted');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const getPublicUrl = (fileName: string) => {
    const { data } = supabase.storage.from(bucketName).getPublicUrl(`${basePath}${fileName}`);
    return data.publicUrl;
  };

  return { files, isLoading, upload, deleteFile, getPublicUrl, currentFolder, setCurrentFolder };
}
