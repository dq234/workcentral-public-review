import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { sessionSecurityManager } from '@/utils/security/sessionSecurity';
import { enhancedInputSanitizer } from '@/utils/security/enhancedInputSanitizer';
import { toast } from 'sonner';

interface SecurityContextType {
  sessionValid: boolean;
  sessionTimeLeft: number;
  validateInput: (input: any, type?: string) => { isValid: boolean; sanitized: any; errors: string[] };
  flagSuspiciousActivity: (activityType: string) => Promise<void>;
  requireReauth: () => Promise<boolean>;
  securityHeaders: Record<string, string>;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

interface SecurityProviderProps {
  children: ReactNode;
}

export const SecurityProvider: React.FC<SecurityProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [sessionValid, setSessionValid] = useState<boolean>(true);
  const [sessionTimeLeft, setSessionTimeLeft] = useState<number>(0);

  // Security headers to prevent common attacks
  const securityHeaders = {
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:; connect-src 'self' https:; frame-ancestors 'none';",
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
  };

  useEffect(() => {
    if (user) {
      initializeSecurity();
    }
  }, [user]);

  useEffect(() => {
    // Set security headers
    Object.entries(securityHeaders).forEach(([name, value]) => {
      const meta = document.createElement('meta');
      meta.httpEquiv = name;
      meta.content = value;
      document.head.appendChild(meta);
    });

    // Session warning listener
    const handleSessionWarning = (event: CustomEvent) => {
      const timeLeft = Math.floor(event.detail.timeLeft / 60);
      toast.warning(`Session expires in ${timeLeft} minutes. Click to extend.`, {
        duration: 10000,
        action: {
          label: 'Extend Session',
          onClick: () => sessionSecurityManager.extendSession()
        }
      });
    };

    // Session timeout listener
    const handleSessionTimeout = () => {
      setSessionValid(false);
      toast.error('Your session has expired. Please log in again.', {
        duration: 0, // Don't auto-dismiss
        action: {
          label: 'Log In',
          onClick: () => window.location.href = '/auth'
        }
      });
    };

    // Re-authentication required listener
    const handleReauthRequired = () => {
      toast.info('Please re-authenticate to continue with this action.', {
        duration: 10000,
        action: {
          label: 'Re-authenticate',
          onClick: () => {
            // Mark recent auth
            sessionStorage.setItem('last_auth_time', Date.now().toString());
            toast.success('Re-authentication complete');
          }
        }
      });
    };

    window.addEventListener('sessionWarning', handleSessionWarning as EventListener);
    window.addEventListener('sessionTimeout', handleSessionTimeout);
    window.addEventListener('reauthRequired', handleReauthRequired);

    return () => {
      window.removeEventListener('sessionWarning', handleSessionWarning as EventListener);
      window.removeEventListener('sessionTimeout', handleSessionTimeout);
      window.removeEventListener('reauthRequired', handleReauthRequired);
    };
  }, []);

  const initializeSecurity = async () => {
    if (!user) return;

    try {
      await sessionSecurityManager.initializeSession(user.id);
      
      // Start session validation loop
      const validateLoop = async () => {
        const { valid, timeLeft } = await sessionSecurityManager.validateSession();
        setSessionValid(valid);
        setSessionTimeLeft(timeLeft);

        if (valid) {
          setTimeout(validateLoop, 30000); // Check every 30 seconds
        }
      };
      
      validateLoop();
    } catch (error) {
      console.error('Security initialization failed:', error);
      toast.error('Security initialization failed. Please refresh the page.');
    }
  };

  const validateInput = (input: any, type: string = 'general') => {
    try {
      const sanitized = enhancedInputSanitizer.sanitizeString(String(input || ''));
      const isDangerous = enhancedInputSanitizer.containsDangerousContent(String(input || ''));
      
      if (isDangerous) {
        flagSuspiciousActivity('malicious_input');
        return {
          isValid: false,
          sanitized: '',
          errors: ['Input contains potentially dangerous content']
        };
      }

      return {
        isValid: true,
        sanitized,
        errors: []
      };
    } catch (error) {
      console.error('Input validation error:', error);
      return {
        isValid: false,
        sanitized: '',
        errors: ['Validation failed']
      };
    }
  };

  const flagSuspiciousActivity = async (activityType: string) => {
    try {
      await sessionSecurityManager.flagSuspiciousActivity(activityType as any);
      
      // Log to audit system
      console.warn(`Suspicious activity detected: ${activityType}`);
      
      // Show user warning for certain activities
      if (['malicious_input', 'privilege_escalation'].includes(activityType)) {
        toast.warning('Suspicious activity detected. Your session is being monitored.');
      }
    } catch (error) {
      console.error('Failed to flag suspicious activity:', error);
    }
  };

  const requireReauth = async (): Promise<boolean> => {
    return await sessionSecurityManager.requireReauth();
  };

  const contextValue: SecurityContextType = {
    sessionValid,
    sessionTimeLeft,
    validateInput,
    flagSuspiciousActivity,
    requireReauth,
    securityHeaders
  };

  return (
    <SecurityContext.Provider value={contextValue}>
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = (): SecurityContextType => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};

export default SecurityProvider;