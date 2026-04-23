
import { supabase } from '@/integrations/supabase/client';

interface AuthRateLimitConfig {
  maxAttempts: number;
  windowMinutes: number;
  lockoutMinutes: number;
  progressiveLockout: boolean;
}

interface RateLimitResult {
  allowed: boolean;
  attemptsRemaining: number;
  lockoutUntil?: Date;
  requiresCaptcha: boolean;
}

class AuthenticationRateLimit {
  private static instance: AuthenticationRateLimit;
  
  private readonly config: AuthRateLimitConfig = {
    maxAttempts: 5,
    windowMinutes: 15,
    lockoutMinutes: 30,
    progressiveLockout: true
  };

  private constructor() {}

  public static getInstance(): AuthenticationRateLimit {
    if (!AuthenticationRateLimit.instance) {
      AuthenticationRateLimit.instance = new AuthenticationRateLimit();
    }
    return AuthenticationRateLimit.instance;
  }

  public async checkLoginAttempt(identifier: string): Promise<RateLimitResult> {
    try {
      // Use the existing enhanced rate limit function
      const { data, error } = await supabase.rpc('check_enhanced_rate_limit', {
        p_identifier: identifier,
        p_endpoint: 'auth_login',
        p_limit: this.config.maxAttempts,
        p_window_minutes: this.config.windowMinutes,
        p_progressive_delay: this.config.progressiveLockout
      });

      if (error) {
        console.error('Rate limit check failed:', error);
        // Fail safely - allow but require CAPTCHA
        return {
          allowed: true,
          attemptsRemaining: 0,
          requiresCaptcha: true
        };
      }

      const result = data as any;
      return {
        allowed: result.allowed,
        attemptsRemaining: Math.max(0, this.config.maxAttempts - (result.attempt_count || 0)),
        lockoutUntil: result.locked_until ? new Date(result.locked_until) : undefined,
        requiresCaptcha: (result.attempt_count || 0) >= 3
      };
    } catch (error) {
      console.error('Authentication rate limit error:', error);
      return {
        allowed: true,
        attemptsRemaining: 0,
        requiresCaptcha: true
      };
    }
  }

  public async recordFailedAttempt(identifier: string, metadata?: Record<string, any>): Promise<void> {
    try {
      // Log to audit system instead of non-existent function
      const { auditLogger } = await import('./auditLogger');
      await auditLogger.log({
        action: 'failed_auth_attempt',
        resource_type: 'authentication',
        details: {
          identifier,
          ipAddress: metadata?.ipAddress,
          userAgent: navigator.userAgent,
          metadata: metadata || {}
        },
        severity: 'medium'
      });
    } catch (error) {
      console.error('Failed to record auth attempt:', error);
    }
  }

  public async recordSuccessfulAttempt(identifier: string): Promise<void> {
    try {
      const { auditLogger } = await import('./auditLogger');
      await auditLogger.log({
        action: 'successful_auth_attempt',
        resource_type: 'authentication',
        details: { identifier },
        severity: 'low'
      });
    } catch (error) {
      console.error('Failed to record successful auth attempt:', error);
    }
  }

  public async isLockedOut(identifier: string): Promise<boolean> {
    const result = await this.checkLoginAttempt(identifier);
    return !result.allowed && !!result.lockoutUntil;
  }
}

export const authRateLimit = AuthenticationRateLimit.getInstance();
