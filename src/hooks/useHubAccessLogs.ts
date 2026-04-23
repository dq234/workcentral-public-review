import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { HubAccessLog } from '@/types/hub-operations';
import { toast } from 'sonner';

export const useHubAccessLogs = () => {
  const queryClient = useQueryClient();

  // Get access logs
  const getAccessLogs = (
    coworkingSpaceId?: string,
    startDate?: string,
    endDate?: string
  ) => {
    return useQuery({
      queryKey: ['hub-access-logs', coworkingSpaceId, startDate, endDate],
      queryFn: async () => {
        let query = supabase
          .from('hub_access_logs')
          .select('*')
          .order('log_date', { ascending: false })
          .order('log_time', { ascending: false });

        if (coworkingSpaceId) {
          query = query.eq('coworking_space_id', coworkingSpaceId);
        }
        if (startDate) {
          query = query.gte('log_date', startDate);
        }
        if (endDate) {
          query = query.lte('log_date', endDate);
        }

        const { data, error } = await query.limit(500);
        if (error) throw error;
        return data as HubAccessLog[];
      },
    });
  };

  // Log access entry/exit
  const logAccess = useMutation({
    mutationFn: async (log: Partial<HubAccessLog>) => {
      const { data: userData } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('hub_access_logs')
        .insert({
          coworking_space_id: log.coworking_space_id!,
          workspace_id: log.workspace_id,
          log_date: log.log_date,
          log_time: log.log_time,
          person_name: log.person_name,
          person_type: log.person_type || 'visitor',
          access_type: log.access_type || 'entry',
          purpose: log.purpose,
          host_name: log.host_name,
          badge_number: log.badge_number,
          notes: log.notes,
        } as any)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hub-access-logs'] });
      toast.success('Access logged successfully');
    },
    onError: (error: Error) => {
      toast.error('Failed to log access', { description: error.message });
    },
  });

  // Get access stats for a date range
  const getAccessStats = (
    coworkingSpaceId: string,
    startDate: string,
    endDate: string
  ) => {
    return useQuery({
      queryKey: ['hub-access-stats', coworkingSpaceId, startDate, endDate],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('hub_access_logs')
          .select('log_date, person_type, access_type')
          .eq('coworking_space_id', coworkingSpaceId)
          .gte('log_date', startDate)
          .lte('log_date', endDate);

        if (error) throw error;

        const stats = {
          totalEntries: data.filter(l => l.access_type === 'entry').length,
          totalExits: data.filter(l => l.access_type === 'exit').length,
          byPersonType: data.reduce((acc, l) => {
            if (l.access_type === 'entry') {
              acc[l.person_type] = (acc[l.person_type] || 0) + 1;
            }
            return acc;
          }, {} as Record<string, number>),
          byDate: data.reduce((acc, l) => {
            if (l.access_type === 'entry') {
              acc[l.log_date] = (acc[l.log_date] || 0) + 1;
            }
            return acc;
          }, {} as Record<string, number>),
        };

        return stats;
      },
      enabled: !!coworkingSpaceId && !!startDate && !!endDate,
    });
  };

  return {
    getAccessLogs,
    logAccess,
    getAccessStats,
  };
};
