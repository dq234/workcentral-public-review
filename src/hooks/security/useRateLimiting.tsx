import { useState, useCallback, useRef } from 'react';
import { authRateLimit } from '@/utils/security/authenticationRateLimit';
import { enhancedRateLimiter } from '@/utils/security/enhancedRateLimiter';

interface RateLimitState {
  isLimited: boolean;
  attemptsRemaining: number;
  resetTime?: Date;
  requiresCaptcha: boolean;
}

export const useRateLimiting = () => {
  const [rateLimitState, setRateLimitState] = useState<RateLimitState>({
    isLimited: false,
    attemptsRemaining: 5,
    requiresCaptcha: false,
  });
  
  const lastCheckTime = useRef<number>(0);

  const checkAuthRateLimit = useCallback(async (identifier: string): Promise<RateLimitState> => {
    try {
      const result = await authRateLimit.checkLoginAttempt(identifier);
      
      const newState: RateLimitState = {
        isLimited: !result.allowed,
        attemptsRemaining: result.attemptsRemaining,
        resetTime: result.lockoutUntil,
        requiresCaptcha: result.requiresCaptcha,
      };
      
      setRateLimitState(newState);
      return newState;
    } catch (error) {
      console.error('Rate limit check failed:', error);
      // Fail safely with conservative limits
      const fallbackState: RateLimitState = {
        isLimited: false,
        attemptsRemaining: 0,
        requiresCaptcha: true,
      };
      setRateLimitState(fallbackState);
      return fallbackState;
    }
  }, []);

  const recordAuthFailure = useCallback(async (
    identifier: string, 
    metadata?: Record<string, any>
  ): Promise<void> => {
    try {
      await authRateLimit.recordFailedAttempt(identifier, metadata);
      // Refresh rate limit state after failure
      await checkAuthRateLimit(identifier);
    } catch (error) {
      console.error('Failed to record auth failure:', error);
    }
  }, [checkAuthRateLimit]);

  const recordAuthSuccess = useCallback(async (identifier: string): Promise<void> => {
    try {
      await authRateLimit.recordSuccessfulAttempt(identifier);
      // Reset rate limit state on success
      setRateLimitState({
        isLimited: false,
        attemptsRemaining: 5,
        requiresCaptcha: false,
      });
    } catch (error) {
      console.error('Failed to record auth success:', error);
    }
  }, []);

  const checkApiRateLimit = useCallback(async (
    operation: string,
    identifier?: string
  ): Promise<{ allowed: boolean; retryAfter?: number }> => {
    try {
      const now = Date.now();
      // Implement client-side rate limiting for API calls
      if (now - lastCheckTime.current < 100) { // Min 100ms between checks
        return { allowed: false, retryAfter: 100 };
      }
      
      lastCheckTime.current = now;
      
      if (identifier) {
        const result = await enhancedRateLimiter.checkLimit(identifier, operation);
        return {
          allowed: result.allowed,
          retryAfter: result.retryAfter,
        };
      }
      
      return { allowed: true };
    } catch (error) {
      console.error('API rate limit check failed:', error);
      return { allowed: true }; // Fail open
    }
  }, []);

  return {
    rateLimitState,
    checkAuthRateLimit,
    recordAuthFailure,
    recordAuthSuccess,
    checkApiRateLimit,
  };
};