
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { authRateLimit } from '@/utils/security/authenticationRateLimit';
import { deviceFingerprint } from '@/utils/security/deviceFingerprinting';
import { secureErrorHandler } from '@/utils/security/secureErrorHandler';
import { auditLogger } from '@/utils/security/auditLogger';
import { sessionManager } from '@/utils/security/sessionManager';
import { toast } from 'sonner';

interface AuthResult {
  success: boolean;
  user?: any;
  error?: any;
}

export const useSecureAuthEnhanced = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState(null);

  const getClientInfo = () => ({
    ipAddress: 'client-side', // Would be collected server-side in production
    userAgent: navigator.userAgent,
    deviceFingerprint: deviceFingerprint.generateFingerprint()
  });

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    setIsLoading(true);
    const clientInfo = getClientInfo();
    
    try {
      // Check rate limiting
      const rateLimitResult = await authRateLimit.checkLoginAttempt(email);
      
      if (!rateLimitResult.allowed) {
        const errorResult = secureErrorHandler.handleError(
          'AUTH_RATE_LIMITED',
          new Error('Rate limit exceeded'),
          { action: 'login_attempt', userAgent: clientInfo.userAgent }
        );
        
        toast.error(errorResult.userMessage);
        return { success: false, error: errorResult };
      }

      if (rateLimitResult.requiresCaptcha) {
        toast.warning('Please complete the security verification');
        // In a real implementation, you'd show a CAPTCHA here
      }

      // Attempt authentication
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        // Record failed attempt
        await authRateLimit.recordFailedAttempt(email, clientInfo);
        
        const errorResult = secureErrorHandler.handleError(
          error.message.includes('Invalid') ? 'AUTH_INVALID_CREDENTIALS' : 'SYSTEM_ERROR',
          error,
          { action: 'login_attempt', userAgent: clientInfo.userAgent }
        );

        await auditLogger.log({
          action: 'login_failure',
          resource_type: 'authentication',
          details: {
            email,
            errorCode: errorResult.errorCode,
            ...clientInfo
          },
          severity: 'medium'
        });

        toast.error(errorResult.userMessage);
        return { success: false, error: errorResult };
      }

      if (data.user) {
        // Validate device fingerprint
        const deviceValid = await deviceFingerprint.validateDevice(
          data.session?.access_token || '',
          clientInfo.deviceFingerprint
        );

        if (!deviceValid) {
          await auditLogger.log({
            action: 'suspicious_device_detected',
            resource_type: 'security',
            details: { email, ...clientInfo },
            severity: 'high'
          });
          
          toast.warning('New device detected. Please verify your identity.');
        }

        // Create session
        const sessionId = sessionManager.createSession({
          userId: data.user.id,
          deviceInfo: { userAgent: clientInfo.userAgent }
        });

        // Record successful attempt
        await authRateLimit.recordSuccessfulAttempt(email);
        
        await auditLogger.log({
          action: 'login_success',
          resource_type: 'authentication',
          details: {
            email,
            sessionId,
            ...clientInfo
          },
          severity: 'low'
        });

        setUser(data.user);
        toast.success('Successfully signed in');
        return { success: true, user: data.user };
      }

      return { success: false, error: { message: 'Unknown authentication error' } };
    } catch (error) {
      const errorResult = secureErrorHandler.handleError(
        'SYSTEM_ERROR',
        error,
        { action: 'login_attempt', userAgent: clientInfo.userAgent }
      );

      await auditLogger.log({
        action: 'login_system_error',
        resource_type: 'authentication',
        details: {
          email,
          errorCode: errorResult.errorCode,
          ...clientInfo
        },
        severity: 'high'
      });

      toast.error(errorResult.userMessage);
      return { success: false, error: errorResult };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signUp = useCallback(async (email: string, password: string, metadata?: any): Promise<AuthResult> => {
    setIsLoading(true);
    const clientInfo = getClientInfo();

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: metadata
        }
      });

      if (error) {
        const errorResult = secureErrorHandler.handleError(
          'SYSTEM_ERROR',
          error,
          { action: 'signup_attempt', userAgent: clientInfo.userAgent }
        );

        await auditLogger.log({
          action: 'signup_failure',
          resource_type: 'authentication',
          details: {
            email,
            errorCode: errorResult.errorCode,
            ...clientInfo
          },
          severity: 'medium'
        });

        toast.error(errorResult.userMessage);
        return { success: false, error: errorResult };
      }

      if (data.user) {
        await auditLogger.log({
          action: 'signup_success',
          resource_type: 'authentication',
          details: {
            email,
            userId: data.user.id,
            ...clientInfo
          },
          severity: 'low'
        });

        setUser(data.user);
        toast.success('Account created successfully');
        return { success: true, user: data.user };
      }

      return { success: false, error: { message: 'Unknown signup error' } };
    } catch (error) {
      const errorResult = secureErrorHandler.handleError(
        'SYSTEM_ERROR',
        error,
        { action: 'signup_attempt', userAgent: clientInfo.userAgent }
      );

      toast.error(errorResult.userMessage);
      return { success: false, error: errorResult };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    setIsLoading(true);
    
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        const errorResult = secureErrorHandler.handleError(
          'SYSTEM_ERROR',
          error,
          { action: 'logout_attempt' }
        );
        
        toast.error(errorResult.userMessage);
        return { success: false, error: errorResult };
      }

      // Clean up session
      await sessionManager.expireSession(undefined, 'manual_logout');
      
      await auditLogger.log({
        action: 'logout_success',
        resource_type: 'authentication',
        details: {},
        severity: 'low'
      });

      setUser(null);
      toast.success('Successfully signed out');
      return { success: true };
    } catch (error) {
      const errorResult = secureErrorHandler.handleError(
        'SYSTEM_ERROR',
        error,
        { action: 'logout_attempt' }
      );
      
      toast.error(errorResult.userMessage);
      return { success: false, error: errorResult };
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    signIn,
    signUp,
    signOut,
    isLoading,
    user
  };
};
