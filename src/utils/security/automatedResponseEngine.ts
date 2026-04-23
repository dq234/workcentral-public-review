import { supabase } from '@/integrations/supabase/client';

export interface SecurityEvent {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: string;
  sourceIP?: string;
  userId?: string;
  sessionId?: string;
  details?: Record<string, any>;
}

export interface SecurityRule {
  id: string;
  name: string;
  description: string;
  event_type: string;
  severity_threshold: 'low' | 'medium' | 'high' | 'critical';
  response_id: string;
  is_active: boolean;
}

export interface SecurityResponse {
  id: string;
  name: string;
  description: string;
  action: 'block_ip' | 'suspend_user' | 'escalate_to_admin' | 'quarantine_session' | 'force_password_reset';
  severity: 'low' | 'medium' | 'high' | 'critical';
  duration?: number; // in seconds
}

class AutomatedResponseEngine {
  private static instance: AutomatedResponseEngine;
  private rules: SecurityRule[] = [];
  private activeResponses: Map<string, SecurityResponse> = new Map();

  private constructor() {
    this.initializeDefaultRules();
  }

  public static getInstance(): AutomatedResponseEngine {
    if (!AutomatedResponseEngine.instance) {
      AutomatedResponseEngine.instance = new AutomatedResponseEngine();
    }
    return AutomatedResponseEngine.instance;
  }

  private initializeDefaultRules(): void {
    // Example rules - these would be loaded from a database in a real application
    const defaultResponses: SecurityResponse[] = [
      {
        id: 'response-1',
        name: 'Block High Risk IP',
        description: 'Blocks an IP address for a specified duration',
        action: 'block_ip',
        severity: 'high',
        duration: 3600 // 1 hour
      },
      {
        id: 'response-2',
        name: 'Suspend User Account',
        description: 'Suspends a user account for a specified duration',
        action: 'suspend_user',
        severity: 'critical',
        duration: 86400 // 24 hours
      },
      {
        id: 'response-3',
        name: 'Escalate to Admin',
        description: 'Notifies administrators of a security event',
        action: 'escalate_to_admin',
        severity: 'medium'
      },
      {
        id: 'response-4',
        name: 'Quarantine Session',
        description: 'Terminates a user session',
        action: 'quarantine_session',
        severity: 'high'
      },
      {
        id: 'response-5',
        name: 'Force Password Reset',
        description: 'Forces a user to reset their password',
        action: 'force_password_reset',
        severity: 'medium'
      }
    ];

    defaultResponses.forEach(response => {
      this.activeResponses.set(response.id, response);
    });

    const defaultRules: SecurityRule[] = [
      {
        id: 'rule-1',
        name: 'High Failed Login Attempts',
        description: 'Triggers when there are multiple failed login attempts from the same IP',
        event_type: 'login_failure',
        severity_threshold: 'medium',
        response_id: 'response-1',
        is_active: true
      },
      {
        id: 'rule-2',
        name: 'Suspicious Activity Detected',
        description: 'Triggers when suspicious activity is detected on a user account',
        event_type: 'suspicious_activity',
        severity_threshold: 'high',
        response_id: 'response-2',
        is_active: true
      },
      {
        id: 'rule-3',
        name: 'Critical Data Access',
        description: 'Triggers when critical data is accessed',
        event_type: 'data_access',
        severity_threshold: 'critical',
        response_id: 'response-3',
        is_active: true
      },
      {
        id: 'rule-4',
        name: 'Session Hijacking Attempt',
        description: 'Triggers when a session hijacking attempt is detected',
        event_type: 'session_hijacking',
        severity_threshold: 'high',
        response_id: 'response-4',
        is_active: true
      },
      {
        id: 'rule-5',
        name: 'Password Reset Request',
        description: 'Triggers when a user requests a password reset',
        event_type: 'password_reset_request',
        severity_threshold: 'low',
        response_id: 'response-5',
        is_active: true
      }
    ];

    defaultRules.forEach(rule => {
      this.rules.push(rule);
    });
  }

  public async evaluateEvent(event: SecurityEvent): Promise<void> {
    try {
      console.log(`Evaluating security event: ${event.type}`);
      
      for (const rule of this.rules) {
        if (rule.is_active && event.type === rule.event_type && this.isSeverityMet(event.severity, rule.severity_threshold)) {
          const response = this.activeResponses.get(rule.response_id);
          if (response) {
            await this.executeResponse(response, event);
          } else {
            console.warn(`Response not found for ID: ${rule.response_id}`);
          }
        }
      }
    } catch (error) {
      console.error('Failed to evaluate security event:', error);
    }
  }

