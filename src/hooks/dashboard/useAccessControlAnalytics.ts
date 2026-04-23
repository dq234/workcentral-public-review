import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AccessMetrics {
  failedLogins: number;
  successfulLogins: number;
  uniqueUsers: number;
  suspiciousActivity: number;
  patterns: Array<{
    hour: string;
    logins: number;
    failures: number;
  }>;
  alerts: Array<{
    id: string;
    title: string;
    description: string;
    severity: string;
    timestamp: string;
  }>;
}

interface PermissionAnalysis {
  distribution: Array<{
    role: string;
    users: number;
    percentage: number;
  }>;
  recentChanges: Array<{
    id: string;
    user: string;
    action: string;
    role: string;
    timestamp: string;
  }>;
  privilegedUsers: Array<{
    id: string;
    email: string;
    role: string;
    lastLogin: string;
  }>;
}

export const useAccessControlAnalytics = () => {
  const [accessMetrics, setAccessMetrics] = useState<AccessMetrics | null>(null);
  const [permissionAnalysis, setPermissionAnalysis] = useState<PermissionAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccessControlData = async () => {
    try {
      setIsLoading(true);

      // Fetch authentication events
      const { data: authEvents, error: authError } = await supabase
        .from('security_events')
        .select('*')
        .in('event_type', ['login_success', 'login_failure', 'authentication_failure'])
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (authError) throw authError;

      // Fetch user roles for permission analysis
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('*, user_id')
        .eq('is_active', true);

      if (rolesError) throw rolesError;

      // Calculate access metrics
      const failedLogins = (authEvents || []).filter(
        event => event.event_type === 'login_failure' || event.event_type === 'authentication_failure'
      ).length;

      const successfulLogins = (authEvents || []).filter(
        event => event.event_type === 'login_success'
      ).length;

      const uniqueUsers = new Set(
        (authEvents || []).map(event => event.user_id).filter(Boolean)
      ).size;

      // Generate hourly patterns for the last 24 hours
      const now = new Date();
      const patterns = Array.from({ length: 24 }, (_, i) => {
        const hour = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
        const hourStart = new Date(hour.getFullYear(), hour.getMonth(), hour.getDate(), hour.getHours());
        const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000);
        
        const hourEvents = (authEvents || []).filter(event => {
          const eventTime = new Date(event.created_at);
          return eventTime >= hourStart && eventTime < hourEnd;
        });

        const logins = hourEvents.filter(e => e.event_type === 'login_success').length;
        const failures = hourEvents.filter(e => 
          e.event_type === 'login_failure' || e.event_type === 'authentication_failure'
        ).length;

        return {
          hour: hour.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          logins,
          failures
        };
      });

      // Generate alerts for suspicious activity
      const alerts = [];
      
      // Check for multiple failed logins
      const failedLoginsByUser = new Map();
      (authEvents || []).forEach(event => {
        if (event.event_type === 'login_failure' && event.user_id) {
          const count = failedLoginsByUser.get(event.user_id) || 0;
          failedLoginsByUser.set(event.user_id, count + 1);
        }
      });

      failedLoginsByUser.forEach((count, userId) => {
        if (count >= 5) {
          alerts.push({
            id: `failed-login-${userId}`,
            title: 'Multiple Failed Login Attempts',
            description: `User has ${count} failed login attempts in the last 24 hours`,
            severity: 'high',
            timestamp: new Date().toISOString()
          });
        }
      });

      // Check for unusual login times
      const unusualHours = patterns.filter(p => 
        (parseInt(p.hour.split(':')[0]) < 6 || parseInt(p.hour.split(':')[0]) > 22) && p.logins > 0
      );

      if (unusualHours.length > 0) {
        alerts.push({
          id: 'unusual-hours',
          title: 'Login Activity During Unusual Hours',
          description: `${unusualHours.length} login attempts detected outside normal business hours`,
          severity: 'medium',
          timestamp: new Date().toISOString()
        });
      }

      setAccessMetrics({
        failedLogins,
        successfulLogins,
        uniqueUsers,
        suspiciousActivity: alerts.length,
        patterns,
        alerts
      });

      // Analyze permissions
      const roleDistribution = new Map();
      const totalUsers = userRoles?.length || 0;

      (userRoles || []).forEach(userRole => {
        const role = userRole.role;
        const count = roleDistribution.get(role) || 0;
        roleDistribution.set(role, count + 1);
      });

      const distribution = Array.from(roleDistribution.entries()).map(([role, users]) => ({
        role,
        users,
        percentage: totalUsers > 0 ? Math.round((users / totalUsers) * 100) : 0
      }));

      // Get recent role changes from audit logs
      const { data: auditLogs, error: auditError } = await supabase
        .from('audit_logs')
        .select('*')
        .in('action', ['role_assigned', 'role_change', 'role_revoked'])
        .order('created_at', { ascending: false })
        .limit(10);

      if (auditError) console.error('Error fetching audit logs:', auditError);

      const recentChanges = (auditLogs || []).map(log => ({
        id: log.id,
        user: (log.details as any)?.target_user || 'Unknown',
        action: log.action,
        role: (log.details as any)?.role || (log.details as any)?.new_role || 'Unknown',
        timestamp: log.created_at
      }));

      // Get privileged users (admins and super admins)
      const privilegedUsers = (userRoles || [])
        .filter(userRole => ['admin', 'super_admin'].includes(userRole.role))
        .map(userRole => ({
          id: userRole.user_id,
          email: `user-${userRole.user_id}`, // Simplified since we can't join profiles easily
          role: userRole.role,
          lastLogin: 'N/A' // Would need to join with auth events for actual last login
        }));

      setPermissionAnalysis({
        distribution,
        recentChanges,
        privilegedUsers
      });

    } catch (err) {
      console.error('Error fetching access control data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch access control data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccessControlData();

    // Refresh data every 2 minutes
    const interval = setInterval(fetchAccessControlData, 120000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  return {
    accessMetrics,
    permissionAnalysis,
    isLoading,
    error,
    refetch: fetchAccessControlData
  };
};