import { useEffect, useCallback, useState } from 'react';
import { realTimeSecurityMonitor } from '@/utils/security/realTimeSecurityMonitor';
import { enhancedAuditLogger } from '@/utils/security/enhancedAuditLogger';
import { useAuth } from '@/hooks/useAuth';

interface SecurityStatus {
  sessionValid: boolean;
  timeLeft: number;
  rateLimitStatus: 'ok' | 'warning' | 'limited';
  lastCheck: Date;
}

export const useSecurityMonitoring = () => {
  const { user, session } = useAuth();
  const [securityStatus, setSecurityStatus] = useState<SecurityStatus>({
    sessionValid: true,
    timeLeft: 3600,
    rateLimitStatus: 'ok',
    lastCheck: new Date(),
  });
  const [isMonitoring, setIsMonitoring] = useState(false);

  const logSecurityEvent = useCallback(async (
    eventType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    data: Record<string, any>
  ) => {
    try {
      await enhancedAuditLogger.logSecurityEvent({
        event_type: eventType,
        event_data: data,
        severity,
      });
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  }, []);

  const checkSession = useCallback(async () => {
    if (!session || !user) {
      setSecurityStatus(prev => ({
        ...prev,
        sessionValid: false,
        timeLeft: 0,
        lastCheck: new Date(),
      }));
      return;
    }

    try {
      const expiresAt = session.expires_at ? new Date(session.expires_at * 1000) : null;
      const now = new Date();
      const timeLeft = expiresAt ? Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000)) : 3600;

      // Warn user when session is about to expire (less than 5 minutes)
      if (timeLeft > 0 && timeLeft < 300 && securityStatus.sessionValid) {
        await logSecurityEvent('session_expiring_soon', 'medium', {
          timeLeft,
          userId: user.id,
        });
        console.warn('Session expiring soon:', timeLeft, 'seconds remaining');
      }

      // Session expired
      if (timeLeft <= 0) {
        await logSecurityEvent('session_expired', 'medium', {
          userId: user.id,
        });
        setSecurityStatus(prev => ({
          ...prev,
          sessionValid: false,
          timeLeft: 0,
          lastCheck: now,
        }));
        return;
      }

      setSecurityStatus(prev => ({
        ...prev,
        sessionValid: true,
        timeLeft,
        lastCheck: now,
      }));
    } catch (error) {
      console.error('Session validation error:', error);
      await logSecurityEvent('session_validation_error', 'high', {
        error: error instanceof Error ? error.message : 'Unknown error',
        userId: user?.id,
      });
    }
  }, [session, user, securityStatus.sessionValid, logSecurityEvent]);

  const checkRateLimit = useCallback(async (action: string) => {
    if (!user) return;

    try {
      // Implementation would depend on your rate limiting strategy
      // This is a placeholder for rate limit checking
      const result = { allowed: true, remaining: 100 };
      
      if (!result.allowed) {
        setSecurityStatus(prev => ({
          ...prev,
          rateLimitStatus: 'limited',
          lastCheck: new Date(),
        }));
        
        await logSecurityEvent('rate_limit_exceeded', 'high', {
          action,
          userId: user.id,
        });
      } else if (result.remaining < 10) {
        setSecurityStatus(prev => ({
          ...prev,
          rateLimitStatus: 'warning',
          lastCheck: new Date(),
        }));
        
        await logSecurityEvent('rate_limit_warning', 'medium', {
          action,
          remaining: result.remaining,
          userId: user.id,
        });
      } else {
        setSecurityStatus(prev => ({
          ...prev,
          rateLimitStatus: 'ok',
          lastCheck: new Date(),
        }));
      }
    } catch (error) {
      console.error('Rate limit check error:', error);
    }
  }, [user, logSecurityEvent]);

  const startMonitoring = useCallback(() => {
    if (isMonitoring) return;
    
    setIsMonitoring(true);
    
    // Check session every 30 seconds
    const sessionInterval = setInterval(checkSession, 30000);
    
    // Set security headers if available
    if (typeof document !== 'undefined') {
      const metaCSP = document.querySelector('meta[http-equiv="Content-Security-Policy"]');
      if (!metaCSP) {
        const meta = document.createElement('meta');
        meta.httpEquiv = 'Content-Security-Policy';
        meta.content = "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';";
        document.head.appendChild(meta);
      }
    }

    return () => {
      clearInterval(sessionInterval);
      setIsMonitoring(false);
    };
  }, [isMonitoring, checkSession]);

  const stopMonitoring = useCallback(() => {
    setIsMonitoring(false);
  }, []);

  // Auto-start monitoring when user is authenticated
  useEffect(() => {
    if (user) {
      const cleanup = startMonitoring();
      return cleanup;
    } else {
      stopMonitoring();
    }
  }, [user, startMonitoring, stopMonitoring]);

  // Monitor page visibility changes for security
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && user) {
        // Re-validate session when page becomes visible
        checkSession();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, checkSession]);

  return {
    securityStatus,
    logSecurityEvent,
    checkSession,
    checkRateLimit,
    startMonitoring,
    stopMonitoring,
    isMonitoring,
  };
};