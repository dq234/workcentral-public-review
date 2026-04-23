import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ErrorContext {
  component?: string;
  action?: string;
  userId?: string;
  metadata?: Record<string, any>;
}

export const useErrorHandling = () => {
  const [loading, setLoading] = useState(false);

  const logError = useCallback(async (
    error: Error | string, 
    context: ErrorContext = {},
    severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ) => {
    try {
      const errorMessage = typeof error === 'string' ? error : error.message;
      const stackTrace = typeof error === 'object' ? error.stack : undefined;
      
      const { error: logError } = await supabase.rpc('log_error_event', {
        p_error_type: context.component || 'unknown',
        p_error_message: errorMessage,
        p_stack_trace: stackTrace,
        p_context: context,
        p_severity: severity
      });

      if (logError) {
        console.error('Failed to log error:', logError);
      }

      // Show user-friendly message based on severity
      if (severity === 'critical') {
        toast.error('Critical system error. Please contact support.', {
          duration: 10000
        });
      } else if (severity === 'high') {
        toast.error('An error occurred. Please try again.', {
          duration: 5000
        });
      }
    } catch (err) {
      console.error('Error logging failed:', err);
    }
  }, []);

  const handleAsync = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    context: ErrorContext = {}
  ): Promise<T | null> => {
    setLoading(true);
    try {
      const result = await asyncFn();
      return result;
    } catch (error) {
      await logError(error as Error, context, 'high');
      return null;
    } finally {
      setLoading(false);
    }
  }, [logError]);

  return {
    logError,
    handleAsync,
    loading
  };
};