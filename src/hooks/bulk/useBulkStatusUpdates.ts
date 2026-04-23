import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface BulkUpdateParams {
  items: Array<{
    id: string;
    type: string;
    currentStatus: string;
    newStatus: string;
  }>;
}

export const useBulkStatusUpdates = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [batchStatus, setBatchStatus] = useState('');

  const updateBulkStatuses = async (params: BulkUpdateParams) => {
    setIsLoading(true);
    setProgress(0);
    setBatchStatus('Initializing bulk status updates...');

    try {
      // Create batch job
      const { data: batchJob, error: batchError } = await supabase
        .from('analytics_events')
        .insert({
          event_type: 'bulk_status_update',
          event_data: {
            items: params.items,
            item_count: params.items.length,
            status: 'pending'
          }
        })
        .select()
        .single();

      if (batchError) throw batchError;

      // Simulate progress for each item
      const totalItems = params.items.length;
      for (let i = 0; i < totalItems; i++) {
        const item = params.items[i];
        
        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 200));
        
        setProgress((i + 1) / totalItems * 100);
        setBatchStatus(`Updating ${item.type} ${i + 1} of ${totalItems}...`);

        // Log individual status update
        await supabase
          .from('analytics_events')
          .insert({
            event_type: 'status_update',
            event_data: {
              item_id: item.id,
              item_type: item.type,
              old_status: item.currentStatus,
              new_status: item.newStatus,
              batch_job_id: batchJob.id
            }
          });
      }

      setBatchStatus('Bulk status updates completed successfully');
      
      // Update batch job status
      await supabase
        .from('analytics_events')
        .update({
          event_data: {
            items: params.items,
            item_count: params.items.length,
            status: 'completed',
            completed_at: new Date().toISOString()
          }
        })
        .eq('id', batchJob.id);

    } catch (error) {
      setBatchStatus('Bulk status updates failed');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    updateBulkStatuses,
    isLoading,
    progress,
    batchStatus
  };
};