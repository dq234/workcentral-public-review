/**
 * SalesIQ Lazy Loader Hook
 * Only loads SalesIQ when explicitly triggered
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { ENGAGEMENT_CONFIG } from '@/config/engagement';
import { useLeadCapture } from './useLeadCapture';

interface SalesIQState {
  isLoading: boolean;
  isLoaded: boolean;
  isOpen: boolean;
  error: string | null;
}

// Type definitions moved to src/types/global.d.ts to avoid conflicts

export const useSalesIQ = () => {
  const [state, setState] = useState<SalesIQState>({
    isLoading: false,
    isLoaded: false,
    isOpen: false,
    error: null,
  });
  
  const scriptLoadedRef = useRef(false);
  const { trackLeadEvent, captureLead, currentLeadId } = useLeadCapture();
  
  // Check if SalesIQ is already loaded
  useEffect(() => {
    if (window.$zoho?.salesiq) {
      scriptLoadedRef.current = true;
      setState(prev => ({ ...prev, isLoaded: true }));
    }
  }, []);
  
  /**
   * Lazily load SalesIQ script
   */
  const loadSalesIQ = useCallback((): Promise<void> => {
    return new Promise((resolve, reject) => {
      if (!ENGAGEMENT_CONFIG.salesiq.enabled) {
        reject(new Error('SalesIQ is disabled'));
        return;
      }
      
      if (scriptLoadedRef.current || window.$zoho?.salesiq) {
        resolve();
        return;
      }
      
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      try {
        // Initialize $zoho object
        window.$zoho = window.$zoho || {};
        window.$zoho.salesiq = window.$zoho.salesiq || {
          widgetcode: ENGAGEMENT_CONFIG.salesiq.widgetCode,
          values: {},
          ready: function() {
            if (import.meta.env.DEV) {
              console.log('[SalesIQ] Widget ready');
            }
          }
        } as any;
        
        // Create and load script
        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.id = 'zsiqscript';
        script.defer = true;
        script.src = `https://salesiq.zohopublic.com/widget?wc=${ENGAGEMENT_CONFIG.salesiq.widgetCode}`;
        
        script.onload = () => {
          scriptLoadedRef.current = true;
          setState(prev => ({ ...prev, isLoading: false, isLoaded: true }));
          
          // Wait for widget to initialize
          const checkReady = setInterval(() => {
            if (window.$zoho?.salesiq?.floatwindow) {
              clearInterval(checkReady);
              
              // Set visitor info
              if (window.$zoho.salesiq.visitor) {
                window.$zoho.salesiq.visitor.info('Platform', 'WorkCentral Web App');
                window.$zoho.salesiq.visitor.info('Page', window.location.pathname);
              }
              
              resolve();
            }
          }, 100);
          
          // Timeout after 10 seconds
          setTimeout(() => {
            clearInterval(checkReady);
            if (!window.$zoho?.salesiq?.floatwindow) {
              reject(new Error('SalesIQ widget initialization timeout'));
            }
          }, 10000);
        };
        
        script.onerror = () => {
          setState(prev => ({ 
            ...prev, 
            isLoading: false, 
            error: 'Failed to load SalesIQ script' 
          }));
          reject(new Error('Failed to load SalesIQ script'));
        };
        
        document.head.appendChild(script);
      } catch (error) {
        setState(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: 'Error initializing SalesIQ' 
        }));
        reject(error);
      }
    });
  }, []);
  
  /**
   * Silently preload SalesIQ for visitor tracking (no chat window)
   */
  const preloadSalesIQ = useCallback(async () => {
    if (scriptLoadedRef.current || !ENGAGEMENT_CONFIG.salesiq.enabled) return;
    
    try {
      await loadSalesIQ();
      
      // Set visitor context without opening chat
      if (window.$zoho?.salesiq?.visitor) {
        window.$zoho.salesiq.visitor.info('Platform', 'WorkCentral Web App');
        window.$zoho.salesiq.visitor.info('Page', window.location.pathname);
        window.$zoho.salesiq.visitor.info('Referrer', document.referrer || 'direct');
        
        // Capture UTM params if present
        const params = new URLSearchParams(window.location.search);
        const utmSource = params.get('utm_source');
        const utmCampaign = params.get('utm_campaign');
        const utmMedium = params.get('utm_medium');
        if (utmSource) window.$zoho.salesiq.visitor.info('UTM Source', utmSource);
        if (utmCampaign) window.$zoho.salesiq.visitor.info('UTM Campaign', utmCampaign);
        if (utmMedium) window.$zoho.salesiq.visitor.info('UTM Medium', utmMedium);
      }
      
      // Ensure chat window stays hidden after preload
      if (window.$zoho?.salesiq?.floatwindow) {
        window.$zoho.salesiq.floatwindow.visible('hide');
      }
      
      if (import.meta.env.DEV) {
        console.log('[SalesIQ] Preloaded silently for visitor tracking');
      }
    } catch (error) {
      if (import.meta.env.DEV) {
        console.warn('[SalesIQ] Preload failed (non-blocking):', error);
      }
    }
  }, [loadSalesIQ]);
  
  /**
   * Open SalesIQ chat (loads lazily if needed)
   */
  const openChat = useCallback(async () => {
    try {
      // Fire-and-forget lead tracking — never block chat from opening
      try {
        trackLeadEvent({
          event_type: 'salesiq_chat_start',
          payload: { already_loaded: scriptLoadedRef.current },
        }).catch(() => {});
        
        if (!currentLeadId) {
          captureLead({
            source: 'salesiq',
            metadata: { initial_action: 'chat_open' },
          }).catch(() => {});
        }
      } catch {
        // Lead capture is optional — continue regardless
      }
      
      // Load SalesIQ if not loaded
      if (!scriptLoadedRef.current) {
        await loadSalesIQ();
      }
      
      // Show the chat widget
      if (window.$zoho?.salesiq?.floatwindow) {
        window.$zoho.salesiq.floatwindow.visible('show');
        setState(prev => ({ ...prev, isOpen: true }));
        
        if (import.meta.env.DEV) {
          console.log('[SalesIQ] Chat opened');
        }
      }
    } catch (error) {
      console.error('[SalesIQ] Error opening chat:', error);
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }));
      
      // Fallback: open WhatsApp if SalesIQ fails
      const whatsappUrl = `https://wa.me/2347043303377?text=${encodeURIComponent('Hi WorkCentral! I tried live chat but it didn\'t load. Can you help me?')}`;
      window.open(whatsappUrl, '_blank');
    }
  }, [loadSalesIQ, trackLeadEvent, captureLead, currentLeadId]);
  
  /**
   * Hide SalesIQ chat
   */
  const hideChat = useCallback(() => {
    if (window.$zoho?.salesiq?.floatwindow) {
      window.$zoho.salesiq.floatwindow.visible('hide');
      setState(prev => ({ ...prev, isOpen: false }));
    }
  }, []);
  
  /**
   * Set visitor info in SalesIQ
   */
  const setVisitorInfo = useCallback((info: { email?: string; name?: string; phone?: string }) => {
    if (window.$zoho?.salesiq?.visitor) {
      if (info.email) window.$zoho.salesiq.visitor.email(info.email);
      if (info.name) window.$zoho.salesiq.visitor.name(info.name);
      if (info.phone) window.$zoho.salesiq.visitor.contactnumber(info.phone);
    }
  }, []);
  
  return {
    ...state,
    loadSalesIQ,
    preloadSalesIQ,
    openChat,
    hideChat,
    setVisitorInfo,
    isEnabled: ENGAGEMENT_CONFIG.salesiq.enabled,
  };
};

export default useSalesIQ;
