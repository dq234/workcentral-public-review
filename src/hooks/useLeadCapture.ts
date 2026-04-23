/**
 * Lead Capture Hook
 * Handles capturing leads to Supabase with UTM tracking
 */

import { useCallback, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ENGAGEMENT_CONFIG } from '@/config/engagement';

export interface LeadData {
  full_name?: string;
  email?: string;
  phone?: string;
  company?: string;
  service_interest?: string;
  source: 'whatsapp' | 'salesiq' | 'form' | 'cta' | 'widget';
  metadata?: Record<string, unknown>;
}

export interface LeadEventData {
  event_type: 'whatsapp_click' | 'salesiq_chat_start' | 'salesiq_chat_end' | 'form_submit' | 'cta_click' | 'pagesense_session';
  page_url?: string;
  payload?: Record<string, unknown>;
}

// Generate or retrieve session ID
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('wc_session_id');
  if (!sessionId) {
    sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    sessionStorage.setItem('wc_session_id', sessionId);
  }
  return sessionId;
};

// Get UTM parameters from URL
const getUtmParams = () => {
  if (typeof window === 'undefined') return {};
  
  const params = new URLSearchParams(window.location.search);
  return {
    utm_source: params.get('utm_source') || undefined,
    utm_medium: params.get('utm_medium') || undefined,
    utm_campaign: params.get('utm_campaign') || undefined,
    utm_content: params.get('utm_content') || undefined,
    utm_term: params.get('utm_term') || undefined,
  };
};

// Store UTM params in session for persistence across navigation
const persistUtmParams = () => {
  const utmParams = getUtmParams();
  const hasParams = Object.values(utmParams).some(v => v);
  
  if (hasParams) {
    sessionStorage.setItem('wc_utm_params', JSON.stringify(utmParams));
  }
};

// Get persisted UTM params
const getPersistedUtmParams = () => {
  try {
    const stored = sessionStorage.getItem('wc_utm_params');
    return stored ? JSON.parse(stored) : getUtmParams();
  } catch {
    return getUtmParams();
  }
};

