import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { sessionSecurityManager } from '@/utils/security/sessionSecurity';
import { toast } from 'sonner';

interface SecurityEvent {
  id: string;
  event_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  event_data: Record<string, any>;
  user_id?: string;
}

interface SecurityMetrics {
  totalEvents: number;
  criticalEvents: number;
  suspiciousActivities: number;
  failedLogins: number;
  lastSecurityScan: string;
  threatLevel: 'low' | 'medium' | 'high' | 'critical';
}

/**
 * Enhanced security monitoring hook
 * Provides real-time security event tracking and threat detection
 */
export const useSecurityMonitoring = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [metrics, setMetrics] = useState<SecurityMetrics | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load security events
  const loadSecurityEvents = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const { data: securityEvents, error } = await supabase
        .from('security_events')
        .select('*')
        .or(`user_id.eq.${user.id},user_id.is.null`)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      setEvents((securityEvents || []).map(event => ({
        ...event,
        severity: event.severity as 'low' | 'medium' | 'high' | 'critical',
        event_data: (event.event_data as Record<string, any>) || {}
      })));
      
      // Calculate metrics
      const now = new Date();
      const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const recentEvents = securityEvents?.filter(event => 
        new Date(event.created_at) > last24Hours
      ) || [];
      
      const criticalEvents = recentEvents.filter(event => 
        event.severity === 'critical'
      ).length;
      
      const suspiciousActivities = recentEvents.filter(event => 
        ['suspicious_activity', 'malicious_input', 'privilege_escalation'].includes(event.event_type)
      ).length;
      
      const failedLogins = recentEvents.filter(event => 
        event.event_type === 'authentication_failure'
      ).length;

      // Determine threat level
      let threatLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
      if (criticalEvents > 0) threatLevel = 'critical';
      else if (suspiciousActivities > 5) threatLevel = 'high';
      else if (failedLogins > 10) threatLevel = 'medium';

      setMetrics({
        totalEvents: recentEvents.length,
        criticalEvents,
        suspiciousActivities,
        failedLogins,
        lastSecurityScan: now.toISOString(),
        threatLevel
      });

    } catch (error) {
      console.error('Failed to load security events:', error);
      toast.error('Failed to load security data');
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Log security event
  const logSecurityEvent = useCallback(async (
    eventType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    eventData: Record<string, any> = {}
  ) => {
    try {
      const { error } = await supabase
        .from('security_events')
        .insert({
          event_type: eventType,
          severity,
          event_data: eventData,
          user_id: user?.id,
          ip_address: 'client-detected',
          user_agent: navigator.userAgent
        });

      if (error) throw error;

      // Reload events to update UI
      await loadSecurityEvents();

      // Show alert for high/critical events
      if (severity === 'critical') {
        toast.error(`Critical security event: ${eventType}`, {
          duration: 10000
        });
      } else if (severity === 'high') {
        toast.warning(`Security alert: ${eventType}`, {
          duration: 5000
        });
      }

    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  }, [user, loadSecurityEvents]);

  // Monitor for suspicious patterns
  const detectSuspiciousActivity = useCallback(() => {
    if (!user) return;

    // Monitor for rapid API calls
    let apiCallCount = 0;
    const apiCallWindow = 60000; // 1 minute
    
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      apiCallCount++;
      
      // Reset counter every minute
      setTimeout(() => {
        apiCallCount = Math.max(0, apiCallCount - 1);
      }, apiCallWindow);
      
      // Alert on excessive API calls
      if (apiCallCount > 100) {
        logSecurityEvent('excessive_api_calls', 'high', {
          callCount: apiCallCount,
          timeWindow: apiCallWindow
        });
      }
      
      return originalFetch.apply(this, args);
    };

    // Monitor for console access (potential debugging/tampering)
    let consoleAccessCount = 0;
    const originalLog = console.log;
    console.log = function(...args) {
      consoleAccessCount++;
      if (consoleAccessCount > 50) {
        logSecurityEvent('excessive_console_access', 'medium', {
          accessCount: consoleAccessCount
        });
      }
      return originalLog.apply(this, args);
    };

    // Monitor for unusual navigation patterns
    let pageChanges = 0;
    const handlePopState = () => {
      pageChanges++;
      if (pageChanges > 20) {
        logSecurityEvent('unusual_navigation', 'medium', {
          pageChanges
        });
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.fetch = originalFetch;
      console.log = originalLog;
    };
  }, [user, logSecurityEvent]);

  // Start monitoring
  const startMonitoring = useCallback(() => {
    if (!user || isMonitoring) return;

    setIsMonitoring(true);
    
    // Load initial data
    loadSecurityEvents();
    
    // Set up real-time subscription
    const subscription = supabase
      .channel('security_monitoring')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'security_events'
      }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setEvents(prev => [payload.new as SecurityEvent, ...prev].slice(0, 100));
        }
      })
      .subscribe();

    // Start suspicious activity detection
    const cleanup = detectSuspiciousActivity();
    
    // Periodic security health check
    const healthCheckInterval = setInterval(async () => {
      const { valid } = await sessionSecurityManager.validateSession();
      if (!valid) {
        logSecurityEvent('session_validation_failed', 'high', {
          timestamp: new Date().toISOString()
        });
      }
    }, 300000); // Every 5 minutes

    // Cleanup function
    return () => {
      setIsMonitoring(false);
      subscription.unsubscribe();
      clearInterval(healthCheckInterval);
      if (cleanup) cleanup();
    };
  }, [user, isMonitoring, loadSecurityEvents, detectSuspiciousActivity, logSecurityEvent]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
  }, []);

  // Auto-start monitoring when user logs in
  useEffect(() => {
    if (user && !isMonitoring) {
      const cleanup = startMonitoring();
      return cleanup;
    }
  }, [user, isMonitoring, startMonitoring]);

  // Generate security report
  const generateSecurityReport = useCallback(async () => {
    if (!metrics) return null;

    const report = {
      timestamp: new Date().toISOString(),
      metrics,
      recommendations: [] as string[],
      threatLevel: metrics.threatLevel
    };

    // Add recommendations based on metrics
    if (metrics.criticalEvents > 0) {
      report.recommendations.push('Immediate action required: Critical security events detected');
    }
    if (metrics.failedLogins > 5) {
      report.recommendations.push('Consider implementing additional authentication security');
    }
    if (metrics.suspiciousActivities > 3) {
      report.recommendations.push('Enhanced monitoring recommended due to suspicious activity');
    }
    if (metrics.threatLevel === 'low') {
      report.recommendations.push('Security status is good, continue regular monitoring');
    }

    return report;
  }, [metrics]);

  return {
    events,
    metrics,
    loading,
    isMonitoring,
    logSecurityEvent,
    startMonitoring,
    stopMonitoring,
    generateSecurityReport,
    refreshData: loadSecurityEvents
  };
};

export default useSecurityMonitoring;