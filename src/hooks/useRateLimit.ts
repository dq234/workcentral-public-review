
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RateLimitConfig {
  endpoint: string;
  limit: number;
  windowMinutes: number;
}

export const useRateLimit = () => {
  const [isLimited, setIsLimited] = useState(false);

  const checkRateLimit = useCallback(async (config: RateLimitConfig): Promise<boolean> => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        toast.error('Authentication required');
        return false;
      }

      const { data, error } = await supabase.rpc('check_rate_limit', {
        p_user_id: user.user.id,
        p_endpoint: config.endpoint,
        p_limit: config.limit,
        p_window_minutes: config.windowMinutes
      });

      if (error) {
        console.error('Rate limit check failed:', error);
        return true; // Allow on error to avoid blocking users
      }

      const allowed = data as boolean;
      setIsLimited(!allowed);

      if (!allowed) {
        toast.error(`Rate limit exceeded for ${config.endpoint}. Please try again later.`);
      }

      return allowed;
    } catch (error) {
      console.error('Rate limit error:', error);
      return true; // Allow on error
    }
  }, []);

  return { checkRateLimit, isLimited };
};
