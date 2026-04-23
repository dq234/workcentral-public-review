
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { enhancedAuditLogger } from '@/utils/security/enhancedAuditLogger';
import { enhancedRateLimiter } from '@/utils/security/enhancedRateLimiter';
import { enhancedSessionManager } from '@/utils/security/enhancedSessionManager';
import { securityInputValidator } from '@/utils/security/securityInputValidator';
import { toast } from 'sonner';

interface SignInData {
  email: string;
  password: string;
}

export const useEnhancedSignIn = () => {
  const [loading, setLoading] = useState(false);

  const signIn = async (data: SignInData) => {
    setLoading(true);

    try {
      // Input validation
      const validation = securityInputValidator.validateInput(data, {
        email: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, maxLength: 254 },
        password: { required: true, minLength: 1, maxLength: 128 }
      });

      if (!validation.isValid) {
        const errorMessage = Object.values(validation.errors)[0];
        toast.error(errorMessage);
        return { error: new Error(errorMessage) };
      }

      // Rate limiting check
      const rateLimitResult = await enhancedRateLimiter.checkRateLimit(
        data.email, 
        'login'
      );

      if (!rateLimitResult.allowed) {
        const errorMessage = 'Too many login attempts. Please try again later.';
        toast.error(errorMessage);
        
        await enhancedAuditLogger.logSecurityEvent({
          event_type: 'login_rate_limit_exceeded',
          event_data: { email: data.email },
          severity: 'medium'
        });

        return { error: new Error(errorMessage) };
      }

      // Attempt sign in
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: validation.sanitizedData.email,
        password: data.password
      });

      if (error) {
        // Log failed attempt
        await enhancedAuditLogger.logAuthenticationAttempt(false, {
          email: data.email,
          error: error.message,
          type: 'signin'
        });

        await enhancedRateLimiter.recordFailure(data.email, 'login', {
          error: error.message
        });

        // Check for suspicious patterns
        if (error.message.includes('Invalid login credentials')) {
          await enhancedAuditLogger.logSuspiciousActivity('invalid_credentials_attempt', {
            email: data.email,
            timestamp: new Date().toISOString()
          });
        }

        return { error };
      }

      // Successful login - create enhanced session
      if (authData.user) {
        await enhancedSessionManager.createSession(authData.user.id);
        
        await enhancedAuditLogger.logAuthenticationAttempt(true, {
          email: data.email,
          type: 'signin',
          user_id: authData.user.id
        });

        toast.success('Successfully signed in!');
      }

      return { data: authData, error: null };

    } catch (error) {
      console.error('Sign in error:', error);
      const errorMessage = 'An unexpected error occurred during sign in';
      toast.error(errorMessage);
      
      await enhancedAuditLogger.logSecurityEvent({
        event_type: 'signin_system_error',
        event_data: { 
          email: data.email,
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        severity: 'high'
      });

      return { error: new Error(errorMessage) };
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/`
        }
      });

      if (error) {
        await enhancedAuditLogger.logSecurityEvent({
          event_type: 'oauth_signin_error',
          event_data: { 
            provider: 'google',
            error: error.message
          },
          severity: 'medium'
        });

        return { error };
      }

      return { data, error: null };
    } catch (error) {
      console.error('Google sign in error:', error);
      
      await enhancedAuditLogger.logSecurityEvent({
        event_type: 'oauth_signin_system_error',
        event_data: { 
          provider: 'google',
          error: error instanceof Error ? error.message : 'Unknown error'
        },
        severity: 'high'
      });

      return { error: new Error('Failed to sign in with Google') };
    } finally {
      setLoading(false);
    }
  };

  return { signIn, signInWithGoogle, loading };
};
