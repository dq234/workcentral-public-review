import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SecurityMetrics {
  totalEvents: number;
  criticalEvents: number;
  highSeverityEvents: number;
  authenticationFailures: number;
  activeSessions: number;
  blockedIPs: number;
  threatScore: number;
  complianceScore: number;
}

export const useSecurityMetrics = (timeframe: '1h' | '24h' | '7d' | '30d' = '24h') => {
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMetrics();

    // Set up real-time updates
    const channel = supabase
      .channel('security-metrics-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_events'
      }, () => {
        loadMetrics();
      })
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'user_sessions'
      }, () => {
        loadMetrics();
      })
      .subscribe();

    const interval = setInterval(loadMetrics, 60000); // Refresh every minute

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [timeframe]);

  const loadMetrics = async () => {
    try {
      setLoading(true);
      
      // Calculate time window
      const now = new Date();
      const timeWindows = {
        '1h': 60 * 60 * 1000,
        '24h': 24 * 60 * 60 * 1000,
        '7d': 7 * 24 * 60 * 60 * 1000,
        '30d': 30 * 24 * 60 * 60 * 1000
      };
      const startTime = new Date(now.getTime() - timeWindows[timeframe]);

      // Load security events
      const { data: securityEvents, error: eventsError } = await supabase
        .from('security_events')
        .select('*')
        .gte('created_at', startTime.toISOString());

      if (eventsError) throw eventsError;

      // Load active sessions
      const { data: activeSessions, error: sessionsError } = await supabase
        .from('user_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      if (sessionsError) throw sessionsError;

      // Load audit logs for compliance scoring
      const { data: auditLogs, error: auditError } = await supabase
        .from('audit_logs')
        .select('*')
        .gte('created_at', startTime.toISOString());

      if (auditError) throw auditError;

      // Calculate metrics
      const totalEvents = securityEvents?.length || 0;
      const criticalEvents = securityEvents?.filter(e => e.severity === 'critical').length || 0;
      const highSeverityEvents = securityEvents?.filter(e => e.severity === 'high').length || 0;
      const authenticationFailures = securityEvents?.filter(e => e.event_type === 'authentication_failure').length || 0;
      const blockedIPs = securityEvents?.filter(e => e.event_type === 'ip_blocked').length || 0;

      // Calculate threat score (0-100, lower is better)
      const threatScore = Math.min(100, Math.max(0, 
        100 - (criticalEvents * 15 + highSeverityEvents * 5 + authenticationFailures * 2)
      ));

      // Calculate compliance score based on audit trail completeness
      const complianceScore = Math.min(100, Math.max(0,
        100 - (auditLogs?.filter(log => log.severity === 'high').length || 0) * 3
      ));

      setMetrics({
        totalEvents,
        criticalEvents,
        highSeverityEvents,
        authenticationFailures,
        activeSessions: activeSessions?.length || 0,
        blockedIPs,
        threatScore,
        complianceScore
      });

    } catch (error) {
      console.error('Error loading security metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  return { metrics, loading, refetch: loadMetrics };
};