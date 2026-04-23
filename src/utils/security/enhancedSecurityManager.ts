import { supabase } from '@/integrations/supabase/client';
import { inputSanitizer } from './inputSanitizer';

interface SecurityConfig {
  maxRequestsPerMinute: number;
  maxLoginAttempts: number;
  sessionTimeoutMinutes: number;
  enableAuditLogging: boolean;
}

class EnhancedSecurityManager {
  private static instance: EnhancedSecurityManager;
  private config: SecurityConfig = {
    maxRequestsPerMinute: 100,
    maxLoginAttempts: 5,
    sessionTimeoutMinutes: 30,
    enableAuditLogging: true
  };

  private constructor() {}

  public static getInstance(): EnhancedSecurityManager {
    if (!EnhancedSecurityManager.instance) {
      EnhancedSecurityManager.instance = new EnhancedSecurityManager();
    }
    return EnhancedSecurityManager.instance;
  }

  // Rate limiting
  public async checkRateLimit(
    identifier: string, 
    action: string = 'general',
    limit: number = this.config.maxRequestsPerMinute
  ): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
    try {
      const { data, error } = await supabase.rpc('check_enhanced_rate_limit', {
        p_identifier: identifier,
        p_endpoint: action,
        p_limit: limit,
        p_window_minutes: 1
      });

      if (error) throw error;
      return data as { allowed: boolean; remaining: number; resetTime: number };
    } catch (error) {
      console.error('Rate limit check failed:', error);
      // Fail open for availability
      return { allowed: true, remaining: limit - 1, resetTime: Date.now() + 60000 };
    }
  }

  // Authentication security
  public async recordAuthFailure(
    identifier: string, 
    ipAddress?: string, 
    userAgent?: string
  ): Promise<void> {
    try {
      await supabase.rpc('record_auth_failure', {
        p_identifier: identifier,
        p_ip_address: ipAddress,
        p_user_agent: userAgent
      });
    } catch (error) {
      console.error('Failed to record auth failure:', error);
    }
  }

  // Input validation and sanitization
  public validateAndSanitizeInput(
    input: any, 
    type: 'text' | 'html' | 'email' | 'url' = 'text'
  ): { isValid: boolean; sanitized: string; errors: string[] } {
    const errors: string[] = [];
    let sanitized = '';

    try {
      if (typeof input !== 'string') {
        input = String(input || '');
      }

      switch (type) {
        case 'html':
          sanitized = inputSanitizer.sanitizeHtml(input);
          break;
        case 'email':
          sanitized = inputSanitizer.sanitizeString(input, 255);
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sanitized)) {
            errors.push('Invalid email format');
          }
          break;
        case 'url':
          sanitized = inputSanitizer.sanitizeString(input, 2048);
          try {
            new URL(sanitized);
          } catch {
            errors.push('Invalid URL format');
          }
          break;
        default:
          sanitized = inputSanitizer.sanitizeString(input);
      }

      // Check for dangerous patterns
      if (inputSanitizer.detectXss(input)) {
        errors.push('Potentially dangerous content detected');
      }

      if (inputSanitizer.detectSqlInjection(input)) {
        errors.push('Potentially dangerous SQL patterns detected');
      }

    } catch (error) {
      errors.push('Input validation failed');
      sanitized = '';
    }

    return {
      isValid: errors.length === 0,
      sanitized,
      errors
    };
  }

  // Security event logging
  public async logSecurityEvent(
    eventType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    data: Record<string, any> = {},
    userId?: string
  ): Promise<void> {
    if (!this.config.enableAuditLogging) return;

    try {
      await supabase.from('security_events').insert({
        event_type: eventType,
        severity,
        user_id: userId,
        event_data: data,
        ip_address: this.getClientIP(),
        user_agent: navigator.userAgent
      });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  }

  // Session management
  public async validateSession(): Promise<{ valid: boolean; timeLeft: number }> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session) {
        return { valid: false, timeLeft: 0 };
      }

      const expiresAt = new Date(session.expires_at || 0).getTime();
      const now = Date.now();
      const timeLeft = Math.max(0, expiresAt - now);

      // Check if session is close to expiring
      const timeoutMs = this.config.sessionTimeoutMinutes * 60 * 1000;
      if (timeLeft < timeoutMs * 0.1) { // Less than 10% of timeout remaining
        await this.refreshSession();
      }

      return {
        valid: timeLeft > 0,
        timeLeft: Math.floor(timeLeft / 1000) // Return in seconds
      };
    } catch (error) {
      console.error('Session validation failed:', error);
      return { valid: false, timeLeft: 0 };
    }
  }

  private async refreshSession(): Promise<void> {
    try {
      const { error } = await supabase.auth.refreshSession();
      if (error) {
        console.error('Session refresh failed:', error);
        await this.logSecurityEvent('session_refresh_failed', 'medium', { error: error.message });
      }
    } catch (error) {
      console.error('Session refresh error:', error);
    }
  }

  // Content Security Policy helpers
  public generateCSPNonce(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  public setSecurityHeaders(): void {
    // This would be implemented server-side, but we can set some client-side headers
    const meta = document.createElement('meta');
    meta.httpEquiv = 'Content-Security-Policy';
    meta.content = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://*.supabase.co",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https://*.supabase.co",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ');
    
    document.head.appendChild(meta);
  }

  private getClientIP(): string {
    // This is a simplified implementation
    // In a real application, you'd get this from request headers
    return 'client';
  }

  // Configuration
  public updateConfig(newConfig: Partial<SecurityConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  public getConfig(): SecurityConfig {
    return { ...this.config };
  }
}

export const enhancedSecurityManager = EnhancedSecurityManager.getInstance();