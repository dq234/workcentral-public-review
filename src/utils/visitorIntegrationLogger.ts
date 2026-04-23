import { supabase } from '@/integrations/supabase/client';

export interface IntegrationLogEntry {
  visitor_id: string;
  integration_type: string;
  action: string;
  payload?: Record<string, any>;
  result?: Record<string, any>;
  success: boolean;
}

/**
 * Log visitor integration events (notifications, badges, etc.)
 */
export async function logVisitorIntegration(entry: IntegrationLogEntry) {
  try {
    const { error } = await supabase
      .from('visitor_integration_logs')
      .insert({
        visitor_id: entry.visitor_id,
        integration_type: entry.integration_type,
        action: entry.action,
        payload: entry.payload || {},
        result: entry.result || {},
        success: entry.success
      });

    if (error) {
      console.error('Failed to log integration event:', error);
    }
  } catch (err) {
    console.error('Error logging integration event:', err);
  }
}

/**
 * Log notification attempts
 */
export async function logNotificationAttempt(
  visitorId: string,
  type: 'email' | 'sms' | 'whatsapp',
  success: boolean,
  details?: Record<string, any>
) {
  return logVisitorIntegration({
    visitor_id: visitorId,
    integration_type: 'notification',
    action: `send_${type}`,
    payload: details,
    result: { success },
    success
  });
}

/**
 * Log badge issuance
 */
export async function logBadgeIssuance(
  visitorId: string,
  badgeNumber: string,
  success: boolean
) {
  return logVisitorIntegration({
    visitor_id: visitorId,
    integration_type: 'badge',
    action: 'issue',
    payload: { badge_number: badgeNumber },
    result: { success },
    success
  });
}