import { supabase } from '@/integrations/supabase/client';
import { logger } from './logger';

// Error codes returned by kiosk-telemetry edge function
export const KIOSK_ERROR_CODES = {
  WORKSPACE_UNRESOLVED: 'WORKSPACE_UNRESOLVED',
  AMBIGUOUS_WORKSPACE: 'AMBIGUOUS_WORKSPACE',
  WORKSPACE_UNRESOLVED_NO_FALLBACK: 'WORKSPACE_UNRESOLVED_NO_FALLBACK',
  INVALID_WORKSPACE: 'INVALID_WORKSPACE',
} as const;

export type KioskErrorCode = typeof KIOSK_ERROR_CODES[keyof typeof KIOSK_ERROR_CODES];

// Telemetry response from edge function
export interface TelemetryResponse {
  ok: boolean;
  code?: KioskErrorCode;
  error?: string;
  used_fallback?: boolean;
  workspace_resolved?: boolean;
  workspace_valid?: boolean;
  workspace_id?: string;
  location_resolved?: boolean;
  location_id?: string;
}

// Check if a string is a valid UUID
const isUUID = (str: string): boolean => {
  if (!str || typeof str !== 'string') return false;
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
};

// Session ID generator
const generateSessionId = (): string => {
  return `kiosk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Store session ID in memory for the session
let currentSessionId: string | null = null;

const getSessionId = (): string => {
  if (!currentSessionId) {
    currentSessionId = generateSessionId();
  }
  return currentSessionId;
};

// Reset session (call when kiosk resets)
export const resetKioskSession = (): void => {
  currentSessionId = generateSessionId();
};

/**
 * Track kiosk event via the dedicated kiosk-telemetry edge function
 * This ensures events are always persisted even for anonymous kiosk users
 * 
 * IMPORTANT: Always sends workspace_id if UUID, else kiosk_workspace_key for server-side resolution
 * Never sends both as workspace_id - let the server resolve non-UUID values
 */
const trackKioskEvent = async (
  eventType: string,
  eventData: Record<string, any> = {},
  options: { workspaceId: string; locationSlug?: string; locationId?: string; visitorId?: string }
): Promise<TelemetryResponse> => {
  try {
    const isWorkspaceUUID = isUUID(options.workspaceId);
    
    const payload: Record<string, any> = {
      event_type: eventType,
      session_id: getSessionId(),
      event_data: {
        ...eventData,
        timestamp: new Date().toISOString()
      }
    };
    
    // Send as workspace_id ONLY if UUID, otherwise as kiosk_workspace_key for server-side resolution
    if (isWorkspaceUUID) {
      payload.workspace_id = options.workspaceId;
    } else {
      payload.kiosk_workspace_key = options.workspaceId;
    }
    
    // Location: prefer slug over ID for flexibility (unless ID is a valid UUID)
    if (options.locationId && isUUID(options.locationId)) {
      payload.location_id = options.locationId;
    } else if (options.locationSlug) {
      payload.location_slug = options.locationSlug;
    } else if (options.locationId) {
      // locationId might be a slug, send as slug
      payload.location_slug = options.locationId;
    }
    
    // Visitor ID (must be UUID)
    if (options.visitorId && isUUID(options.visitorId)) {
      payload.visitor_id = options.visitorId;
    }
    
    const { data, error } = await supabase.functions.invoke('kiosk-telemetry', {
      body: payload
    });

    if (error) {
      logger.error('Kiosk telemetry failed', { eventType, error: error.message });
      return { ok: false, error: error.message };
    }

    // Handle structured error responses from edge function
    if (data && !data.ok) {
      const response: TelemetryResponse = {
        ok: false,
        code: data.code,
        error: data.error,
        used_fallback: data.used_fallback,
        workspace_resolved: data.workspace_resolved ?? false,
      };
      
      // Log workspace resolution failures
      if (data.code === KIOSK_ERROR_CODES.WORKSPACE_UNRESOLVED || 
          data.code === KIOSK_ERROR_CODES.AMBIGUOUS_WORKSPACE) {
        logger.warn('Kiosk workspace resolution failed', { 
          eventType, 
          code: data.code,
          error: data.error,
          usedFallback: data.used_fallback 
        });
      } else {
        logger.warn('Kiosk telemetry rejected', { eventType, error: data.error });
      }
      
      return response;
    }

    return { 
      ok: true,
      workspace_valid: data?.workspace_valid,
      workspace_id: data?.workspace_id,
      location_resolved: data?.location_resolved,
      location_id: data?.location_id
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error';
    logger.error('Kiosk telemetry exception', { eventType, error: errorMessage });
    return { ok: false, error: errorMessage };
  }
};

export const kioskAnalytics = {
  // Reset session (call when kiosk flow restarts)
  resetSession: resetKioskSession,
  
  // Get current session ID
  getSessionId,

  // Track kiosk session start
  // Returns structured response including any workspace resolution errors
  sessionStart: async (workspaceId: string, locationSlug?: string): Promise<TelemetryResponse> => {
    resetKioskSession(); // Start fresh session
    const result = await trackKioskEvent('kiosk_session_start', {
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      screen_width: typeof window !== 'undefined' ? window.innerWidth : 0,
      screen_height: typeof window !== 'undefined' ? window.innerHeight : 0
    }, { workspaceId, locationSlug });
    
    // Log session start result for debugging
    if (result.ok) {
      logger.info('Kiosk session started', { 
        sessionId: getSessionId(), 
        workspaceId: result.workspace_id 
      });
    } else {
      logger.warn('Kiosk session start failed', { 
        sessionId: getSessionId(),
        code: result.code,
        error: result.error
      });
    }
    
    return result;
  },

  // Track step completion
  stepComplete: async (step: number, data: Record<string, any>, workspaceId: string, locationSlug?: string): Promise<TelemetryResponse> => {
    return trackKioskEvent('kiosk_step_complete', {
      step,
      ...data
    }, { workspaceId, locationSlug });
  },

  // Track check-in attempt
  checkInAttempt: async (data: {
    visitorType: string;
    hasEmail: boolean;
    hasPhone: boolean;
    hasCompany: boolean;
    workspaceId: string;
    locationSlug?: string;
  }): Promise<TelemetryResponse> => {
    return trackKioskEvent('kiosk_checkin_attempt', {
      visitor_type: data.visitorType,
      has_email: data.hasEmail,
      has_phone: data.hasPhone,
      has_company: data.hasCompany
    }, { workspaceId: data.workspaceId, locationSlug: data.locationSlug });
  },

  // Track check-in completion
  checkInComplete: async (data: {
    visitorType: string;
    hasPhoto: boolean;
    duration: number;
    workspaceId: string;
    visitorId?: string;
    locationSlug?: string;
  }): Promise<TelemetryResponse> => {
    const result = await trackKioskEvent('kiosk_checkin_complete', {
      visitor_type: data.visitorType,
      has_photo: data.hasPhoto,
      duration_ms: data.duration
    }, { 
      workspaceId: data.workspaceId, 
      visitorId: data.visitorId,
      locationSlug: data.locationSlug 
    });
    
    logger.info('Kiosk check-in completed', {
      visitorType: data.visitorType,
      duration: data.duration
    });
    
    return result;
  },

  // Track errors
  error: async (error: Error, context: Record<string, any>, workspaceId: string, locationSlug?: string): Promise<TelemetryResponse> => {
    const result = await trackKioskEvent('kiosk_error', {
      error_message: error.message,
      error_name: error.name,
      ...context
    }, { workspaceId, locationSlug });
    
    logger.error('Kiosk error occurred', {
      error: error.message,
      context
    });
    
    return result;
  },

  // Track abandonment
  abandoned: async (step: number, duration: number, workspaceId: string, locationSlug?: string): Promise<TelemetryResponse> => {
    return trackKioskEvent('kiosk_abandoned', {
      step,
      duration_ms: duration
    }, { workspaceId, locationSlug });
  },

  // Track QR code usage
  qrScan: async (scanType: 'express' | 'feedback' | 'checkout' | 'prereg', workspaceId: string, success: boolean = true): Promise<TelemetryResponse> => {
    return trackKioskEvent('kiosk_qr_scanned', {
      scan_type: scanType,
      success
    }, { workspaceId });
  },

  // Track photo capture
  photoCapture: async (success: boolean, fileSize?: number, workspaceId?: string): Promise<TelemetryResponse> => {
    if (!workspaceId) {
      logger.warn('photoCapture called without workspaceId');
      return { ok: false, error: 'workspaceId required' };
    }
    return trackKioskEvent('kiosk_photo_captured', {
      success,
      file_size: fileSize
    }, { workspaceId });
  },

  // Validate workspace and location configuration
  // Returns validation result that can be used to block kiosk if misconfigured
  validateConfiguration: async (workspaceId: string, locationSlug?: string): Promise<{
    valid: boolean;
    workspaceValid: boolean;
    locationResolved: boolean;
    locationId?: string;
    error?: string;
    code?: KioskErrorCode;
  }> => {
    try {
      const { data, error } = await supabase.functions.invoke('kiosk-telemetry', {
        body: {
          event_type: 'kiosk_validation',
          session_id: getSessionId(),
          workspace_id: isUUID(workspaceId) ? workspaceId : undefined,
          kiosk_workspace_key: !isUUID(workspaceId) ? workspaceId : undefined,
          location_slug: locationSlug,
          event_data: {
            validation_check: true
          }
        }
      });

      if (error) {
        return {
          valid: false,
          workspaceValid: false,
          locationResolved: false,
          error: error.message
        };
      }

      if (data && !data.ok) {
        return {
          valid: false,
          workspaceValid: data.workspace_valid ?? false,
          locationResolved: data.location_resolved ?? false,
          error: data.error,
          code: data.code
        };
      }

      return {
        valid: data?.ok ?? false,
        workspaceValid: data?.workspace_valid ?? false,
        locationResolved: data?.location_resolved ?? false,
        locationId: data?.location_id
      };
    } catch (err) {
      return {
        valid: false,
        workspaceValid: false,
        locationResolved: false,
        error: err instanceof Error ? err.message : 'Configuration validation failed'
      };
    }
  }
};

// ==================== MEMBER KIOSK ANALYTICS ====================
// Separate analytics helpers for member check-in flow

let memberSessionId: string | null = null;

const generateMemberSessionId = (): string => {
  return `member_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

const getMemberSessionId = (): string => {
  if (!memberSessionId) {
    memberSessionId = generateMemberSessionId();
  }
  return memberSessionId;
};

export const memberKioskAnalytics = {
  // Reset session
  resetSession: (): void => {
    memberSessionId = generateMemberSessionId();
  },

  // Get current session ID
  getSessionId: getMemberSessionId,

  // Track member session start
  sessionStart: async (workspaceId: string, locationSlug?: string): Promise<TelemetryResponse> => {
    memberSessionId = generateMemberSessionId();
    return trackKioskEvent('member_session_start', {
      user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      screen_width: typeof window !== 'undefined' ? window.innerWidth : 0,
      screen_height: typeof window !== 'undefined' ? window.innerHeight : 0,
    }, { workspaceId, locationSlug });
  },

  // Track step completion
  stepComplete: async (
    stepName: 'location_selected' | 'lookup_entered' | 'type_selected',
    details: Record<string, any>,
    workspaceId: string,
    locationSlug?: string
  ): Promise<TelemetryResponse> => {
    return trackKioskEvent('member_step_complete', {
      step: stepName,
      ...details,
    }, { workspaceId, locationSlug });
  },

  // Track check-in completion
  checkInComplete: async (data: {
    memberCheckinId: string;
    memberType: string;
    locationId?: string;
    workspaceId: string;
  }): Promise<TelemetryResponse> => {
    const result = await trackKioskEvent('member_checkin_complete', {
      member_checkin_id: data.memberCheckinId,
      member_type: data.memberType,
      location_id: data.locationId,
      timestamp: new Date().toISOString(),
    }, { workspaceId: data.workspaceId, locationId: data.locationId });

    logger.info('Member kiosk check-in completed', {
      memberCheckinId: data.memberCheckinId,
      memberType: data.memberType,
    });

    return result;
  },

  // Track error
  error: async (
    code: string,
    reason: string,
    workspaceId: string,
    locationSlug?: string
  ): Promise<TelemetryResponse> => {
    const result = await trackKioskEvent('member_checkin_error', {
      error_code: code,
      error_reason: reason,
    }, { workspaceId, locationSlug });

    logger.error('Member kiosk error', { code, reason });

    return result;
  },
};