export const useLeadCapture = () => {
  const currentLeadIdRef = useRef<string | null>(null);
  
  // Persist UTM params on mount
  useEffect(() => {
    persistUtmParams();
  }, []);
  
  /**
   * Create or update a lead in the database
   */
  const captureLead = useCallback(async (data: LeadData): Promise<string | null> => {
    if (!ENGAGEMENT_CONFIG.leadCapture.enabled) {
      if (import.meta.env.DEV) {
        console.log('[LeadCapture] Lead capture disabled, skipping:', data);
      }
      return null;
    }
    
    try {
      const utmParams = getPersistedUtmParams();
      const sessionId = getSessionId();
      
      const leadPayload = {
        full_name: data.full_name || null,
        email: data.email || null,
        phone: data.phone || null,
        company: data.company || null,
        service_interest: data.service_interest || null,
        source: data.source,
        utm_source: utmParams.utm_source || null,
        utm_medium: utmParams.utm_medium || null,
        utm_campaign: utmParams.utm_campaign || null,
        utm_content: utmParams.utm_content || null,
        utm_term: utmParams.utm_term || null,
        landing_url: window.location.href,
        referrer: document.referrer || null,
        metadata: {
          ...data.metadata,
          session_id: sessionId,
          user_agent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        },
      };
      
      // Check if we should update existing lead (by email or current session lead)
      let existingLeadId = currentLeadIdRef.current;
      
      if (data.email && !existingLeadId) {
        // Try to find existing lead by email
        const { data: existingLead } = await supabase
          .from('public_leads')
          .select('id')
          .eq('email', data.email)
          .maybeSingle();
        
        if (existingLead) {
          existingLeadId = existingLead.id;
        }
      }
      
      if (existingLeadId) {
        // Update existing lead
        const { data: updatedLead, error } = await supabase
          .from('public_leads')
          .update(leadPayload)
          .eq('id', existingLeadId)
          .select('id')
          .single();
        
        if (error) throw error;
        
        currentLeadIdRef.current = updatedLead.id;
        
        if (import.meta.env.DEV) {
          console.log('[LeadCapture] Updated lead:', updatedLead.id);
        }
        
        return updatedLead.id;
      } else {
        // Create new lead
        const { data: newLead, error } = await supabase
          .from('public_leads')
          .insert(leadPayload)
          .select('id')
          .single();
        
        if (error) throw error;
        
        currentLeadIdRef.current = newLead.id;
        
        if (import.meta.env.DEV) {
          console.log('[LeadCapture] Created lead:', newLead.id);
        }
        
        return newLead.id;
      }
    } catch (error) {
      console.error('[LeadCapture] Error capturing lead:', error);
      return null;
    }
  }, []);
  
  /**
   * Track a lead event (click, chat start, etc.)
   */
  const trackLeadEvent = useCallback(async (eventData: LeadEventData, leadId?: string): Promise<void> => {
    if (!ENGAGEMENT_CONFIG.leadCapture.enabled) {
      if (import.meta.env.DEV) {
        console.log('[LeadCapture] Event tracking disabled, skipping:', eventData);
      }
      return;
    }
    
    try {
      const sessionId = getSessionId();
      
      const eventPayload = {
        lead_id: leadId || currentLeadIdRef.current || null,
        event_type: eventData.event_type,
        event_ts: new Date().toISOString(),
        page_url: eventData.page_url || window.location.href,
        session_id: sessionId,
        payload: {
          ...eventData.payload,
          utm: getPersistedUtmParams(),
        },
      };
      
      const { error } = await supabase
        .from('public_lead_events')
        .insert(eventPayload);
      
      if (error) throw error;
      
      if (import.meta.env.DEV) {
        console.log('[LeadCapture] Tracked event:', eventData.event_type);
      }
    } catch (error) {
      console.error('[LeadCapture] Error tracking event:', error);
    }
  }, []);
  
  /**
   * Get WhatsApp URL with UTM-enriched prefill message
   */
  const getWhatsAppUrl = useCallback((customMessage?: string): string => {
    const utmParams = getPersistedUtmParams();
    const currentUrl = window.location.href;
    
    let message = customMessage || ENGAGEMENT_CONFIG.whatsapp.prefillTemplate;
    
    // Replace placeholders
    message = message
      .replace('{utm_source}', utmParams.utm_source || 'direct')
      .replace('{utm_campaign}', utmParams.utm_campaign || 'none')
      .replace('{utm_medium}', utmParams.utm_medium || 'web')
      .replace('{current_url}', currentUrl);
    
    const encodedMessage = encodeURIComponent(message);
    return `https://wa.me/${ENGAGEMENT_CONFIG.whatsapp.phoneNumber}?text=${encodedMessage}`;
  }, []);
  
  /**
   * Handle WhatsApp click with lead tracking
   */
  const handleWhatsAppClick = useCallback(async (customMessage?: string): Promise<void> => {
    // Track event first
    await trackLeadEvent({
      event_type: 'whatsapp_click',
      payload: {
        message_template: customMessage ? 'custom' : 'default',
      },
    });
    
    // Create minimal lead record if we don't have one
    if (!currentLeadIdRef.current) {
      await captureLead({
        source: 'whatsapp',
        metadata: { initial_action: 'whatsapp_click' },
      });
    }
    
    // Open WhatsApp
    const url = getWhatsAppUrl(customMessage);
    window.open(url, '_blank', 'noopener,noreferrer');
  }, [trackLeadEvent, captureLead, getWhatsAppUrl]);
  
  return {
    captureLead,
    trackLeadEvent,
    getWhatsAppUrl,
    handleWhatsAppClick,
    currentLeadId: currentLeadIdRef.current,
    sessionId: typeof window !== 'undefined' ? getSessionId() : null,
  };
};

export default useLeadCapture;
