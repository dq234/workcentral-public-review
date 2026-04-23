import { supabase } from '@/integrations/supabase/client';
import { v4 as uuidv4 } from 'uuid';

const SESSION_KEY = 'wc_session_id';
const CLICK_COUNT_KEY = 'wc_click_count';

export const initAnalytics = () => {
  if (typeof window === 'undefined') return;
  if (!localStorage.getItem(SESSION_KEY)) {
    localStorage.setItem(SESSION_KEY, uuidv4());
  }
  if (!sessionStorage.getItem(CLICK_COUNT_KEY)) {
    sessionStorage.setItem(CLICK_COUNT_KEY, '0');
  }
};

export const getSessionId = () => {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = uuidv4();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
};

export const incrementClickCount = () => {
  if (typeof window === 'undefined') return 0;
  const current = parseInt(sessionStorage.getItem(CLICK_COUNT_KEY) || '0', 10) + 1;
  sessionStorage.setItem(CLICK_COUNT_KEY, String(current));
  return current;
};

export const getClickCount = () => {
  if (typeof window === 'undefined') return 0;
  return parseInt(sessionStorage.getItem(CLICK_COUNT_KEY) || '0', 10);
};

export const getDeviceType = () => {
  if (typeof window === 'undefined') return 'unknown';
  const isMobile = window.matchMedia('(max-width: 768px)').matches || /Mobi|Android/i.test(navigator.userAgent);
  return isMobile ? 'mobile' : 'desktop';
};

export type AnalyticsEventData = Record<string, any>;

export const trackEvent = async (
  eventType: string,
  eventData: AnalyticsEventData = {},
  opts?: { workspaceId?: string }
) => {
  try {
    const sessionId = getSessionId();
    const deviceType = getDeviceType();
    const { data: userRes } = await supabase.auth.getUser();
    const userId = userRes?.user?.id || null;

    // Ensure visitor session exists before inserting event
    await supabase.from('visitor_sessions').upsert({
      id: sessionId,
      visitor_id: sessionId, // Use sessionId as visitor_id for simplicity
      session_start: new Date().toISOString(),
      current_page: typeof window !== 'undefined' ? window.location.pathname : undefined,
      device_info: {
        device_type: deviceType,
        user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : null,
      },
      is_active: true,
    }, {
      onConflict: 'id',
      ignoreDuplicates: true
    });

    const payload = {
      session_id: sessionId,
      event_type: eventType,
      event_data: {
        path: typeof window !== 'undefined' ? window.location.pathname : undefined,
        referrer: typeof document !== 'undefined' ? document.referrer : undefined,
        device_type: deviceType,
        user_id: userId,
        ...eventData,
      },
      workspace_id: opts?.workspaceId || null,
    } as any;

    const { error } = await supabase.from('analytics_events').insert(payload);
    if (error) {
      // Swallow errors silently to avoid UX impact
      console.warn('analytics insert failed', error.message);
    }
  } catch (e) {
    console.warn('analytics error', e);
  }
};
