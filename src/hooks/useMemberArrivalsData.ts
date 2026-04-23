import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export interface MemberCheckIn {
  id: string;
  workspace_id: string;
  user_id: string;
  location_id: string | null;
  check_in_time: string;
  check_out_time: string | null;
  member_type: string | null;
  access_method: string;
  status: string;
  metadata: Record<string, unknown> | null;
  // Resolved from profiles
  member_name: string;
  member_email?: string;
  // Resolved from workspace_locations
  location_name?: string;
}

interface MemberArrivalsStats {
  checkedInNow: number;
  checkedOutToday: number;
  totalToday: number;
  byLocation: { locationId: string; locationName: string; count: number }[];
  byMemberType: { type: string; count: number }[];
}

interface UseMemberArrivalsDataReturn {
  memberCheckIns: MemberCheckIn[];
  stats: MemberArrivalsStats;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useMemberArrivalsData(
  locationFilter?: string,
  daysBack: number = 7
): UseMemberArrivalsDataReturn {
  const { activeWorkspace } = useWorkspace();
  const effectiveWorkspaceId = activeWorkspace?.id;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [realtimeEnabled, setRealtimeEnabled] = useState(false);

  // Calculate date range
  const startDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - daysBack);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, [daysBack]);

  const todayStart = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }, []);

  // Main query for member check-ins
  const {
    data: rawCheckIns,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['member-arrivals', effectiveWorkspaceId, locationFilter, startDate],
    queryFn: async () => {
      if (!effectiveWorkspaceId) return [];

      let query = supabase
        .from('workspace_member_checkins')
        .select(`
          id,
          workspace_id,
          user_id,
          location_id,
          check_in_time,
          check_out_time,
          member_type,
          access_method,
          status,
          metadata
        `)
        .eq('workspace_id', effectiveWorkspaceId)
        .gte('check_in_time', startDate)
        .order('check_in_time', { ascending: false });

      if (locationFilter) {
        query = query.eq('location_id', locationFilter);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    enabled: !!effectiveWorkspaceId,
    staleTime: 30000, // 30 seconds
    refetchInterval: 60000, // Refetch every minute as backup
  });

  // Fetch profiles for user names
  const userIds = useMemo(() => {
    if (!rawCheckIns) return [];
    return [...new Set(rawCheckIns.map(c => c.user_id).filter(Boolean))];
  }, [rawCheckIns]);

  const { data: profiles } = useQuery({
    queryKey: ['profiles-for-members', userIds],
    queryFn: async () => {
      if (userIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, email')
        .in('id', userIds);
      
      if (error) throw error;
      
      const map: Record<string, { name: string; email?: string }> = {};
      (data || []).forEach(p => {
        const name = [p.first_name, p.last_name].filter(Boolean).join(' ') || 'Unknown Member';
        map[p.id] = { name, email: p.email || undefined };
      });
      return map;
    },
    enabled: userIds.length > 0,
    staleTime: 300000, // 5 minutes
  });

  // Fetch locations for location names
  const locationIds = useMemo(() => {
    if (!rawCheckIns) return [];
    return [...new Set(rawCheckIns.map(c => c.location_id).filter(Boolean))] as string[];
  }, [rawCheckIns]);

  const { data: locations } = useQuery({
    queryKey: ['locations-for-members', locationIds],
    queryFn: async () => {
      if (locationIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from('workspace_locations')
        .select('id, name')
        .in('id', locationIds);
      
      if (error) throw error;
      
      const map: Record<string, string> = {};
      (data || []).forEach(l => {
        map[l.id] = l.name;
      });
      return map;
    },
    enabled: locationIds.length > 0,
    staleTime: 300000, // 5 minutes
  });

  // Merge data with profiles and locations
  const memberCheckIns: MemberCheckIn[] = useMemo(() => {
    if (!rawCheckIns) return [];
    
    return rawCheckIns.map(c => ({
      ...c,
      member_name: profiles?.[c.user_id]?.name || 'Unknown Member',
      member_email: profiles?.[c.user_id]?.email,
      location_name: c.location_id ? locations?.[c.location_id] : undefined,
      metadata: c.metadata as Record<string, unknown> | null,
    }));
  }, [rawCheckIns, profiles, locations]);

  // Calculate stats
  const stats: MemberArrivalsStats = useMemo(() => {
    const todayCheckIns = memberCheckIns.filter(c => c.check_in_time >= todayStart);
    
    const checkedInNow = memberCheckIns.filter(c => 
      c.status === 'checked_in' && !c.check_out_time
    ).length;
    
    const checkedOutToday = todayCheckIns.filter(c => 
      c.status === 'checked_out' || c.check_out_time
    ).length;
    
    const totalToday = todayCheckIns.length;

    // By location
    const locationCounts: Record<string, { name: string; count: number }> = {};
    todayCheckIns.forEach(c => {
      if (c.location_id) {
        if (!locationCounts[c.location_id]) {
          locationCounts[c.location_id] = { 
            name: c.location_name || c.location_id, 
            count: 0 
          };
        }
        locationCounts[c.location_id].count++;
      }
    });
    const byLocation = Object.entries(locationCounts)
      .map(([id, { name, count }]) => ({ locationId: id, locationName: name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // By member type
    const typeCounts: Record<string, number> = {};
    todayCheckIns.forEach(c => {
      const type = c.member_type || 'unknown';
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    const byMemberType = Object.entries(typeCounts)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);

    return {
      checkedInNow,
      checkedOutToday,
      totalToday,
      byLocation,
      byMemberType,
    };
  }, [memberCheckIns, todayStart]);

  // Realtime subscription
  useEffect(() => {
    if (!effectiveWorkspaceId || realtimeEnabled) return;

    const channel = supabase
      .channel('member-checkins-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_member_checkins',
          filter: `workspace_id=eq.${effectiveWorkspaceId}`,
        },
        (payload) => {
          console.log('[MemberArrivals] Realtime update:', payload.eventType);
          
          // Invalidate queries to refetch
          queryClient.invalidateQueries({ 
            queryKey: ['member-arrivals', effectiveWorkspaceId] 
          });

          // Show toast on new check-in
          if (payload.eventType === 'INSERT') {
            const newRecord = payload.new as { user_id?: string; member_type?: string };
            toast({
              title: '👋 Member Arrived',
              description: `New ${newRecord.member_type || 'member'} check-in`,
            });
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeEnabled(true);
          console.log('[MemberArrivals] Realtime subscription active');
        }
      });

    return () => {
      channel.unsubscribe();
      setRealtimeEnabled(false);
    };
  }, [effectiveWorkspaceId, queryClient, toast, realtimeEnabled]);

  return {
    memberCheckIns,
    stats,
    isLoading,
    error: error as Error | null,
    refetch,
  };
}
