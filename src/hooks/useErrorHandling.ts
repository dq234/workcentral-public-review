import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ErrorReport {
  error_id: string;
  error_type: 'network' | 'database' | 'validation' | 'authentication' | 'authorization' | 'system';
  error_message: string;
  stack_trace?: string;
  user_id?: string;
  workspace_id?: string;
  context: Record<string, any>;
  severity: 'low' | 'medium' | 'high' | 'critical';
  resolved: boolean;
}

interface FallbackResponse {
  fallback_type: 'cached_data' | 'default_values' | 'offline_mode' | 'graceful_degradation';
  data: any;
  message: string;
  recovery_actions: string[];
}

interface ErrorAnalytics {
  total_errors: number;
  by_type: Record<string, number>;
  by_severity: Record<string, number>;
  resolution_rate: number;
  most_common_errors: Array<{ message: string; count: number }>;
  error_trends: Array<{ hour: string; count: number; critical: number }>;
}

export const useErrorHandling = () => {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ErrorReport[]>([]);

  const reportError = useCallback(async (
    error: Error | string,
    context: Record<string, any> = {},
    errorType: ErrorReport['error_type'] = 'system'
  ) => {
    try {
      const errorData = {
        type: errorType,
        message: typeof error === 'string' ? error : error.message,
        stack: typeof error === 'object' ? error.stack : undefined
      };

      const { data, error: reportError } = await supabase.functions.invoke('error-handler', {
        body: {
          action: 'report_error',
          error_data: errorData,
          context: {
            ...context,
            url: window.location.href,
            user_agent: navigator.userAgent,
            timestamp: new Date().toISOString()
          }
        }
      });

      if (reportError) throw reportError;

      // Show toast for critical errors
      if (data.severity === 'critical') {
        toast.error('Critical system error reported', {
          description: 'Our team has been notified and is investigating.'
        });
      }

      return data.error_id;
    } catch (err) {
      console.error('Failed to report error:', err);
    }
  }, []);

  const getFallback = useCallback(async (
    errorType: ErrorReport['error_type'],
    resourceType: string
  ): Promise<FallbackResponse | null> => {
    try {
      const { data, error } = await supabase.functions.invoke('error-handler', {
        body: {
          action: 'get_fallback',
          error_data: { error_type: errorType, resource_type: resourceType }
        }
      });

      if (error) throw error;

      return data.fallback;
    } catch (err) {
      console.error('Failed to get fallback:', err);
      return null;
    }
  }, []);

  const resolveError = useCallback(async (errorId: string, resolutionStrategy: string) => {
    try {
      const { error } = await supabase.functions.invoke('error-handler', {
        body: {
          action: 'resolve_error',
          error_data: { error_id: errorId, resolution_strategy: resolutionStrategy }
        }
      });

      if (error) throw error;

      toast.success('Error resolved successfully');
      
      // Update local state
      setErrors(prev => prev.map(e => 
        e.error_id === errorId ? { ...e, resolved: true } : e
      ));
    } catch (err) {
      console.error('Failed to resolve error:', err);
      toast.error('Failed to resolve error');
    }
  }, []);

  const getErrorAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('error-handler', {
        body: {
          action: 'error_analytics'
        }
      });

      if (error) throw error;

      return data.analytics as ErrorAnalytics;
    } catch (err) {
      console.error('Failed to get error analytics:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const checkSystemHealth = useCallback(async () => {
    try {
      const { data, error } = await supabase.functions.invoke('error-handler', {
        body: {
          action: 'health_check'
        }
      });

      if (error) throw error;

      return data.health_status;
    } catch (err) {
      console.error('Health check failed:', err);
      return null;
    }
  }, []);

  // Global error handler
  useEffect(() => {
    const handleGlobalError = (event: ErrorEvent) => {
      reportError(event.error || event.message, {
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno
      });
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      reportError(event.reason, {
        type: 'unhandled_promise_rejection'
      });
    };

    window.addEventListener('error', handleGlobalError);
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    return () => {
      window.removeEventListener('error', handleGlobalError);
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    };
  }, [reportError]);

  return {
    reportError,
    getFallback,
    resolveError,
    getErrorAnalytics,
    checkSystemHealth,
    errors,
    loading
  };
};