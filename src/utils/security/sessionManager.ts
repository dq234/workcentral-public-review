import { v4 as uuidv4 } from 'uuid';
import { auditLogger } from './auditLogger';

interface SessionInfo {
  sessionId: string;
  userId: string;
  createdAt: string;
  lastAccessed: string;
  expiresAt: string;
  status: 'active' | 'expired' | 'revoked';
  deviceInfo: {
    userAgent: string;
  };
}

class SessionManager {
  private static instance: SessionManager;
  private activeSessions: Map<string, SessionInfo> = new Map();
  private readonly defaultSessionTimeout = 30 * 60 * 1000; // 30 minutes

  private constructor() {
    this.startSessionCleanup();
  }

  public static getInstance(): SessionManager {
    if (!SessionManager.instance) {
      SessionManager.instance = new SessionManager();
    }
    return SessionManager.instance;
  }

  public createSession(sessionData: { userId: string; deviceInfo: { userAgent: string } }): string {
    const sessionId = uuidv4();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.defaultSessionTimeout);

    const sessionInfo: SessionInfo = {
      sessionId,
      userId: sessionData.userId,
      createdAt: now.toISOString(),
      lastAccessed: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
      status: 'active',
      deviceInfo: sessionData.deviceInfo,
    };

    this.activeSessions.set(sessionId, sessionInfo);
    this.logSessionEvent(sessionId, 'session_created', 'low');
    return sessionId;
  }

  public validateSession(sessionId: string): SessionInfo | undefined {
    const session = this.activeSessions.get(sessionId);
    if (!session || session.status !== 'active') {
      return undefined;
    }

    const now = new Date();
    const expiresAt = new Date(session.expiresAt);

    if (now > expiresAt) {
      this.expireSession(sessionId, 'timeout');
      return undefined;
    }

    session.lastAccessed = now.toISOString();
    this.activeSessions.set(sessionId, session);
    return session;
  }

  public async expireSession(sessionId: string | undefined, reason: 'logout' | 'timeout' | 'manual_logout' | 'security'): Promise<void> {
    if (sessionId) {
      const session = this.activeSessions.get(sessionId);
      if (session) {
        session.status = 'expired';
        this.activeSessions.set(sessionId, session);
        this.logSessionEvent(sessionId, 'session_expired', 'medium', { reason });
        this.activeSessions.delete(sessionId);
      }
    } else {
      // Expire all sessions - e.g., on user deletion
      this.activeSessions.forEach((session, id) => {
        session.status = 'expired';
        this.activeSessions.delete(id);
        this.logSessionEvent(id, 'session_expired', 'medium', { reason: 'account_deleted' });
      });
    }
  }

  private startSessionCleanup(): void {
    setInterval(() => {
      this.activeSessions.forEach((session, sessionId) => {
        if (session.status === 'active') {
          const now = new Date();
          const expiresAt = new Date(session.expiresAt);
          if (now > expiresAt) {
            this.expireSession(sessionId, 'timeout');
            window.dispatchEvent(new CustomEvent('sessionTimeout'));
          }
        }
      });
    }, 60000); // Check every minute
  }

  private async logSessionEvent(sessionId: string, eventType: string, severity: 'low' | 'medium' | 'high', details?: Record<string, any>): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (!session) {
      console.warn(`Session not found for logging: ${sessionId}`);
      return;
    }

    await auditLogger.log({
      action: eventType,
      resource_type: 'session',
      resource_id: sessionId,
      user_id: session.userId,
      details: { ...details, device: session.deviceInfo.userAgent },
      severity,
    });
  }

  public getActiveSessions(): SessionInfo[] {
    return Array.from(this.activeSessions.values());
  }

  public getSessionCount(): number {
    return this.activeSessions.size;
  }

  public async getSessionsByUser(userId: string): Promise<SessionInfo[]> {
    return Array.from(this.activeSessions.values()).filter(
      session => session.userId === userId && session.status === 'active'
    );
  }

  public async revokeSession(sessionId: string, reason: string): Promise<void> {
    const session = this.activeSessions.get(sessionId);
    if (session) {
      session.status = 'revoked';
      this.activeSessions.set(sessionId, session);
      this.logSessionEvent(sessionId, 'session_revoked', 'high', { reason });
      this.activeSessions.delete(sessionId);
    }
  }
}

export const sessionManager = SessionManager.getInstance();
