import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { RealtimeChannel } from '@supabase/supabase-js';

interface PresenceUser {
  id: string;
  name?: string;
  avatarUrl?: string;
  isTyping: boolean;
  lastSeen: string;
}

interface PresenceState {
  onlineUsers: PresenceUser[];
  typingUsers: string[];
}

export function useCollabPresence(
  workspaceId: string | undefined,
  channelId: string | null,
  currentUser?: { id: string; name?: string; avatarUrl?: string }
) {
  const [presenceState, setPresenceState] = useState<PresenceState>({
    onlineUsers: [],
    typingUsers: [],
  });
  const [isConnected, setIsConnected] = useState(false);
  
  const channelRef = useRef<RealtimeChannel | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Track presence
  useEffect(() => {
    if (!workspaceId || !channelId || !currentUser?.id) {
      setPresenceState({ onlineUsers: [], typingUsers: [] });
      return;
    }

    const presenceKey = `presence:collab:${workspaceId}:${channelId}`;
    
    const channel = supabase.channel(presenceKey, {
      config: { presence: { key: currentUser.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const users: PresenceUser[] = [];
        const typing: string[] = [];

        Object.entries(state).forEach(([userId, presences]) => {
          if (Array.isArray(presences) && presences.length > 0) {
            const presence = presences[0] as any;
            users.push({
              id: userId,
              name: presence.name,
              avatarUrl: presence.avatarUrl,
              isTyping: presence.isTyping || false,
              lastSeen: presence.lastSeen || new Date().toISOString(),
            });
            if (presence.isTyping && userId !== currentUser.id) {
              typing.push(presence.name || `User ${userId.slice(0, 6)}`);
            }
          }
        });

        setPresenceState({ onlineUsers: users, typingUsers: typing });
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        console.log('[Presence] User joined:', key, newPresences);
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        console.log('[Presence] User left:', key, leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setIsConnected(true);
          // Track initial presence
          await channel.track({
            name: currentUser.name || `User ${currentUser.id.slice(0, 6)}`,
            avatarUrl: currentUser.avatarUrl,
            isTyping: false,
            lastSeen: new Date().toISOString(),
          });
        }
      });

    channelRef.current = channel;

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      setIsConnected(false);
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [workspaceId, channelId, currentUser?.id, currentUser?.name, currentUser?.avatarUrl]);

  // Start typing indicator (debounced)
  const startTyping = useCallback(async () => {
    if (!channelRef.current || !currentUser) return;

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Update presence to show typing
    await channelRef.current.track({
      name: currentUser.name || `User ${currentUser.id.slice(0, 6)}`,
      avatarUrl: currentUser.avatarUrl,
      isTyping: true,
      lastSeen: new Date().toISOString(),
    });

    // Auto-stop typing after 3 seconds
    typingTimeoutRef.current = setTimeout(async () => {
      if (channelRef.current) {
        await channelRef.current.track({
          name: currentUser.name || `User ${currentUser.id.slice(0, 6)}`,
          avatarUrl: currentUser.avatarUrl,
          isTyping: false,
          lastSeen: new Date().toISOString(),
        });
      }
    }, 3000);
  }, [currentUser]);

  // Stop typing indicator
  const stopTyping = useCallback(async () => {
    if (!channelRef.current || !currentUser) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    await channelRef.current.track({
      name: currentUser.name || `User ${currentUser.id.slice(0, 6)}`,
      avatarUrl: currentUser.avatarUrl,
      isTyping: false,
      lastSeen: new Date().toISOString(),
    });
  }, [currentUser]);

  return {
    onlineUsers: presenceState.onlineUsers,
    typingUsers: presenceState.typingUsers,
    isConnected,
    startTyping,
    stopTyping,
    onlineCount: presenceState.onlineUsers.length,
  };
}
