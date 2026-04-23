
import { v4 as uuidv4 } from 'uuid';
import { supabase } from '@/integrations/supabase/client';
import { enhancedAuditLogger } from './enhancedAuditLogger';
import type { EnhancedSession } from '@/types/session';

interface CreateSessionData {
  userId: string;
  ipAddress?: string;
  userAgent?: string;
}

class EnhancedSessionManager {
  private static instance: EnhancedSessionManager;

  private constructor() {}

  public static getInstance(): EnhancedSessionManager {
    if (!EnhancedSessionManager.instance) {
      EnhancedSessionManager.instance = new EnhancedSessionManager();
    }
    return EnhancedSessionManager.instance;
  }

  public async createSession(userId: string): Promise<string> {
    try {
      const sessionToken = uuidv4();
      const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

      const { data, error } = await supabase
        .from('user_sessions')
        .insert({
          user_id: userId,
          session_token: sessionToken,
          ip_address: 'unknown', // Would be populated from request context
          user_agent: navigator.userAgent,
          expires_at: expiresAt.toISOString(),
          is_active: true,
          last_activity: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      await enhancedAuditLogger.logSecurityEvent({
        event_type: 'session_created',
        event_data: { 
          session_id: data.id,
          user_id: userId,
          expires_at: expiresAt.toISOString()
        },
        severity: 'low'
      });

      return sessionToken;
    } catch (error) {
      console.error('Failed to create enhanced session:', error);
      throw error;
    }
  }

  public async validateSession(sessionToken: string): Promise<EnhancedSession | null> {
    try {
      const { data, error } = await supabase.functions.invoke('session-validate', {
        body: { session_token: sessionToken }
      });

      if (error || !data?.valid) return null;

      // Build a minimal EnhancedSession from the response
      const session = {
        id: data.session.id,
        user_id: data.session.user_id,
        expires_at: data.session.expires_at,
        is_active: true,
        last_activity: new Date().toISOString(),
      } as unknown as EnhancedSession;

      return session;
    } catch (error) {
      console.error('Failed to validate session:', error);
      return null;
    }
  }

  public async expireSession(sessionId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .eq('id', sessionId);

      if (error) throw error;

      await enhancedAuditLogger.logSecurityEvent({
        event_type: 'session_expired',
        event_data: { session_id: sessionId },
        severity: 'low'
      });
    } catch (error) {
      console.error('Failed to expire session:', error);
      throw error;
    }
  }

  public async getActiveSessions(userId: string): Promise<EnhancedSession[]> {
    try {
      const { data, error } = await supabase
        .from('user_sessions')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as EnhancedSession[];
    } catch (error) {
      console.error('Failed to get active sessions:', error);
      return [];
    }
  }

  public async revokeAllSessions(userId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .eq('is_active', true);

      if (error) throw error;

      await enhancedAuditLogger.logSecurityEvent({
        event_type: 'all_sessions_revoked',
        event_data: { user_id: userId },
        severity: 'medium'
      });
    } catch (error) {
      console.error('Failed to revoke all sessions:', error);
      throw error;
    }
  }

  public async cleanupExpiredSessions(): Promise<void> {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({
          is_active: false,
          ended_at: new Date().toISOString()
        })
        .lt('expires_at', new Date().toISOString())
        .eq('is_active', true);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to cleanup expired sessions:', error);
    }
  }
}

export const enhancedSessionManager = EnhancedSessionManager.getInstance();
