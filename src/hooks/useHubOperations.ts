import { useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { HubDailyOperation, HubOperationLogPayload, HubOperationLogResult, HubOperationsAnalytics, HubOperationAnomaly } from '@/types/hub-operations';
import { toast } from 'sonner';

/**
 * Hook for Hub Operations data management with realtime updates.
 * 
 * Realtime subscriptions:
 * - hub_daily_operations: Automatically invalidates queries on INSERT/UPDATE
 * - hub_operations_anomalies: Automatically invalidates queries on INSERT/UPDATE
 */
export const useHubOperations = () => {
  const queryClient = useQueryClient();

  // Set up realtime subscriptions for hub operations
  useEffect(() => {
    const channelId = `hub_operations_realtime_${Date.now()}`;
    
    const channel = supabase
      .channel(channelId)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'hub_daily_operations',
        },
        (payload) => {
          console.log('[useHubOperations] Realtime event on hub_daily_operations:', payload.eventType);
          
          // Invalidate all hub-operations queries to refresh data
          queryClient.invalidateQueries({ queryKey: ['hub-operations'] });
          
          // Show toast for new logs from other users
          if (payload.eventType === 'INSERT') {
            toast.info('New hub operation log received', {
              description: 'Data has been updated',
            });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'hub_operations_anomalies',
        },
        (payload) => {
          console.log('[useHubOperations] Realtime event on hub_operations_anomalies:', payload.eventType);
          
          // Invalidate anomalies queries
          queryClient.invalidateQueries({ queryKey: ['hub-operations', 'anomalies'] });
          
          // Show toast for new anomalies
          if (payload.eventType === 'INSERT') {
            toast.warning('New anomaly detected', {
              description: 'Check the anomalies section for details',
            });
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('[useHubOperations] Realtime subscription active');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('[useHubOperations] Realtime subscription error');
        }
      });

    // Cleanup on unmount
    return () => {
      console.log('[useHubOperations] Cleaning up realtime subscription');
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Get today's log for a specific hub
  const getTodayLog = (coworkingSpaceId: string, date: string) => {
    return useQuery({
      queryKey: ['hub-operations', 'log', coworkingSpaceId, date],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('hub_daily_operations')
          .select('*')
          .eq('coworking_space_id', coworkingSpaceId)
          .eq('log_date', date)
          .maybeSingle();

        if (error) throw error;
        return data as HubDailyOperation | null;
      },
      enabled: !!coworkingSpaceId && !!date,
    });
  };

  // Get logs history
  const getLogsHistory = (coworkingSpaceId?: string, startDate?: string, endDate?: string) => {
    return useQuery({
      queryKey: ['hub-operations', 'history', coworkingSpaceId, startDate, endDate],
      queryFn: async () => {
        let query = supabase
          .from('hub_daily_operations')
          .select('*')
          .order('log_date', { ascending: false });

        if (coworkingSpaceId) {
          query = query.eq('coworking_space_id', coworkingSpaceId);
        }
        if (startDate) {
          query = query.gte('log_date', startDate);
        }
        if (endDate) {
          query = query.lte('log_date', endDate);
        }

        const { data, error } = await query;
        if (error) throw error;
        return data as HubDailyOperation[];
      },
    });
  };

  // Submit/Update daily log using atomic function
  const submitLog = useMutation({
    mutationFn: async (payload: HubOperationLogPayload) => {
      console.log('[useHubOperations] Submitting log with payload:', payload);
      
      const { data, error } = await supabase.rpc('log_hub_operations_atomic', {
        log_payload: payload as any,
      });

      if (error) {
        console.error('[useHubOperations] RPC error:', error);
        throw error;
      }
      
      console.log('[useHubOperations] Log saved successfully:', data);
      return data as unknown as HubOperationLogResult;
    },
    onSuccess: (data) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['hub-operations'] });
      
      const anomalyCount = data.anomalies?.length || 0;
      if (anomalyCount > 0) {
        toast.warning(`Log saved with ${anomalyCount} anomaly/anomalies detected`, {
          description: 'Check the anomalies section for details',
        });
      } else {
        toast.success(data.status === 'draft' ? 'Draft saved successfully' : 'Log submitted successfully');
      }
    },
    onError: (error: Error) => {
      console.error('[useHubOperations] Submit failed:', error);
      toast.error('Failed to save log', {
        description: error.message || 'Please try again or contact support',
      });
    },
  });

  // Get analytics
  const getAnalytics = (
    coworkingSpaceIds: string[],
    startDate: string,
    endDate: string
  ) => {
    return useQuery({
      queryKey: ['hub-operations', 'analytics', coworkingSpaceIds, startDate, endDate],
      queryFn: async () => {
        const { data, error } = await supabase.rpc('get_hub_operations_analytics', {
          p_coworking_space_ids: coworkingSpaceIds,
          p_start_date: startDate,
          p_end_date: endDate,
        });

        if (error) throw error;
        return data as unknown as HubOperationsAnalytics;
      },
      enabled: coworkingSpaceIds.length > 0 && !!startDate && !!endDate,
    });
  };

  // Get anomalies
  const getAnomalies = (coworkingSpaceId?: string, resolved?: boolean) => {
    return useQuery({
      queryKey: ['hub-operations', 'anomalies', coworkingSpaceId, resolved],
      queryFn: async () => {
        let query = supabase
          .from('hub_operations_anomalies')
          .select('*')
          .order('created_at', { ascending: false });

        if (coworkingSpaceId) {
          query = query.eq('coworking_space_id', coworkingSpaceId);
        }
        if (resolved !== undefined) {
          if (resolved) {
            query = query.not('resolved_at', 'is', null);
          } else {
            query = query.is('resolved_at', null);
          }
        }

        const { data, error } = await query;
        if (error) throw error;
        return data as HubOperationAnomaly[];
      },
    });
  };

  // Resolve anomaly — with audit trail (F1)
  const resolveAnomaly = useMutation({
    mutationFn: async ({ anomalyId, hubId, notes }: { anomalyId: string; hubId: string; notes?: string }) => {
      const userId = (await supabase.auth.getUser()).data.user?.id;
      if (!userId) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('hub_operations_anomalies')
        .update({ 
          resolved_at: new Date().toISOString(),
          resolved_by: userId,
        })
        .eq('id', anomalyId);

      if (error) throw error;

      // Append-only audit entry
      await supabase.from('hub_ops_anomaly_audit').insert({
        anomaly_id: anomalyId,
        hub_id: hubId,
        actor_user_id: userId,
        action: 'resolve',
        old_status: 'open',
        new_status: 'resolved',
        notes: notes || null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hub-operations', 'anomalies'] });
      toast.success('Anomaly marked as resolved');
    },
    onError: (error: Error) => {
      toast.error('Failed to resolve anomaly', {
        description: error.message,
      });
    },
  });

  return {
    getTodayLog,
    getLogsHistory,
    submitLog,
    getAnalytics,
    getAnomalies,
    resolveAnomaly,
  };
};
