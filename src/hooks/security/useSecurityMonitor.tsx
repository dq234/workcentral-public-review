import { useState, useEffect, useCallback } from 'react';
import { enhancedSecurityManager } from '@/utils/security/enhancedSecurityManager';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface SecurityStatus {
  sessionValid: boolean;
  sessionTimeLeft: number;
  rateLimitStatus: { allowed: boolean; remaining: number; resetTime: number } | null;
  lastSecurityCheck: number;
}

export const useSecurityMonitor = () => {
  const { user } = useAuth();
  const [securityStatus, setSecurityStatus] = useState<SecurityStatus>({
    sessionValid: true,
    sessionTimeLeft: 0,
    rateLimitStatus: null,
    lastSecurityCheck: Date.now()
  });

  const [isMonitoring, setIsMonitoring] = useState(false);

  // Check session validity
  const checkSession = useCallback(async () => {
    try {
      const { valid, timeLeft } = await enhancedSecurityManager.validateSession();
      
      setSecurityStatus(prev => ({
        ...prev,
        sessionValid: valid,
        sessionTimeLeft: timeLeft,
        lastSecurityCheck: Date.now()
      }));

      // Warn user if session is expiring soon
      if (valid && timeLeft > 0 && timeLeft < 300) { // Less than 5 minutes
        toast.warning(`Session expires in ${Math.floor(timeLeft / 60)} minutes`, {
          duration: 5000
        });
      }

      // Force logout if session is invalid
      if (!valid && user) {
        toast.error('Session expired. Please log in again.');
        // Handle logout - you might want to call a logout function here
      }

      return { valid, timeLeft };
    } catch (error) {
      console.error('Session check failed:', error);
      return { valid: false, timeLeft: 0 };
    }
  }, [user]);

  // Check rate limit status
  const checkRateLimit = useCallback(async (action: string = 'general') => {
    if (!user) return null;

    try {
      const result = await enhancedSecurityManager.checkRateLimit(
        user.id, 
        action
      );

      setSecurityStatus(prev => ({
        ...prev,
        rateLimitStatus: result
      }));

      // Warn user if approaching rate limit
      if (!result.allowed) {
        toast.error('Rate limit exceeded. Please slow down your requests.');
        await enhancedSecurityManager.logSecurityEvent(
          'rate_limit_exceeded',
          'medium',
          { action, userId: user.id }
        );
      } else if (result.remaining < 10) {
        toast.warning(`Rate limit warning: ${result.remaining} requests remaining`);
      }

      return result;
    } catch (error) {
      console.error('Rate limit check failed:', error);
      return null;
    }
  }, [user]);

  // Validate input before sending to server
  const validateInput = useCallback((
    input: any, 
    type: 'text' | 'html' | 'email' | 'url' = 'text'
  ) => {
    const result = enhancedSecurityManager.validateAndSanitizeInput(input, type);
    
    if (!result.isValid) {
      toast.error(`Input validation failed: ${result.errors.join(', ')}`);
      enhancedSecurityManager.logSecurityEvent(
        'input_validation_failed',
        'low',
        { errors: result.errors, input: input?.substring(0, 100) }
      );
    }

    return result;
  }, []);

  // Log security events
  const logSecurityEvent = useCallback(async (
    eventType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    data: Record<string, any> = {}
  ) => {
    await enhancedSecurityManager.logSecurityEvent(
      eventType,
      severity,
      data,
      user?.id
    );
  }, [user]);

  // Start monitoring
  const startMonitoring = useCallback(() => {
    if (isMonitoring) return;

    setIsMonitoring(true);
    
    // Check session every 30 seconds
    const sessionInterval = setInterval(checkSession, 30000);
    
    // Initial checks
    checkSession();
    
    // Set security headers
    enhancedSecurityManager.setSecurityHeaders();

    // Cleanup function
    return () => {
      clearInterval(sessionInterval);
      setIsMonitoring(false);
    };
  }, [isMonitoring, checkSession]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
  }, []);

  // Auto-start monitoring when user is logged in
  useEffect(() => {
    if (user && !isMonitoring) {
      const cleanup = startMonitoring();
      return cleanup;
    } else if (!user && isMonitoring) {
      stopMonitoring();
    }
  }, [user, isMonitoring, startMonitoring, stopMonitoring]);

  // Handle page visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && user) {
        // Check session when page becomes visible
        checkSession();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, checkSession]);

  return {
    securityStatus,
    checkSession,
    checkRateLimit,
    validateInput,
    logSecurityEvent,
    startMonitoring,
    stopMonitoring,
    isMonitoring
  };
};