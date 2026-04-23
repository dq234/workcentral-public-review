import { supabase } from '@/integrations/supabase/client';

/**
 * Enhanced Session Security Manager
 * Provides secure session validation, timeout handling, and security monitoring
 */

export interface SessionSecurityConfig {
  sessionTimeout: number; // minutes
  warningTime: number; // minutes before timeout to show warning
  maxConcurrentSessions: number;
  requireReauth: boolean;
}

export interface SecurityFlags {
  suspicious_activity: boolean;
  multiple_ips: boolean;
  unusual_location: boolean;
  privilege_escalation: boolean;
}

interface SessionData {
  user_id: string;
  session_token: string;
  ip_address?: string;
  user_agent?: string;
  last_activity: string;
  expires_at: string;
}

class SessionSecurityManager {
  private static instance: SessionSecurityManager;
  private config: SessionSecurityConfig = {
    sessionTimeout: 30, // 30 minutes
    warningTime: 5, // 5 minutes before timeout
    maxConcurrentSessions: 3,
    requireReauth: true
  };
  
  private sessionCheckInterval: NodeJS.Timeout | null = null;
  private lastActivity: number = Date.now();

  public static getInstance(): SessionSecurityManager {
    if (!SessionSecurityManager.instance) {
      SessionSecurityManager.instance = new SessionSecurityManager();
    }
    return SessionSecurityManager.instance;
  }

  /**
   * Initialize session security monitoring
   */
  public async initializeSession(userId: string): Promise<void> {
    try {
      const sessionToken = await this.generateSecureSessionToken();
      const sessionData = {
        user_id: userId,
        session_token: sessionToken,
        ip_address: await this.getClientIP(),
        user_agent: navigator.userAgent,
        last_activity: new Date().toISOString(),
        expires_at: new Date(Date.now() + this.config.sessionTimeout * 60000).toISOString()
      };

      // Store session in security_sessions table
      const { error } = await supabase
        .from('security_sessions')
        .insert(sessionData);

      if (error) {
        console.error('Failed to create security session:', error);
        throw new Error('Session initialization failed');
      }

      // Store session token securely in sessionStorage (not localStorage for security)
      sessionStorage.setItem('secure_session_token', sessionToken);
      
      // Start session monitoring
      this.startSessionMonitoring();
      
      // Set up activity tracking
      this.setupActivityTracking();

    } catch (error) {
      console.error('Session initialization error:', error);
      throw error;
    }
  }

  /**
   * Validate current session
   */
  public async validateSession(): Promise<{ valid: boolean; timeLeft: number }> {
    try {
      const sessionToken = sessionStorage.getItem('secure_session_token');
      if (!sessionToken) {
        return { valid: false, timeLeft: 0 };
      }

      const { data: session, error } = await supabase
        .from('security_sessions')
        .select('*')
        .eq('session_token', sessionToken)
        .eq('is_active', true)
        .single();

      if (error || !session) {
        await this.invalidateSession();
        return { valid: false, timeLeft: 0 };
      }

      const now = new Date();
      const expiresAt = new Date(session.expires_at);
      
      if (now >= expiresAt) {
        await this.invalidateSession();
        return { valid: false, timeLeft: 0 };
      }

      const timeLeft = Math.floor((expiresAt.getTime() - now.getTime()) / 1000);
      
      // Update last activity
      await this.updateSessionActivity(sessionToken);
      
      return { valid: true, timeLeft };

    } catch (error) {
      console.error('Session validation error:', error);
      return { valid: false, timeLeft: 0 };
    }
  }

  /**
   * Extend session if activity is detected
   */
  public async extendSession(): Promise<boolean> {
    try {
      const sessionToken = sessionStorage.getItem('secure_session_token');
      if (!sessionToken) return false;

      const newExpiryTime = new Date(Date.now() + this.config.sessionTimeout * 60000);

      const { error } = await supabase
        .from('security_sessions')
        .update({
          expires_at: newExpiryTime.toISOString(),
          last_activity: new Date().toISOString()
        })
        .eq('session_token', sessionToken);

      return !error;
    } catch (error) {
      console.error('Session extension error:', error);
      return false;
    }
  }

