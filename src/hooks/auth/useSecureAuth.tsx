
import { useAuth } from '@/hooks/useAuth';
import { auditLogger } from '@/utils/security/auditLogger';
import { sessionManager } from '@/utils/security/sessionManager';
import { enhancedRateLimiter, RATE_LIMIT_CONFIGS } from '@/utils/security/enhancedRateLimiter';
import { useEffect } from 'react';
import { toast } from 'sonner';

export const useSecureAuth = () => {
  const auth = useAuth();

  useEffect(() => {
    const handleAuthChange = async () => {
      if (auth.user) {
        // User logged in
        await auditLogger.logLogin(true, {
          user_id: auth.user.id,
          method: 'email'
        });
        await sessionManager.createSession({
          userId: auth.user.id,
          deviceInfo: { userAgent: navigator.userAgent }
        });
      } else {
        // User logged out
        await sessionManager.expireSession(undefined, 'logout');
      }
    };

    handleAuthChange();
  }, [auth.user]);

  // Listen for session timeout events
  useEffect(() => {
    const handleSessionTimeout = (event: CustomEvent) => {
      toast.error('Your session has expired. Please log in again.', {
        duration: 5000,
      });
    };

    window.addEventListener('sessionTimeout', handleSessionTimeout as EventListener);
    return () => {
      window.removeEventListener('sessionTimeout', handleSessionTimeout as EventListener);
    };
  }, []);

  const secureSignIn = async (email: string, password: string) => {
    try {
      // Check rate limit before attempting login
      const clientIP = 'unknown'; // Would be populated server-side in real implementation
      const rateLimitResult = await enhancedRateLimiter.checkLimit(  // Fixed method name
        clientIP, 
        'auth_login',
        RATE_LIMIT_CONFIGS.AUTHENTICATION
      );

      if (!rateLimitResult.allowed) {
        const retryAfter = rateLimitResult.retryAfter ? Math.ceil(rateLimitResult.retryAfter) : 60;
        toast.error(`Too many login attempts. Please try again in ${retryAfter} seconds.`);
        return { success: false, error: 'Rate limit exceeded' };
      }

      const result = await auth.signIn(email, password);
      
      if (result.success) {
        await auditLogger.logLogin(true, { 
          email, 
          method: 'email',
          ip_address: clientIP
        });
      } else {
        await auditLogger.logLogin(false, { 
          email, 
          method: 'email',
          error: result.error || 'Unknown error',
          ip_address: clientIP
        });
        
        // Record authentication failure for rate limiting
        await enhancedRateLimiter.recordFailure(
          clientIP,
          'auth_login',
          { userAgent: navigator.userAgent }
        );
      }
      
      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      await auditLogger.logLogin(false, { 
        email, 
        method: 'email',
        error: errorMessage
      });
      throw error;
    }
  };

  const secureSignOut = async () => {
    await auditLogger.log({
      action: 'logout_initiated',
      resource_type: 'authentication',
      severity: 'low'
    });
    
    await sessionManager.expireSession(undefined, 'manual_logout');
    return auth.signOut();
  };

  const secureSignUp = async (email: string, password: string) => {
    try {
      // Check rate limit for registration
      const clientIP = 'unknown';
      const rateLimitResult = await enhancedRateLimiter.checkLimit(  // Fixed method name
        clientIP,
        'auth_signup',
        RATE_LIMIT_CONFIGS.AUTHENTICATION
      );

      if (!rateLimitResult.allowed) {
        const retryAfter = rateLimitResult.retryAfter ? Math.ceil(rateLimitResult.retryAfter) : 60;
        toast.error(`Too many registration attempts. Please try again in ${retryAfter} seconds.`);
        return { success: false, error: 'Rate limit exceeded' };
      }

      const result = await auth.signUp(email, password);
      
      if (result.success) {
        await auditLogger.log({
          action: 'user_registration',
          resource_type: 'authentication',
          details: { email, method: 'email' },
          severity: 'low'
        });
      }
      
      return result;
    } catch (error) {
      await auditLogger.log({
        action: 'user_registration_failed',
        resource_type: 'authentication',
        details: { 
          email, 
          method: 'email',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        severity: 'medium'
      });
      throw error;
    }
  };

  return {
    ...auth,
    signIn: secureSignIn,
    signOut: secureSignOut,
    signUp: secureSignUp,
  };
};
