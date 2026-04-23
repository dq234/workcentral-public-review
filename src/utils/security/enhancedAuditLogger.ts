
import { supabase } from '@/integrations/supabase/client';

export interface EnhancedAuditLogEntry {
  user_id?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: Record<string, any>;
  ip_address?: string;
  user_agent?: string;
  session_id?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

export interface SecurityEvent {
  event_type: string;
  user_id?: string;
  ip_address?: string;
  user_agent?: string;
  event_data?: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

class EnhancedAuditLogger {
  private static instance: EnhancedAuditLogger;
  private sessionId: string;

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.setupPeriodicCleanup();
  }

  public static getInstance(): EnhancedAuditLogger {
    if (!EnhancedAuditLogger.instance) {
      EnhancedAuditLogger.instance = new EnhancedAuditLogger();
    }
    return EnhancedAuditLogger.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getClientInfo(): { ip_address?: string; user_agent?: string } {
    return {
      user_agent: navigator.userAgent,
      // IP address would be collected server-side in a real implementation
    };
  }

  private setupPeriodicCleanup(): void {
    // Run cleanup every 24 hours
    setInterval(async () => {
      try {
        await supabase.rpc('cleanup_security_data');
      } catch (error) {
        console.error('Failed to run security cleanup:', error);
      }
    }, 24 * 60 * 60 * 1000);
  }

  public async logSecurityEvent(event: SecurityEvent): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const clientInfo = this.getClientInfo();

      const securityEvent = {
        ...event,
        user_id: event.user_id || user?.id,
        ...clientInfo,
      };

      const { error } = await supabase
        .from('security_events')
        .insert(securityEvent);

      if (error) {
        console.error('Failed to log security event:', error);
      }

      // For critical events, also create notifications
      if (event.severity === 'critical' || event.severity === 'high') {
        await this.notifyAdmins(securityEvent);
      }
    } catch (error) {
      console.error('Security event logging failed:', error);
    }
  }

  public async log(entry: Omit<EnhancedAuditLogEntry, 'user_agent' | 'session_id'>): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const clientInfo = this.getClientInfo();

      const auditEntry: EnhancedAuditLogEntry = {
        ...entry,
        user_id: entry.user_id || user?.id,
        session_id: this.sessionId,
        ...clientInfo,
      };

      const { error } = await supabase
        .from('audit_logs')
        .insert(auditEntry);

      if (error) {
        console.error('Failed to log audit entry:', error);
        // Fallback to console logging for critical events
        if (entry.severity === 'critical') {
          console.error('CRITICAL AUDIT EVENT:', auditEntry);
        }
      }

      // Log as security event if high severity
      if (entry.severity === 'high' || entry.severity === 'critical') {
        await this.logSecurityEvent({
          event_type: `audit_${entry.action}`,
          event_data: auditEntry.details,
          severity: entry.severity
        });
      }
    } catch (error) {
      console.error('Audit logging failed:', error);
    }
  }

  private async notifyAdmins(event: SecurityEvent): Promise<void> {
    try {
      // Get admin users
      const { data: admins } = await supabase
        .from('user_roles')
        .select('user_id')
        .in('role', ['admin', 'super_admin']);

      if (admins) {
        for (const admin of admins) {
          await supabase.rpc('create_notification', {
            p_user_id: admin.user_id,
            p_title: `${event.severity.toUpperCase()} Security Alert`,
            p_message: `Security Event: ${event.event_type}`,
            p_type: event.severity === 'critical' ? 'error' : 'warning',
            p_category: 'security',
            p_data: event.event_data
          });
        }
      }
    } catch (error) {
      console.error('Failed to notify admins:', error);
    }
  }

  // Enhanced convenience methods
  public async logAuthenticationAttempt(success: boolean, details?: Record<string, any>): Promise<void> {
    await this.log({
      action: success ? 'authentication_success' : 'authentication_failure',
      resource_type: 'authentication',
      details,
      severity: success ? 'low' : 'medium'
    });

    if (!success) {
      await this.logSecurityEvent({
        event_type: 'failed_login_attempt',
        event_data: details,
        severity: 'medium'
      });
    }
  }

  public async logDataAccess(resourceType: string, resourceId: string, action: 'read' | 'write' | 'delete'): Promise<void> {
    await this.log({
      action: `data_${action}`,
      resource_type: resourceType,
      resource_id: resourceId,
      severity: action === 'delete' ? 'high' : 'low'
    });
  }

  public async logSuspiciousActivity(activity: string, details?: Record<string, any>): Promise<void> {
    await this.logSecurityEvent({
      event_type: 'suspicious_activity',
      event_data: { activity, ...details },
      severity: 'high'
    });

    await this.log({
      action: 'suspicious_activity_detected',
      resource_type: 'security',
      details: { activity, ...details },
      severity: 'high'
    });
  }

  public async logPasswordChange(userId: string): Promise<void> {
    await this.log({
      action: 'password_changed',
      resource_type: 'user_account',
      resource_id: userId,
      severity: 'medium'
    });

    // Invalidate all sessions for this user
    await this.invalidateUserSessions(userId);
  }

  private async invalidateUserSessions(userId: string): Promise<void> {
    try {
      await supabase
        .from('user_sessions')
        .update({ is_active: false, ended_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('is_active', true);
    } catch (error) {
      console.error('Failed to invalidate user sessions:', error);
    }
  }
}

export const enhancedAuditLogger = EnhancedAuditLogger.getInstance();