  private isSeverityMet(eventSeverity: string, thresholdSeverity: string): boolean {
    const severityLevels = {
      'low': 1,
      'medium': 2,
      'high': 3,
      'critical': 4
    };

    return severityLevels[eventSeverity] >= severityLevels[thresholdSeverity];
  }

  private async executeResponse(response: SecurityResponse, event: SecurityEvent): Promise<void> {
    try {
      console.log(`Executing automated response: ${response.action} for event: ${event.type}`);
      
      switch (response.action) {
        case 'block_ip':
          await this.blockIP(event.sourceIP, response.duration);
          break;
        case 'suspend_user':
          await this.suspendUser(event.userId, response.duration);
          break;
        case 'escalate_to_admin':
          await this.escalateToAdmin(event, response.severity);
          break;
        case 'quarantine_session':
          await this.quarantineSession(event.sessionId);
          break;
        case 'force_password_reset':
          await this.forcePasswordReset(event.userId);
          break;
        default:
          console.warn(`Unknown response action: ${response.action}`);
      }

      await this.logResponse(event, response);
    } catch (error) {
      console.error('Failed to execute automated response:', error);
    }
  }

  private async blockIP(ip: string, duration: number = 3600): Promise<void> {
    // Would implement IP blocking logic
    console.log(`Blocking IP ${ip} for ${duration} seconds`);
  }

  private async suspendUser(userId: string, duration: number = 3600): Promise<void> {
    try {
      // Note: Using a simulated suspension since we don't have is_suspended field
      console.log(`Suspending user ${userId} for ${duration} seconds`);
      // In a real implementation, this would update user status in the database
    } catch (error) {
      console.error('Failed to suspend user:', error);
    }
  }

  private async escalateToAdmin(event: SecurityEvent, severity: 'low' | 'medium' | 'high' | 'critical'): Promise<void> {
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      
      // Get admin users
      const { data: admins } = await supabase
        .from('user_roles')
        .select('user_id')
        .eq('role', 'admin');

      if (admins) {
        for (const admin of admins) {
          await supabase.rpc('create_notification', {
            p_user_id: admin.user_id,
            p_title: `${severity.toUpperCase()} Security Alert`,
            p_message: `Security event detected: ${event.type}`,
            p_type: severity === 'critical' ? 'error' : 'warning',
            p_category: 'security',
            p_data: { event_type: event.type, source_ip: event.sourceIP }
          });
        }
      }
    } catch (error) {
      console.error('Failed to escalate to admin:', error);
    }
  }

  private async quarantineSession(sessionId?: string): Promise<void> {
    if (!sessionId) return;
    
    try {
      const { sessionManager } = await import('./sessionManager');
      await sessionManager.revokeSession(sessionId, 'security_quarantine');
    } catch (error) {
      console.error('Failed to quarantine session:', error);
    }
  }

  private async forcePasswordReset(userId?: string): Promise<void> {
    if (!userId) return;
    
    try {
      console.log(`Forcing password reset for user ${userId}`);
      // Would implement password reset logic
    } catch (error) {
      console.error('Failed to force password reset:', error);
    }
  }

  private async logResponse(event: SecurityEvent, response: SecurityResponse): Promise<void> {
    try {
      const { auditLogger } = await import('./auditLogger');
      
      // Convert SecurityEvent to plain object for JSON serialization
      const eventData = {
        type: event.type,
        severity: event.severity,
        timestamp: event.timestamp,
        sourceIP: event.sourceIP,
        userId: event.userId,
        sessionId: event.sessionId,
        details: event.details
      };

      await auditLogger.log({
        action: 'automated_security_response',
        resource_type: 'security',
        resource_id: response.id,
        details: {
          original_event: eventData,
          automated_action: {
            action: response.action,
            severity: response.severity,
            duration: response.duration
          }
        },
        severity: response.severity as 'low' | 'medium' | 'high' | 'critical'
      });
    } catch (error) {
      console.error('Failed to log automated response:', error);
    }
  }

  public async addRule(rule: SecurityRule): Promise<void> {
    this.rules.push(rule);
  }

  public async removeRule(ruleId: string): Promise<void> {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
  }

  public async getRules(): Promise<SecurityRule[]> {
    return this.rules;
  }

  public async addResponse(response: SecurityResponse): Promise<void> {
    this.activeResponses.set(response.id, response);
  }

  public async removeResponse(responseId: string): Promise<void> {
    this.activeResponses.delete(responseId);
  }

  public async getResponses(): Promise<SecurityResponse[]> {
    return Array.from(this.activeResponses.values());
  }
}

export const automatedResponseEngine = AutomatedResponseEngine.getInstance();
