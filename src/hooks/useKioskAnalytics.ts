import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { startOfDay, endOfDay, subDays } from 'date-fns';
import { useWorkspace } from '@/hooks/useWorkspace';

export interface KioskMetrics {
  totalSessions: number;
  completedCheckIns: number;
  abandonedSessions: number;
  conversionRate: number;
  avgSessionDuration: number;
  qrScans: number;
  photoCaptures: number;
  errorCount: number;
}

export interface LocationMetrics {
  locationId: string;
  locationName: string;
  sessions: number;
  conversions: number;
  conversionRate: number;
}

export interface ProspectFunnel {
  kioskVisits: number;
  toursScheduled: number;
  bookingsMade: number;
  membershipsCreated: number;
  conversionRates: {
    visitToTour: number;
    tourToBooking: number;
    bookingToMember: number;
    overallConversion: number;
  };
}

export const useKioskAnalytics = (timeRange: 'today' | 'week' | 'month' = 'today') => {
  // Use activeWorkspace for consistent workspace context across the app
  const { activeWorkspace } = useWorkspace();

  const getDateRange = () => {
    const now = new Date();
    switch (timeRange) {
      case 'today':
        return { start: startOfDay(now), end: endOfDay(now) };
      case 'week':
        return { start: startOfDay(subDays(now, 7)), end: endOfDay(now) };
      case 'month':
        return { start: startOfDay(subDays(now, 30)), end: endOfDay(now) };
      default:
        return { start: startOfDay(now), end: endOfDay(now) };
    }
  };

  // Fetch kiosk analytics from kiosk_events table (source of truth)
  // This replaces the previous analytics_events query which didn't capture kiosk-specific events
  const { data: metrics, isLoading: metricsLoading, refetch: refetchMetrics } = useQuery({
    queryKey: ['kiosk-analytics', timeRange, activeWorkspace?.id],
    queryFn: async () => {
      const { start, end } = getDateRange();
      
      // Query kiosk_events which is the actual table written by the kiosk edge function
      const { data, error } = await supabase
        .from('kiosk_events')
        .select('*')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString());

      if (error) {
        console.error('[useKioskAnalytics] Error fetching kiosk_events:', error);
        throw error;
      }

      // Calculate metrics from kiosk_events
      const sessionStarts = data?.filter(e => e.event_type === 'kiosk_session_start').length || 0;
      const completions = data?.filter(e => e.event_type === 'kiosk_checkin_complete').length || 0;
      const abandonments = data?.filter(e => e.event_type === 'kiosk_abandoned').length || 0;
      const qrScans = data?.filter(e => e.event_type === 'kiosk_qr_scan').length || 0;
      const photoCaptures = data?.filter(e => e.event_type === 'kiosk_photo_capture').length || 0;
      const errors = data?.filter(e => e.event_type === 'kiosk_error').length || 0;

      // Calculate avg duration from completed check-ins
      const completedEvents = data?.filter(e => e.event_type === 'kiosk_checkin_complete') || [];
      let avgDuration = 0;
      
      if (completedEvents.length > 0) {
        const totalDuration = completedEvents.reduce((sum, e) => {
          const eventData = e.event_data as Record<string, any> | null;
          // Try to get duration from event_data, or fallback to 0
          const duration = eventData?.duration_ms || eventData?.duration || 0;
          return sum + (typeof duration === 'number' ? duration : 0);
        }, 0);
        avgDuration = totalDuration / completedEvents.length;
      }

      // If we can't get duration from event_data, try computing from session pairs
      if (avgDuration === 0 && sessionStarts > 0 && completions > 0) {
        // Group events by session_id and calculate duration
        const sessionDurations: number[] = [];
        const sessionMap = new Map<string, { start?: Date; end?: Date }>();
        
        data?.forEach(e => {
          if (e.session_id) {
            const session = sessionMap.get(e.session_id) || {};
            if (e.event_type === 'kiosk_session_start') {
              session.start = new Date(e.created_at!);
            } else if (e.event_type === 'kiosk_checkin_complete') {
              session.end = new Date(e.created_at!);
            }
            sessionMap.set(e.session_id, session);
          }
        });

        sessionMap.forEach(session => {
          if (session.start && session.end) {
            sessionDurations.push(session.end.getTime() - session.start.getTime());
          }
        });

        if (sessionDurations.length > 0) {
          avgDuration = sessionDurations.reduce((a, b) => a + b, 0) / sessionDurations.length;
        }
      }

      return {
        totalSessions: sessionStarts,
        completedCheckIns: completions,
        abandonedSessions: abandonments,
        conversionRate: sessionStarts > 0 ? (completions / sessionStarts) * 100 : 0,
        avgSessionDuration: avgDuration,
        qrScans,
        photoCaptures,
        errorCount: errors,
      } as KioskMetrics;
    },
  });

  // Fetch location-specific metrics from kiosk_events
  const { data: locationMetrics, isLoading: locationLoading } = useQuery({
    queryKey: ['kiosk-location-metrics', timeRange, activeWorkspace?.id],
    queryFn: async () => {
      const { start, end } = getDateRange();
      
      // Get kiosk events with location data
      const { data: events, error } = await supabase
        .from('kiosk_events')
        .select('event_type, location_id, event_data, session_id')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString());

      if (error) {
        console.error('[useKioskAnalytics] Error fetching location metrics:', error);
        throw error;
      }

      // Get location names for mapping
      const locationIds = [...new Set(events?.map(e => e.location_id).filter(Boolean) as string[])];
      
      let locationNames: Record<string, string> = {};
      if (locationIds.length > 0) {
        const { data: locations } = await supabase
          .from('workspace_locations')
          .select('id, name')
          .in('id', locationIds);
        
        locationNames = (locations || []).reduce((acc, loc) => {
          acc[loc.id] = loc.name;
          return acc;
        }, {} as Record<string, string>);
      }

      // Group by location
      const locationMap = new Map<string, { sessions: number; conversions: number }>();
      
      events?.forEach(e => {
        // Get location from event's location_id or from event_data.location_id
        const eventData = e.event_data as Record<string, any> | null;
        const locId = e.location_id || eventData?.location_id || 'unknown';
        
        const current = locationMap.get(locId) || { sessions: 0, conversions: 0 };
        
        if (e.event_type === 'kiosk_session_start') {
          current.sessions++;
        }
        if (e.event_type === 'kiosk_checkin_complete') {
          current.conversions++;
        }
        
        locationMap.set(locId, current);
      });

      return Array.from(locationMap.entries()).map(([locationId, data]) => ({
        locationId,
        // Use real location name from workspace_locations, not truncated ID
        locationName: locationNames[locationId] || (locationId === 'unknown' ? 'Unknown Location' : `Location ${locationId.slice(0, 8)}`),
        sessions: data.sessions,
        conversions: data.conversions,
        conversionRate: data.sessions > 0 ? (data.conversions / data.sessions) * 100 : 0,
      })) as LocationMetrics[];
    },
  });

  // Fetch prospect conversion funnel
  const { data: prospectFunnel, isLoading: funnelLoading } = useQuery({
    queryKey: ['prospect-funnel', timeRange, activeWorkspace?.id],
    queryFn: async () => {
      const { start, end } = getDateRange();
      
      // Kiosk visits (from kiosk_events, not access_sessions)
      const { data: kioskVisits } = await supabase
        .from('kiosk_events')
        .select('id, visitor_id, session_id')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .eq('event_type', 'kiosk_session_start');

      // Tours scheduled (from bookings)
      const { data: tours } = await supabase
        .from('unified_service_bookings')
        .select('id')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .eq('service_type', 'workspace_booking');

      // Memberships created
      const { data: memberships } = await supabase
        .from('unified_person_profiles')
        .select('id')
        .gte('created_at', start.toISOString())
        .lte('created_at', end.toISOString())
        .eq('person_type', 'member');

      const kioskCount = kioskVisits?.length || 0;
      const tourCount = tours?.length || 0;
      const memberCount = memberships?.length || 0;

      return {
        kioskVisits: kioskCount,
        toursScheduled: tourCount,
        bookingsMade: tourCount,
        membershipsCreated: memberCount,
        conversionRates: {
          visitToTour: kioskCount > 0 ? (tourCount / kioskCount) * 100 : 0,
          tourToBooking: tourCount > 0 ? (tourCount / tourCount) * 100 : 100,
          bookingToMember: tourCount > 0 ? (memberCount / tourCount) * 100 : 0,
          overallConversion: kioskCount > 0 ? (memberCount / kioskCount) * 100 : 0,
        },
      } as ProspectFunnel;
    },
  });

  return {
    metrics,
    locationMetrics: locationMetrics || [],
    prospectFunnel,
    isLoading: metricsLoading || locationLoading || funnelLoading,
    refetch: refetchMetrics,
  };
};
