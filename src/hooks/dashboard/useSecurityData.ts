import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Security event types
interface SecurityEvent {
  id: string;
  event_type: string;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  event_data: any;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
}

interface AuditLog {
  id: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  user_id?: string;
  details: any;
  severity: string;
  ip_address?: string;
  session_id?: string;
  created_at: string;
}

interface SecurityMetrics {
  total_events: number;
  critical_events: number;
  failed_logins: number;
  active_sessions: number;
  recent_alerts: SecurityEvent[];
}

export const useSecurityEvents = (timeframe: '24h' | '7d' | '30d' = '24h') => {
  return useQuery({
    queryKey: ['security-events', timeframe],
    queryFn: async (): Promise<SecurityEvent[]> => {
      const hours = timeframe === '24h' ? 24 : timeframe === '7d' ? 168 : 720;
      const startTime = new Date();
      startTime.setHours(startTime.getHours() - hours);

      const { data, error } = await supabase
        .from('security_events')
        .select('*')
        .gte('created_at', startTime.toISOString())
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;
      return (data || []).map(event => ({
        ...event,
        severity: event.severity as 'low' | 'medium' | 'high' | 'critical'
      }));
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};

export const useAuditLogs = (filters?: { action?: string; severity?: string; timeframe?: string }) => {
  return useQuery({
    queryKey: ['audit-logs', filters],
    queryFn: async (): Promise<AuditLog[]> => {
      let query = supabase
        .from('audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);

      if (filters?.action) {
        query = query.ilike('action', `%${filters.action}%`);
      }

      if (filters?.severity) {
        query = query.eq('severity', filters.severity);
      }

      if (filters?.timeframe) {
        const hours = parseInt(filters.timeframe);
        const startTime = new Date();
        startTime.setHours(startTime.getHours() - hours);
        query = query.gte('created_at', startTime.toISOString());
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },
    refetchInterval: 60000, // Refresh every minute
  });
};

export const useSecurityMetrics = () => {
  return useQuery({
    queryKey: ['security-metrics'],
    queryFn: async (): Promise<SecurityMetrics> => {
      const twentyFourHoursAgo = new Date();
      twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

      // Get security events
      const { data: events, error: eventsError } = await supabase
        .from('security_events')
        .select('*')
        .gte('created_at', twentyFourHoursAgo.toISOString())
        .order('created_at', { ascending: false });

      if (eventsError) throw eventsError;

      // Get active sessions count (estimate from recent logins)
      const { count: activeSessions } = await supabase
        .from('user_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      const totalEvents = events?.length || 0;
      const criticalEvents = events?.filter(e => e.severity === 'critical').length || 0;
      const failedLogins = events?.filter(e => e.event_type === 'authentication_failure').length || 0;
      const recentAlerts = (events || [])
        .filter(e => e.severity === 'high' || e.severity === 'critical')
        .slice(0, 5)
        .map(event => ({
          ...event,
          severity: event.severity as 'low' | 'medium' | 'high' | 'critical'
        }));

      return {
        total_events: totalEvents,
        critical_events: criticalEvents,
        failed_logins: failedLogins,
        active_sessions: activeSessions || 0,
        recent_alerts: recentAlerts
      };
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });
};

export const useRateLimitMetrics = () => {
  return useQuery({
    queryKey: ['rate-limit-metrics'],
    queryFn: async () => {
      const oneHourAgo = new Date();
      oneHourAgo.setHours(oneHourAgo.getHours() - 1);

      const { data, error } = await supabase
        .from('api_rate_limits')
        .select('endpoint, request_count, user_id')
        .gte('window_start', oneHourAgo.toISOString());

      if (error) throw error;

      // Aggregate rate limit data
      const endpointStats = data?.reduce((acc: any, item) => {
        if (!acc[item.endpoint]) {
          acc[item.endpoint] = { total_requests: 0, unique_users: new Set() };
        }
        acc[item.endpoint].total_requests += item.request_count;
        if (item.user_id) {
          acc[item.endpoint].unique_users.add(item.user_id);
        }
        return acc;
      }, {});

      // Convert to array and get top endpoints
      const topEndpoints = Object.entries(endpointStats || {})
        .map(([endpoint, stats]: [string, any]) => ({
          endpoint,
          total_requests: stats.total_requests,
          unique_users: stats.unique_users.size
        }))
        .sort((a, b) => b.total_requests - a.total_requests)
        .slice(0, 10);

      return {
        total_requests: data?.reduce((sum, item) => sum + item.request_count, 0) || 0,
        top_endpoints: topEndpoints,
        rate_limited_users: data?.filter(item => item.request_count > 90).length || 0
      };
    },
    refetchInterval: 60000, // Refresh every minute
  });
};