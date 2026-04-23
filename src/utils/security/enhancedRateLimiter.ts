
import { supabase } from '@/integrations/supabase/client';
import { enhancedAuditLogger } from './enhancedAuditLogger';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  retryAfter?: number;
}

export interface RateLimitConfig {
  requests: number;
  windowMs: number;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

export const RATE_LIMIT_CONFIGS = {
  AUTHENTICATION: { requests: 5, windowMs: 15 * 60 * 1000 }, // 5 requests per 15 minutes
  API_CALLS: { requests: 100, windowMs: 60 * 1000 }, // 100 requests per minute
  PASSWORD_RESET: { requests: 3, windowMs: 60 * 60 * 1000 }, // 3 requests per hour
} as const;

class EnhancedRateLimiter {
  private static instance: EnhancedRateLimiter;

  private constructor() {}

  public static getInstance(): EnhancedRateLimiter {
    if (!EnhancedRateLimiter.instance) {
      EnhancedRateLimiter.instance = new EnhancedRateLimiter();
    }
    return EnhancedRateLimiter.instance;
  }

  // Fixed method name to match usage
  public async checkLimit(
    identifier: string,
    operation: string,
    config?: RateLimitConfig
  ): Promise<RateLimitResult> {
    return this.checkRateLimit(identifier, operation, config);
  }

  public async checkRateLimit(
    identifier: string,
    operation: string,
    config?: RateLimitConfig
  ): Promise<RateLimitResult> {
    try {
      const defaultConfig = RATE_LIMIT_CONFIGS.API_CALLS;
      const rateLimitConfig = config || defaultConfig;

      const { data, error } = await supabase.rpc('check_enhanced_rate_limit', {
        p_identifier: identifier,
        p_endpoint: operation,
        p_limit: rateLimitConfig.requests,
        p_window_minutes: Math.floor(rateLimitConfig.windowMs / (1000 * 60)),
        p_progressive_delay: true
      });

      if (error) {
        console.error('Rate limit check failed:', error);
        // Fail open but log the issue
        await enhancedAuditLogger.logSecurityEvent({
          event_type: 'rate_limit_check_failed',
          event_data: { identifier, operation, error: error.message },
          severity: 'medium'
        });
        
        return {
          allowed: true,
          remaining: 0,
          resetTime: Date.now() + rateLimitConfig.windowMs
        };
      }

      const result = data as any;
      return {
        allowed: result.allowed || false,
        remaining: result.remaining || 0,
        resetTime: result.reset_time ? result.reset_time * 1000 : Date.now() + rateLimitConfig.windowMs,
        retryAfter: result.retry_after
      };
    } catch (error) {
      console.error('Rate limiter error:', error);
      return {
        allowed: true,
        remaining: 0,
        resetTime: Date.now() + 60000
      };
    }
  }

  public async recordFailure(
    identifier: string,
    operation: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      await supabase.rpc('record_auth_failure', {
        p_identifier: identifier,
        p_ip_address: metadata?.ipAddress,
        p_user_agent: metadata?.userAgent || navigator.userAgent
      });
    } catch (error) {
      console.error('Failed to record rate limit failure:', error);
    }
  }

  public async isBlocked(identifier: string, operation: string): Promise<boolean> {
    const result = await this.checkRateLimit(identifier, operation);
    return !result.allowed;
  }
}

export const enhancedRateLimiter = EnhancedRateLimiter.getInstance();
