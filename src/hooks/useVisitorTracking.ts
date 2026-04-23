
import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '../integrations/supabase/client';
import { 
  visitorsTable, 
  visitorSessionsTable, 
  visitorEventsTable, 
  visitorPageViewsTable 
} from '../integrations/supabase/mock-db-types';
import { Visitor, VisitorSession, UseVisitorTracking } from '../types/visitor';

export const useVisitorTracking = (): UseVisitorTracking & { generateVisitorId: () => string } => {
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Generate a unique visitor ID
  const generateVisitorId = useCallback(() => {
    return `visitor-${Date.now()}-${Math.random().toString(36).substring(2)}`;
  }, []);

  // Initialize visitor tracking
  const initializeVisitorTracking = useCallback(async () => {
    try {
      setIsLoading(true);
      let visitorToken = localStorage.getItem('visitorToken');
      
      if (!visitorToken) {
        // Create new visitor token if not exists
        visitorToken = uuidv4();
        localStorage.setItem('visitorToken', visitorToken);
      }
      
      // Check if visitor exists in database
      const { data: existingVisitor, error: visitorError } = await visitorsTable()
        .select('*')
        .eq('visitor_token', visitorToken)
        .single();
      
      if (visitorError && visitorError.code !== 'PGRST116') {
        throw visitorError;
      }
      
      let visitorId: string;
      
      if (!existingVisitor) {
        // Create new visitor
        const timestamp = new Date().toISOString();
        const { data: newVisitor, error: createError } = await visitorsTable()
          .insert({
            visitor_token: visitorToken,
            first_seen_at: timestamp,
            last_seen_at: timestamp,
            visit_count: 1,
            is_bot: false
          })
          .select('*')
          .single();
          
        if (createError) throw createError;
        setVisitor(newVisitor as Visitor);
        visitorId = newVisitor.id;
      } else {
        // Update existing visitor
        const { data: updatedVisitor, error: updateError } = await visitorsTable()
          .update({
            last_seen_at: new Date().toISOString(),
            visit_count: (existingVisitor.visit_count || 0) + 1
          })
          .eq('id', existingVisitor.id)
          .select('*')
          .single();
          
        if (updateError) throw updateError;
        setVisitor(updatedVisitor as Visitor);
        visitorId = existingVisitor.id;
      }
      
      // Create a new session
      const { data: newSession, error: sessionError } = await visitorSessionsTable()
        .insert({
          visitor_id: visitorId,
          session_start: new Date().toISOString(),
          is_active: true,
          device_info: {
            browser: navigator.userAgent,
            platform: navigator.platform
          },
          referrer: document.referrer || null,
          current_page: window.location.pathname
        })
        .select('*')
        .single();
        
      if (sessionError) throw sessionError;
      setSessionId(newSession.id);
      
      // Track initial page view
      await trackPageView(window.location.pathname, document.title);
    } catch (err) {
      console.error('Error initializing visitor tracking:', err);
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  // Track page view
  const trackPageView = useCallback(async (pagePath: string, pageTitle?: string) => {
    if (!visitor) return;
    
    try {
      await visitorPageViewsTable()
        .insert({
          visitor_id: visitor.id,
          page_path: pagePath,
          page_title: pageTitle || document.title,
          created_at: new Date().toISOString()
        });
        
      // Update visitor's current page
      if (sessionId) {
        await supabase.rpc('update_visitor_session_page', {
          p_session_id: sessionId,
          p_current_page: pagePath
        });
      }
    } catch (err) {
      console.error('Error tracking page view:', err);
    }
  }, [visitor, sessionId]);
  
  // Track custom event
  const trackEvent = useCallback(async (eventType: string, eventData?: Record<string, any>) => {
    if (!visitor) return;
    
    try {
      await visitorEventsTable()
        .insert({
          visitor_id: visitor.id,
          event_type: eventType,
          event_data: eventData || {},
          session_id: sessionId,
          created_at: new Date().toISOString()
        });
    } catch (err) {
      console.error('Error tracking event:', err);
    }
  }, [visitor, sessionId]);
  
  // Update current page without creating a new page view
  const updateCurrentPage = useCallback(async (pagePath: string) => {
    if (!sessionId) return;
    
    try {
      await supabase.rpc('update_visitor_session_page', {
        p_session_id: sessionId,
        p_current_page: pagePath
      });
    } catch (err) {
      console.error('Error updating current page:', err);
    }
  }, [sessionId]);
  
  // End session on unmount
  useEffect(() => {
    return () => {
      if (sessionId) {
        // Update visitor session status directly via SQL (non-blocking)
        supabase
          .from('visitor_sessions')
          .update({ 
            is_active: false, 
            ended_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', sessionId)
          .then(({ error }) => {
            if (error) {
              console.error('Error ending session:', error);
            }
          });
      }
    };
  }, [sessionId]);
  
  return {
    visitor,
    isLoading,
    error,
    initializeVisitorTracking,
    trackPageView,
    trackEvent,
    updateCurrentPage,
    generateVisitorId
  };
};

export default useVisitorTracking;
