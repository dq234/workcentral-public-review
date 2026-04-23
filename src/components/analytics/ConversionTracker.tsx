import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAnalytics } from './AnalyticsProvider';
import { EventType } from '@/utils/analytics/analyticsTracker';

export const ConversionTracker: React.FC = () => {
  const location = useLocation();
  const { trackEvent } = useAnalytics();

  useEffect(() => {
    // Track conversion events based on page visits
    const trackConversions = () => {
      const path = location.pathname;
      
      // 90-day focus: Priority service page views
      if (path.includes('/private-offices') || path.includes('/office-suites')) {
        trackEvent('view_private_offices', {
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      if (path.includes('/meeting') || path.includes('/training-rooms') || path.includes('/book')) {
        trackEvent('view_meeting_training_rooms', {
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      if (path.includes('/virtual-office')) {
        trackEvent('view_virtual_office', {
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      if (path.includes('/recruitment') || path.includes('/talent')) {
        trackEvent('view_recruitment', {
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      if (path.includes('/bizavest') || path.includes('/business-management-software')) {
        trackEvent('view_bizavest_upsell', {
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      // Legacy service tracking
      if (path.includes('/virtual-office') || path.includes('/business-setup') || 
          path.includes('/meeting-rooms') || path.includes('/coworking')) {
        trackEvent(EventType.SERVICE_VIEW, {
          service: path.split('/').pop(),
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      // Conversion funnel tracking
      if (path.includes('/booking') || path.includes('/book')) {
        trackEvent('start_booking', {
          page: path,
          timestamp: new Date().toISOString(),
        });
        trackEvent(EventType.BOOKING_STARTED, {
          page: path,
          timestamp: new Date().toISOString(),
        });
      }

      // Location-based tracking
      if (path.includes('/lagos') || path.includes('/abuja') || path.includes('/port-harcourt')) {
        const locationMatch = path.match(/(lagos|abuja|port-harcourt)/)?.[1];
        trackEvent('location_interest', {
          location: locationMatch,
          page: path,
          timestamp: new Date().toISOString(),
        });
      }
    };

    trackConversions();
  }, [location.pathname, trackEvent]);

  // Listen for custom analytics events (booking_paid, submit_virtual_office)
  useEffect(() => {
    const handleBookingPaid = (event: CustomEvent) => {
      trackEvent('booking_paid', {
        ...event.detail,
        page: location.pathname,
      });
    };

    const handleVirtualOfficeSubmit = (event: CustomEvent) => {
      trackEvent('submit_virtual_office', {
        ...event.detail,
        page: location.pathname,
      });
    };

    window.addEventListener('analytics:booking_paid', handleBookingPaid as EventListener);
    window.addEventListener('analytics:submit_virtual_office', handleVirtualOfficeSubmit as EventListener);
    
    return () => {
      window.removeEventListener('analytics:booking_paid', handleBookingPaid as EventListener);
      window.removeEventListener('analytics:submit_virtual_office', handleVirtualOfficeSubmit as EventListener);
    };
  }, [location.pathname, trackEvent]);

  useEffect(() => {
    // Track CTA interactions - Enhanced for 90-day focus
    const trackCTAClicks = () => {
      const handleCTAClick = (event: Event) => {
        const target = event.target as HTMLElement;
        const button = target.closest('button, a[href], [role="button"]');
        
        if (button) {
          const buttonText = button.textContent?.trim() || '';
          const buttonId = button.id || button.className;
          
          // Priority CTAs for 90-day focus
          const priorityCTAs = [
            'book a tour', 'request tour', 'book workspace', 'explore spaces',
            'book room', 'book meeting', 'start trial', 'request demo',
            'get consultation', 'request quote'
          ];
          
          const isPriorityCTA = priorityCTAs.some(cta => 
            buttonText.toLowerCase().includes(cta)
          );

          if (isPriorityCTA) {
            trackEvent('priority_cta_click', {
              buttonText,
              buttonId,
              page: location.pathname,
              timestamp: new Date().toISOString(),
            });
          }
          
          const isCtaButton = buttonText.toLowerCase().includes('get started') ||
                             buttonText.toLowerCase().includes('book now') ||
                             buttonText.toLowerCase().includes('contact') ||
                             buttonText.toLowerCase().includes('learn more') ||
                             isPriorityCTA;

          if (isCtaButton) {
            trackEvent('cta_click', {
              buttonText,
              buttonId,
              page: location.pathname,
              timestamp: new Date().toISOString(),
            });
          }
        }
      };

      document.addEventListener('click', handleCTAClick);
      return () => document.removeEventListener('click', handleCTAClick);
    };

    const cleanup = trackCTAClicks();
    return cleanup;
  }, [location.pathname, trackEvent]);

  useEffect(() => {
    // Track scroll depth for engagement
    let maxScrollDepth = 0;
    let scrollTimer: number;

    const trackScrollDepth = () => {
      const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const scrollDepth = Math.round((scrollTop / documentHeight) * 100);

      if (scrollDepth > maxScrollDepth) {
        maxScrollDepth = scrollDepth;
      }

      clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        // Track significant scroll milestones
        if (maxScrollDepth >= 25 && maxScrollDepth % 25 === 0) {
          trackEvent('scroll_depth', {
            depth: maxScrollDepth,
            page: location.pathname,
            timestamp: new Date().toISOString(),
          });
        }
      }, 500);
    };

    window.addEventListener('scroll', trackScrollDepth, { passive: true });
    return () => {
      window.removeEventListener('scroll', trackScrollDepth);
      clearTimeout(scrollTimer);
    };
  }, [location.pathname, trackEvent]);

  return null;
};
