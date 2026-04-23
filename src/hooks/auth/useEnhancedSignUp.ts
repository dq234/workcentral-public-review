
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { enhancedAuditLogger } from '@/utils/security/enhancedAuditLogger';
import { enhancedRateLimiter } from '@/utils/security/enhancedRateLimiter';
import { securityInputValidator } from '@/utils/security/securityInputValidator';
import { toast } from 'sonner';

interface SignUpData {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export const useEnhancedSignUp = () => {
  const [loading, setLoading] = useState(false);

  const signUp = async (data: SignUpData) => {
    setLoading(true);

    try {
      // Input validation
      const validation = securityInputValidator.validateInput(data, 
        securityInputValidator.getCommonRules().userRegistration
      );

      if (!validation.isValid) {
        const errorMessage = Object.values(validation.errors)[0];
        toast.error(errorMessage);
        return { error: new Error(errorMessage) };
      }

      // Rate limiting
      const rateLimitResult = await enhancedRateLimiter.checkRateLimit(
        data.email, 
        'signup'
      );

      if (!rateLimitResult.allowed) {
        const errorMessage = 'Too many signup attempts. Please try again later.';
        toast.error(errorMessage);
        
        await enhancedAuditLogger.logSecurityEvent({
          event_type: 'signup_rate_limit_exceeded',
          event_data: { email: data.email },
          severity: 'medium'
        });

        return { error: new Error(errorMessage) };
      }

      // Additional password validation
      const passwordValidation = securityInputValidator.validatePassword(data.password);
      if (!passwordValidation.isValid) {
        const errorMessage = passwordValidation.errors[0];
        toast.error(errorMessage);
        return { error: new Error(errorMessage) };
      }

      // Attempt signup
      const redirectUrl = `${window.location.origin}/`;
      const { data: authData, error } = await supabase.auth.signUp({
        email: validation.sanitizedData.email,
        password: data.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            first_name: validation.sanitizedData.firstName || '',
            last_name: validation.sanitizedData.lastName || ''
          }
        }
      });

      if (error) {
        await enhancedAuditLogger.logAuthenticationAttempt(false, {
          email: data.email,
          error: error.message,
          type: 'signup'
        });

        await enhancedRateLimiter.recordFailure(data.email, 'signup', {
          error: error.message
        });

        return { error };
      }

      // Log successful signup attempt
      await enhancedAuditLogger.logAuthenticationAttempt(true, {
        email: data.email,
        type: 'signup',
        user_id: authData.user?.id
      });

      toast.success('Account created successfully! Please check your email to verify your account.');
      return { data: authData, error: null };

    } catch (error) {
      console.error('Signup error:', error);
      const errorMessage = 'An unexpected error occurred during signup';
      toast.error(errorMessage);
      
      await enhancedAuditLogger.logSecurityEvent({
        event_type: 'signup_system_error',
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

  return { signUp, loading };
};
