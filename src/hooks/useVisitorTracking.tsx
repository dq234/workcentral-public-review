
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Visitor } from '@/types/visitor';

/**
 * Hook for tracking and managing visitor data
 */
export const useVisitorTracking = () => {
  const [visitor, setVisitor] = useState<Visitor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const initializeVisitorTracking = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check for existing visitor in localStorage
      const storedVisitorId = localStorage.getItem('visitorId');
      
      if (storedVisitorId) {
        // Get existing visitor
        const { data: existingVisitor, error } = await supabase
          .from('visitors')
          .select('*')
          .eq('id', storedVisitorId)
          .maybeSingle();

        if (error) {
          console.error('Error fetching visitor:', error);
          throw error;
        }

        if (!existingVisitor) {
          // If visitor not found, create new one
          await createNewVisitor();
        } else {
          // Update existing visitor
          const { data: updatedVisitor, error: updateError } = await supabase
            .from('visitors')
            .update({
              last_seen_at: new Date().toISOString(),
              visit_count: existingVisitor.visit_count + 1
            })
            .eq('id', existingVisitor.id)
            .select('*')
            .maybeSingle();

          if (updateError) {
            console.error('Error updating visitor:', updateError);
            throw updateError;
          }

          if (updatedVisitor) {
            setVisitor(updatedVisitor);
          }
        }
      } else {
        // No stored visitor, create new one
        await createNewVisitor();
      }
    } catch (err) {
      console.error('Error initializing visitor tracking:', err);
      setError(err instanceof Error ? err : new Error('Failed to initialize visitor tracking'));
    } finally {
      setLoading(false);
    }
  };

  const createNewVisitor = async () => {
    const { data: newVisitor, error } = await supabase
      .from('visitors')
      .insert({
        first_seen_at: new Date().toISOString(),
        last_seen_at: new Date().toISOString(),
        visit_count: 1,
        metadata: { 
          userAgent: navigator.userAgent,
          language: navigator.language,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          screen: `${screen.width}x${screen.height}`,
          referrer: document.referrer
        }
      })
      .select('*')
      .maybeSingle();

    if (error) {
      console.error('Error creating visitor:', error);
      throw error;
    }

    if (newVisitor) {
      localStorage.setItem('visitorId', newVisitor.id);
      setVisitor(newVisitor);
    }
  };

  useEffect(() => {
    initializeVisitorTracking();
  }, []);

  // Track page view
  const trackPageView = async (pagePath: string, pageTitle?: string) => {
    if (!visitor) return;

    try {
      await supabase.from('visitor_page_views').insert({
        visitor_id: visitor.id,
        page_path: pagePath,
        page_title: pageTitle || document.title,
        time_spent: 0 // Will be updated on page leave
      });
    } catch (error) {
      console.error('Error recording page view:', error);
    }
  };

  // Track visitor event
  const trackEvent = async (eventType: string, eventData: Record<string, any> = {}) => {
    if (!visitor) return;

    try {
      await supabase.from('visitor_events').insert({
        visitor_id: visitor.id,
        event_type: eventType,
        event_data: eventData,
        event_date: new Date().toISOString().split('T')[0]
      });
    } catch (error) {
      console.error('Error recording event:', error);
    }
  };

  // Update current page in session
  const updateCurrentPage = async (pagePath: string) => {
    if (!visitor) return;

    try {
      // This would update an active session if we have session tracking
      console.log('Updating current page:', pagePath);
    } catch (error) {
      console.error('Error updating current page:', error);
    }
  };

  return { 
    visitor, 
    isLoading: loading, 
    error,
    initializeVisitorTracking,
    trackPageView, 
    trackEvent,
    updateCurrentPage
  };
};

export default useVisitorTracking;
