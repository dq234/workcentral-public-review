import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface StaffWeeklySlot {
  id: string;
  workspace_id: string;
  staff_id: string;
  day_of_week: number; // 0=Sun..6=Sat
  start_time: string;  // HH:MM
  end_time: string;
  is_active: boolean;
}

export interface StaffTimeOff {
  id: string;
  workspace_id: string;
  staff_id: string;
  start_at: string;
  end_at: string;
  reason: string | null;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const useStaffAvailability = (workspaceId?: string, staffId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const effectiveStaffId = staffId || user?.id;

  const { data: weeklySlots = [], isLoading: loadingSlots } = useQuery({
    queryKey: ['staff-weekly-availability', workspaceId, effectiveStaffId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('staff_weekly_availability' as any)
        .select('*')
        .eq('workspace_id', workspaceId!)
        .eq('staff_id', effectiveStaffId!)
        .eq('is_active', true)
        .order('day_of_week')
        .order('start_time');
      if (error) throw error;
      return (data || []) as unknown as StaffWeeklySlot[];
    },
    enabled: !!workspaceId && !!effectiveStaffId,
  });

  const { data: timeOff = [], isLoading: loadingTimeOff } = useQuery({
    queryKey: ['staff-time-off', workspaceId, effectiveStaffId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('staff_time_off' as any)
        .select('*')
        .eq('workspace_id', workspaceId!)
        .eq('staff_id', effectiveStaffId!)
        .gte('end_at', new Date().toISOString())
        .order('start_at');
      if (error) throw error;
      return (data || []) as unknown as StaffTimeOff[];
    },
    enabled: !!workspaceId && !!effectiveStaffId,
  });

  const addSlot = useMutation({
    mutationFn: async (slot: Omit<StaffWeeklySlot, 'id' | 'is_active'>) => {
      const { error } = await supabase
        .from('staff_weekly_availability' as any)
        .insert({ ...slot, is_active: true } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-weekly-availability'] });
      toast.success('Availability added');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const removeSlot = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('staff_weekly_availability' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-weekly-availability'] });
      toast.success('Slot removed');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const addTimeOff = useMutation({
    mutationFn: async (data: { start_at: string; end_at: string; reason?: string }) => {
      const { error } = await supabase
        .from('staff_time_off' as any)
        .insert({
          workspace_id: workspaceId,
          staff_id: effectiveStaffId,
          ...data,
        } as any);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-time-off'] });
      toast.success('Time off added');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const removeTimeOff = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('staff_time_off' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-time-off'] });
      toast.success('Time off removed');
    },
    onError: (e: any) => toast.error(e.message),
  });

  // Check if a specific datetime is available for a staff member
  const isStaffAvailable = (date: Date, startTime: string, endTime: string): boolean => {
    const dayOfWeek = date.getDay();

    // Check weekly availability
    const daySlots = weeklySlots.filter(s => s.day_of_week === dayOfWeek);
    if (daySlots.length === 0) return false;

    const withinSlot = daySlots.some(s => startTime >= s.start_time && endTime <= s.end_time);
    if (!withinSlot) return false;

    // Check time off
    const dateStr = date.toISOString().split('T')[0];
    const onTimeOff = timeOff.some(t => {
      const offStart = t.start_at.split('T')[0];
      const offEnd = t.end_at.split('T')[0];
      return dateStr >= offStart && dateStr <= offEnd;
    });

    return !onTimeOff;
  };

  return {
    weeklySlots,
    timeOff,
    isLoading: loadingSlots || loadingTimeOff,
    addSlot: addSlot.mutate,
    removeSlot: removeSlot.mutate,
    addTimeOff: addTimeOff.mutate,
    removeTimeOff: removeTimeOff.mutate,
    isStaffAvailable,
    DAY_NAMES,
  };
};
