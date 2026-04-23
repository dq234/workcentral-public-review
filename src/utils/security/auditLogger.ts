
import { supabase } from '@/integrations/supabase/client';

export interface AuditLogEntry {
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

class AuditLogger {
  private static instance: AuditLogger;
  private sessionId: string;

  private constructor() {
    this.sessionId = this.generateSessionId();
  }

  public static getInstance(): AuditLogger {
    if (!AuditLogger.instance) {
      AuditLogger.instance = new AuditLogger();
    }
    return AuditLogger.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getClientInfo(): { ip_address?: string; user_agent?: string } {
    return {
      user_agent: navigator.userAgent,
      // IP address would need to be collected server-side
    };
  }

  public async log(entry: Omit<AuditLogEntry, 'user_agent' | 'session_id'>): Promise<void> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      const clientInfo = this.getClientInfo();

      const auditEntry: AuditLogEntry = {
        ...entry,
        user_id: user?.id || undefined,
        session_id: this.sessionId,
        ...clientInfo,
      };

      // Log to our audit table (we'll create this via SQL)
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

      // For high/critical events, also create a notification
      if (entry.severity === 'high' || entry.severity === 'critical') {
        await this.notifyAdmins(auditEntry);
      }
    } catch (error) {
      console.error('Audit logging failed:', error);
    }
  }

  private async notifyAdmins(entry: AuditLogEntry): Promise<void> {
    try {
      // Get admin users
      const { data: admins } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'admin');

      if (admins) {
        for (const admin of admins) {
          await supabase.rpc('create_notification', {
            p_user_id: admin.user_id,
            p_title: `${entry.severity.toUpperCase()} Security Event`,
            p_message: `Action: ${entry.action} on ${entry.resource_type}`,
            p_type: entry.severity === 'critical' ? 'error' : 'warning',
            p_category: 'security',
            p_data: entry.details
          });
        }
      }
    } catch (error) {
      console.error('Failed to notify admins:', error);
    }
  }

  // Convenience methods for common audit events
  public async logLogin(success: boolean, details?: Record<string, any>): Promise<void> {
    await this.log({
      action: success ? 'login_success' : 'login_failure',
      resource_type: 'authentication',
      details,
      severity: success ? 'low' : 'medium'
    });
  }

  public async logDataAccess(resourceType: string, resourceId: string, action: 'read' | 'write' | 'delete'): Promise<void> {
    await this.log({
      action: `data_${action}`,
      resource_type: resourceType,
      resource_id: resourceId,
      severity: action === 'delete' ? 'high' : 'low'
    });
  }

  public async logSecurityEvent(event: string, details?: Record<string, any>): Promise<void> {
    await this.log({
      action: event,
      resource_type: 'security',
      details,
      severity: 'high'
    });
  }

  public async logPaymentEvent(action: string, details?: Record<string, any>): Promise<void> {
    await this.log({
      action: `payment_${action}`,
      resource_type: 'payment',
      details,
      severity: 'medium'
    });
  }
}

export const auditLogger = AuditLogger.getInstance();
