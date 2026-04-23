
import { useState, useEffect, useCallback } from 'react';
import { auditLogger } from '@/utils/security/auditLogger';
import { rateLimiter, RATE_LIMITS } from '@/utils/security/rateLimiter';
import { encryptionUtils } from '@/utils/security/encryptionUtils';

interface SecurityMetrics {
  failedLogins: number;
  rateLimitViolations: number;
  suspiciousActivity: number;
  lastSecurityCheck: Date;
}

interface SecurityAlert {
  id: string;
  type: 'rate_limit' | 'failed_auth' | 'suspicious_activity' | 'data_breach';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  details?: Record<string, any>;
}

export const useSecurityMonitor = (userId?: string) => {
  const [metrics, setMetrics] = useState<SecurityMetrics>({
    failedLogins: 0,
    rateLimitViolations: 0,
    suspiciousActivity: 0,
    lastSecurityCheck: new Date()
  });

  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Check rate limits for various actions
  const checkRateLimit = useCallback((action: keyof typeof RATE_LIMITS, identifier: string) => {
    const config = RATE_LIMITS[action];
    const result = rateLimiter.checkLimit(identifier, config);

    if (!result.allowed) {
      const alert: SecurityAlert = {
        id: encryptionUtils.generateSecureToken(8),
        type: 'rate_limit',
        severity: 'medium',
        message: `Rate limit exceeded for ${action}`,
        timestamp: new Date(),
        details: { action, identifier, remaining: result.remaining }
      };

      setAlerts(prev => [...prev, alert]);
      setMetrics(prev => ({ ...prev, rateLimitViolations: prev.rateLimitViolations + 1 }));

      // Log security event
      auditLogger.logSecurityEvent('rate_limit_exceeded', {
        action,
        identifier,
        remaining: result.remaining
      });
    }

    return result;
  }, []);

  // Monitor for suspicious activity patterns
  const detectSuspiciousActivity = useCallback(async (activity: {
    type: string;
    metadata?: Record<string, any>;
  }) => {
    const suspiciousPatterns = [
      'rapid_message_sending',
      'unusual_file_uploads',
      'repeated_failed_requests',
      'anomalous_session_duration'
    ];

    if (suspiciousPatterns.includes(activity.type)) {
      const alert: SecurityAlert = {
        id: encryptionUtils.generateSecureToken(8),
        type: 'suspicious_activity',
        severity: 'high',
        message: `Suspicious activity detected: ${activity.type}`,
        timestamp: new Date(),
        details: activity.metadata
      };

      setAlerts(prev => [...prev, alert]);
      setMetrics(prev => ({ ...prev, suspiciousActivity: prev.suspiciousActivity + 1 }));

      await auditLogger.logSecurityEvent('suspicious_activity_detected', {
        activityType: activity.type,
        userId,
        metadata: activity.metadata
      });
    }
  }, [userId]);

  // Log authentication failures
  const logAuthFailure = useCallback(async (reason: string, details?: Record<string, any>) => {
    const alert: SecurityAlert = {
      id: encryptionUtils.generateSecureToken(8),
      type: 'failed_auth',
      severity: 'medium',
      message: `Authentication failed: ${reason}`,
      timestamp: new Date(),
      details
    };

    setAlerts(prev => [...prev, alert]);
    setMetrics(prev => ({ ...prev, failedLogins: prev.failedLogins + 1 }));

    await auditLogger.logLogin(false, { reason, ...details });
  }, []);

  // Encrypt sensitive data before storage
  const encryptSensitiveData = useCallback(async (data: Record<string, any>) => {
    const sensitiveFields = ['password', 'token', 'apiKey', 'privateKey', 'secret'];
    const encryptedData = { ...data };

    for (const [key, value] of Object.entries(data)) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field)) && typeof value === 'string') {
        try {
          const encrypted = await encryptionUtils.encrypt(value);
          encryptedData[key] = {
            encrypted: encrypted.encryptedData,
            key: encrypted.key,
            iv: encrypted.iv,
            _encrypted: true
          };
        } catch (error) {
          console.error(`Failed to encrypt field ${key}:`, error);
        }
      }
    }

    return encryptedData;
  }, []);

  // Decrypt sensitive data after retrieval
  const decryptSensitiveData = useCallback(async (data: Record<string, any>) => {
    const decryptedData = { ...data };

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'object' && value?._encrypted) {
        try {
          const decrypted = await encryptionUtils.decrypt(
            value.encrypted,
            value.key,
            value.iv
          );
          decryptedData[key] = decrypted;
        } catch (error) {
          console.error(`Failed to decrypt field ${key}:`, error);
        }
      }
    }

    return decryptedData;
  }, []);

  // Clear old alerts
  const clearOldAlerts = useCallback(() => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    setAlerts(prev => prev.filter(alert => alert.timestamp > oneHourAgo));
  }, []);

  // Dismiss specific alert
  const dismissAlert = useCallback((alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  }, []);

  // Start security monitoring
  useEffect(() => {
    if (userId) {
      setIsMonitoring(true);
      
      // Periodic cleanup of old alerts
      const cleanupInterval = setInterval(clearOldAlerts, 300000); // Every 5 minutes

      // Update last security check
      const updateInterval = setInterval(() => {
        setMetrics(prev => ({ ...prev, lastSecurityCheck: new Date() }));
      }, 60000); // Every minute

      return () => {
        clearInterval(cleanupInterval);
        clearInterval(updateInterval);
        setIsMonitoring(false);
      };
    }
  }, [userId, clearOldAlerts]);

  return {
    metrics,
    alerts,
    isMonitoring,
    checkRateLimit,
    detectSuspiciousActivity,
    logAuthFailure,
    encryptSensitiveData,
    decryptSensitiveData,
    dismissAlert,
    clearOldAlerts
  };
};
