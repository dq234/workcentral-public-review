import { supabase } from '@/integrations/supabase/client';
import { auditLogger } from './auditLogger';

interface SecurityAlert {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  resolved: boolean;
}

interface SecurityMetrics {
  failedLogins: number;
  suspiciousActivity: number;
  blockedIPs: number;
  activeThreats: number;
}

class RealTimeSecurityMonitor {
  private static instance: RealTimeSecurityMonitor;
  private alerts: SecurityAlert[] = [];
  private metrics: SecurityMetrics = {
    failedLogins: 0,
    suspiciousActivity: 0,
    blockedIPs: 0,
    activeThreats: 0
  };

  private constructor() {}

  public static getInstance(): RealTimeSecurityMonitor {
    if (!RealTimeSecurityMonitor.instance) {
      RealTimeSecurityMonitor.instance = new RealTimeSecurityMonitor();
    }
    return RealTimeSecurityMonitor.instance;
  }

  public async addAlert(alert: Omit<SecurityAlert, 'id' | 'timestamp' | 'resolved'>): Promise<void> {
    const newAlert: SecurityAlert = {
      id: crypto.randomUUID(),
      timestamp: new Date(),
      resolved: false,
      ...alert
    };

    this.alerts.unshift(newAlert);
    
    // Keep only last 100 alerts
    if (this.alerts.length > 100) {
      this.alerts = this.alerts.slice(0, 100);
    }

    // Log to audit system
    await auditLogger.log({
      action: 'security_alert_generated',
      resource_type: 'security',
      details: {
        alertType: alert.type,
        severity: alert.severity,
        message: alert.message
      },
      severity: alert.severity
    });
  }

  public getAlerts(): SecurityAlert[] {
    return [...this.alerts];
  }

  public getMetrics(): SecurityMetrics {
    return { ...this.metrics };
  }

  public async updateMetrics(): Promise<void> {
    try {
      // Get recent security events from audit logs
      const { data: recentEvents } = await supabase
        .from('audit_logs')
        .select('action, severity, created_at')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false });

      if (recentEvents) {
        this.metrics.failedLogins = recentEvents.filter(e => 
          e.action === 'failed_auth_attempt'
        ).length;

        this.metrics.suspiciousActivity = recentEvents.filter(e => 
          e.severity === 'high' || e.severity === 'critical'
        ).length;

        this.metrics.activeThreats = recentEvents.filter(e => 
          e.action === 'security_relevant_error' || 
          e.action === 'rate_limit_exceeded'
        ).length;
      }
    } catch (error) {
      console.error('Failed to update security metrics:', error);
    }
  }

  public resolveAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.resolved = true;
    }
  }
}

export const realTimeSecurityMonitor = RealTimeSecurityMonitor.getInstance();
