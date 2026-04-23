
import { useEffect, useCallback, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export type AnalyticsEvent = {
  eventType: string;
  buttonId?: string;
  buttonText?: string;
  pagePath: string;
  timestamp: number;
  userId?: string | null;
  metadata?: Record<string, any>;
};

export const useAnalytics = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    const loadWorkspace = async () => {
      try {
        if (!user) return;
        const { data, error } = await supabase
          .from('profiles')
          .select('active_workspace')
          .eq('id', user.id)
          .maybeSingle();
        if (!error) {
          setWorkspaceId(data?.active_workspace ?? null);
        }
      } catch (e) {
        console.error('Failed to load workspace for analytics', e);
      }
    };
    loadWorkspace();
  }, [user?.id]);

  const logEvent = useCallback(
    async (event_type: string, event_data: Record<string, any> = {}) => {
      try {
        if (!workspaceId) return; // Respect RLS: only log when we know the workspace
        await supabase.from('analytics_events').insert({
          workspace_id: workspaceId,
          event_type,
          event_data: {
            path: location.pathname,
            timestamp: Date.now(),
            userId: user?.id,
            ...event_data,
          },
        });
      } catch (error) {
        console.error('Failed to log analytics event:', error);
      }
    },
    [workspaceId, location.pathname, user?.id]
  );

  // Track page views
  useEffect(() => {
    logEvent('page_view', { query: location.search });
  }, [location.pathname, location.search, logEvent]);

  // Track CTA clicks
  const trackCTAClick = useCallback(
    async (buttonId: string, buttonText: string, metadata?: Record<string, any>) => {
      await logEvent('cta_click', { buttonId, buttonText, ...metadata });
    },
    [logEvent]
  );

  // Enhanced navigation with tracking
  const navigateWithTracking = useCallback(
    (to: string, buttonId: string, buttonText: string, metadata?: Record<string, any>) => {
      trackCTAClick(buttonId, buttonText, metadata);
      navigate(to);
    },
    [navigate, trackCTAClick]
  );

  return {
    trackCTAClick,
    navigateWithTracking,
    logEvent,
    workspaceId,
  };
};
