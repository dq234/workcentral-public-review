
import { useState, useEffect } from 'react';
import { ChatSession, ChatMessage } from '@/types/chat';
import { secureChatService } from '@/services/secureChatService';

export function useChatSession(visitorId?: string) {
  const [session, setSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [isTyping, setIsTyping] = useState(false);

  // Generate a fallback visitor ID if none provided
  const safeVisitorId = visitorId || `visitor-${Date.now()}-${Math.random().toString(36).substring(2)}`;

  useEffect(() => {
    if (!safeVisitorId) return;

    const initSession = async () => {
      try {
        setLoading(true);
        
        // Check for active session using secure service
        const sessions = await secureChatService.getVisitorSessions(safeVisitorId);
        const existingSession = sessions.find(s => s.status === 'active');

        if (existingSession) {
          const typedSession: ChatSession = {
            ...existingSession,
            status: existingSession.status as ChatSession['status'],
            metadata: existingSession.metadata as Record<string, any> || {},
            is_typing: existingSession.is_typing || false,
            needs_human_agent: existingSession.needs_human_agent || false,
            started_at: existingSession.started_at || new Date().toISOString(),
            visitor_id: existingSession.visitor_id || safeVisitorId,
          };
          
          setSession(typedSession);

          // Load messages for existing session using secure service with visitor validation
          const existingMessages = await secureChatService.getSessionMessages(existingSession.id, safeVisitorId);

          setMessages(existingMessages);
        } else {
          // Create new session using secure service
          const newSession = await secureChatService.createChatSession(safeVisitorId);

          if (newSession) {
            setSession(newSession);
          }
        }
      } catch (error) {
        console.error('Error initializing chat session:', error);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    // Set up real-time subscription using secure service
    let channel: any = null;
    if (session) {
      channel = secureChatService.subscribeToSession(
        session.id,
        (message) => {
          setMessages(prev => [...prev, message]);
        },
        (sessionUpdate) => {
          setSession(prev => prev ? { ...prev, ...sessionUpdate } : null);
        }
      );
    }

    return () => {
      if (channel) {
        channel.unsubscribe();
      }
    };
  }, [safeVisitorId, session?.id]);

  const sendMessage = async (content: string) => {
    if (!session) return null;

    return await secureChatService.sendMessage(session.id, content, 'user');
  };

  const requestHumanAgent = async () => {
    if (!session) return false;

    return await secureChatService.requestHumanAgent(session.id);
  };

  return {
    session,
    messages,
    loading,
    isTyping,
    sendMessage,
    requestHumanAgent
  };
}
