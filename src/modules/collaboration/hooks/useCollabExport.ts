import { useState, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ExportLog {
  id: string;
  workspace_id: string;
  export_type: 'messages' | 'docs' | 'files' | 'links' | 'full';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  file_url?: string;
  file_size_bytes?: number;
  record_count?: number;
  filters: Record<string, unknown>;
  error_message?: string;
  requested_by: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export function useCollabExport(workspaceId: string | undefined) {
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  // Fetch export history (admin only)
  const { data: exportLogs = [], isLoading: logsLoading, refetch: refetchLogs } = useQuery({
    queryKey: ['collab-export-logs', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await (supabase
        .from('collaboration_export_logs' as any)
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false })
        .limit(50) as any);

      if (error) throw error;
      return (data || []) as ExportLog[];
    },
    enabled: !!workspaceId,
  });

  // Trigger export
  const triggerExport = useCallback(async (
    exportType: 'messages' | 'docs' | 'files' | 'links' | 'full' = 'full',
    filters: Record<string, unknown> = {}
  ) => {
    if (!workspaceId) return null;
    
    setIsExporting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const functionUrl = `${import.meta.env.VITE_SUPABASE_URL || ''}/functions/v1/collab-export`;
      const res = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          workspaceId,
          exportType,
          filters,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Export failed');
      }

      const data = await res.json();
      
      // Download the JSON file
      const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `collab-export-${exportType}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({ 
        title: 'Export completed', 
        description: `Exported ${data.total_records} records` 
      });
      
      refetchLogs();
      return data;

    } catch (error: any) {
      console.error('Export error:', error);
      toast({
        title: 'Export failed',
        description: error.message,
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsExporting(false);
    }
  }, [workspaceId, toast, refetchLogs]);

  return {
    exportLogs,
    logsLoading,
    isExporting,
    triggerExport,
    refetchLogs,
  };
}
