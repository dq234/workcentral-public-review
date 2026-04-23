import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BulkJob {
  id: string;
  import_type: string;
  file_name: string;
  status: string;
  total_records: number;
  processed_records: number;
  successful_records: number;
  failed_records: number;
  started_at?: string;
  completed_at?: string;
  result_summary?: any;
}

export const useBulkJobProgress = (jobId: string | null) => {
  const [job, setJob] = useState<BulkJob | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchJobStatus = async () => {
    if (!jobId) return;

    try {
      const { data, error } = await supabase
        .from('bulk_import_jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (error) throw error;
      setJob(data);
    } catch (error) {
      console.error('Error fetching job status:', error);
    }
  };

  useEffect(() => {
    if (!jobId) return;

    setIsLoading(true);
    fetchJobStatus().finally(() => setIsLoading(false));

    // Set up real-time subscription for job updates
    const channel = supabase
      .channel('bulk-job-progress')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'bulk_import_jobs',
          filter: `id=eq.${jobId}`
        },
        (payload) => {
          setJob(payload.new as BulkJob);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [jobId]);

  const progress = job 
    ? job.total_records > 0 
      ? Math.round((job.processed_records / job.total_records) * 100) 
      : 0
    : 0;

  const isComplete = job?.status === 'completed' || job?.status === 'failed';
  const isProcessing = job?.status === 'processing';

  return {
    job,
    progress,
    isLoading,
    isComplete,
    isProcessing,
    refetch: fetchJobStatus
  };
};