  /**
   * Invalidate current session
   */
  public async invalidateSession(): Promise<void> {
    try {
      const sessionToken = sessionStorage.getItem('secure_session_token');
      if (sessionToken) {
        await supabase
          .from('security_sessions')
          .update({ is_active: false })
          .eq('session_token', sessionToken);
      }

      // Clear session storage
      sessionStorage.removeItem('secure_session_token');
      
      // Stop monitoring
      if (this.sessionCheckInterval) {
        clearInterval(this.sessionCheckInterval);
      }

      // Dispatch session timeout event
      window.dispatchEvent(new CustomEvent('sessionTimeout'));

    } catch (error) {
      console.error('Session invalidation error:', error);
    }
  }

  /**
   * Check for suspicious activity
   */
  public async flagSuspiciousActivity(activityType: keyof SecurityFlags): Promise<void> {
    try {
      const sessionToken = sessionStorage.getItem('secure_session_token');
      if (!sessionToken) return;

      // Log security event instead of updating flags since we removed security_flags
      await supabase.rpc('log_security_violation', {
        p_table_name: 'security_sessions',
        p_operation: 'suspicious_activity',
        p_details: { activity_type: activityType, timestamp: new Date().toISOString() }
      });

    } catch (error) {
      console.error('Failed to flag suspicious activity:', error);
    }
  }

  /**
   * Force re-authentication for sensitive operations
   */
  public async requireReauth(): Promise<boolean> {
    if (!this.config.requireReauth) return true;

    // Check if recent authentication (within 5 minutes)
    const lastAuth = sessionStorage.getItem('last_auth_time');
    const fiveMinutesAgo = Date.now() - (5 * 60 * 1000);
    
    if (lastAuth && parseInt(lastAuth) > fiveMinutesAgo) {
      return true;
    }

    // Trigger re-authentication
    window.dispatchEvent(new CustomEvent('reauthRequired'));
    return false;
  }

  /**
   * Start session monitoring
   */
  private startSessionMonitoring(): void {
    this.sessionCheckInterval = setInterval(async () => {
      const { valid, timeLeft } = await this.validateSession();
      
      if (!valid) {
        await this.invalidateSession();
        return;
      }

      // Show warning if session expires soon
      if (timeLeft <= this.config.warningTime * 60) {
        window.dispatchEvent(new CustomEvent('sessionWarning', { 
          detail: { timeLeft } 
        }));
      }
    }, 30000); // Check every 30 seconds
  }

  /**
   * Setup activity tracking
   */
  private setupActivityTracking(): void {
    const updateActivity = () => {
      this.lastActivity = Date.now();
    };

    // Track various user activities
    ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'].forEach(event => {
      document.addEventListener(event, updateActivity, { passive: true });
    });

    // Periodically update activity in database
    setInterval(async () => {
      const sessionToken = sessionStorage.getItem('secure_session_token');
      if (sessionToken) {
        await this.updateSessionActivity(sessionToken);
      }
    }, 60000); // Update every minute
  }

  /**
   * Generate secure session token
   */
  private async generateSecureSessionToken(): Promise<string> {
    const array = new Uint8Array(64);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Hash session token for secure storage
   */
  private async hashSessionToken(token: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(token);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  /**
   * Update session activity timestamp
   */
  private async updateSessionActivity(sessionToken: string): Promise<void> {
    try {
      await supabase
        .from('security_sessions')
        .update({ last_activity: new Date().toISOString() })
        .eq('session_token', sessionToken);
    } catch (error) {
      console.error('Failed to update session activity:', error);
    }
  }

  /**
   * Get client IP address (best effort)
   */
  private async getClientIP(): Promise<string> {
    try {
      // This would typically be handled server-side
      // For client-side, we can only get limited info
      return 'client-side-unknown';
    } catch {
      return 'unknown';
    }
  }
}

export const sessionSecurityManager = SessionSecurityManager.getInstance();
export default sessionSecurityManager;