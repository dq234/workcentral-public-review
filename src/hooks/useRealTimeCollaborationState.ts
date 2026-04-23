import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useWorkspace } from './useWorkspace';
import { useRealTimeEventBus } from './useRealTimeEventBus';

interface CollaboratorPresence {
  user_id: string;
  username: string;
  avatar?: string;
  last_seen: string;
  current_page?: string;
  cursor_position?: { x: number; y: number };
  is_typing?: boolean;
  typing_location?: string;
}

interface CollaborationState {
  document_id?: string;
  resource_type: 'dashboard' | 'document' | 'form' | 'chat' | 'general';
  resource_id: string;
  collaborators: CollaboratorPresence[];
  active_users: number;
  last_updated: string;
}

interface LiveEdit {
  id: string;
  user_id: string;
  resource_type: string;
  resource_id: string;
  field_path: string;
  operation: 'insert' | 'update' | 'delete';
  data: any;
  timestamp: string;
  applied: boolean;
}

export const useRealTimeCollaborationState = (
  resourceType: 'dashboard' | 'document' | 'form' | 'chat' | 'general',
  resourceId: string
) => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { registerHandler, unregisterHandler, emitEvent } = useRealTimeEventBus();
  
  const [collaborationState, setCollaborationState] = useState<CollaborationState>({
    resource_type: resourceType,
    resource_id: resourceId,
    collaborators: [],
    active_users: 0,
    last_updated: new Date().toISOString()
  });
  
  const [liveEdits, setLiveEdits] = useState<LiveEdit[]>([]);
  const [isConnected, setIsConnected] = useState(false);

  // Join collaboration session
  const joinSession = useCallback(async () => {
    if (!user || !activeWorkspace?.id) return;

    try {
      // Register presence
      const presence = {
        user_id: user.id,
        username: user.email?.split('@')[0] || 'Anonymous',
        current_page: window.location.pathname,
        last_seen: new Date().toISOString()
      };

      // Emit join event
      await emitEvent('collaboration_join', {
        resource_type: resourceType,
        resource_id: resourceId,
        presence
      });

      setIsConnected(true);
      console.log('[Collaboration] Joined session:', resourceType, resourceId);
    } catch (error) {
      console.error('[Collaboration] Failed to join session:', error);
    }
  }, [user, activeWorkspace?.id, resourceType, resourceId, emitEvent]);

  // Leave collaboration session
  const leaveSession = useCallback(async () => {
    if (!user || !activeWorkspace?.id) return;

    try {
      await emitEvent('collaboration_leave', {
        resource_type: resourceType,
        resource_id: resourceId,
        user_id: user.id
      });

      setIsConnected(false);
      console.log('[Collaboration] Left session:', resourceType, resourceId);
    } catch (error) {
      console.error('[Collaboration] Failed to leave session:', error);
    }
  }, [user, activeWorkspace?.id, resourceType, resourceId, emitEvent]);

  // Update presence (cursor, typing, etc.)
  const updatePresence = useCallback(async (updates: Partial<CollaboratorPresence>) => {
    if (!user || !isConnected) return;

    try {
      await emitEvent('collaboration_presence_update', {
        resource_type: resourceType,
        resource_id: resourceId,
        user_id: user.id,
        updates: {
          ...updates,
          last_seen: new Date().toISOString()
        }
      });
    } catch (error) {
      console.error('[Collaboration] Failed to update presence:', error);
    }
  }, [user, isConnected, resourceType, resourceId, emitEvent]);

  // Send live edit
  const sendLiveEdit = useCallback(async (
    fieldPath: string,
    operation: 'insert' | 'update' | 'delete',
    data: any
  ) => {
    if (!user || !isConnected) return;

    const edit: Omit<LiveEdit, 'id' | 'applied'> = {
      user_id: user.id,
      resource_type: resourceType,
      resource_id: resourceId,
      field_path: fieldPath,
      operation,
      data,
      timestamp: new Date().toISOString()
    };

    try {
      await emitEvent('collaboration_live_edit', edit);
      console.log('[Collaboration] Sent live edit:', edit);
    } catch (error) {
      console.error('[Collaboration] Failed to send live edit:', error);
    }
  }, [user, isConnected, resourceType, resourceId, emitEvent]);

  // Apply live edit
  const applyLiveEdit = useCallback((edit: LiveEdit, applyFunction: (edit: LiveEdit) => void) => {
    try {
      applyFunction(edit);
      
      // Mark as applied
      setLiveEdits(prev => 
        prev.map(e => e.id === edit.id ? { ...e, applied: true } : e)
      );
      
      console.log('[Collaboration] Applied live edit:', edit.id);
    } catch (error) {
      console.error('[Collaboration] Failed to apply live edit:', error);
    }
  }, []);

  // Handle collaboration events
  useEffect(() => {
    const handlers = [
      // Handle collaboration joins
      registerHandler('collaboration_join', (event) => {
        if (event.data.resource_type === resourceType && event.data.resource_id === resourceId) {
          const { presence } = event.data;
          setCollaborationState(prev => ({
            ...prev,
            collaborators: [
              ...prev.collaborators.filter(c => c.user_id !== presence.user_id),
              presence
            ],
            active_users: prev.collaborators.filter(c => c.user_id !== presence.user_id).length + 1,
            last_updated: event.timestamp
          }));
        }
      }),

      // Handle collaboration leaves
      registerHandler('collaboration_leave', (event) => {
        if (event.data.resource_type === resourceType && event.data.resource_id === resourceId) {
          const { user_id } = event.data;
          setCollaborationState(prev => ({
            ...prev,
            collaborators: prev.collaborators.filter(c => c.user_id !== user_id),
            active_users: Math.max(0, prev.active_users - 1),
            last_updated: event.timestamp
          }));
        }
      }),

      // Handle presence updates
      registerHandler('collaboration_presence_update', (event) => {
        if (event.data.resource_type === resourceType && event.data.resource_id === resourceId) {
          const { user_id, updates } = event.data;
          setCollaborationState(prev => ({
            ...prev,
            collaborators: prev.collaborators.map(c => 
              c.user_id === user_id ? { ...c, ...updates } : c
            ),
            last_updated: event.timestamp
          }));
        }
      }),

      // Handle live edits
      registerHandler('collaboration_live_edit', (event) => {
        if (event.data.resource_type === resourceType && event.data.resource_id === resourceId) {
          const edit: LiveEdit = {
            id: event.id,
            ...event.data,
            applied: false
          };
          
          // Don't add our own edits to the queue
          if (edit.user_id !== user?.id) {
            setLiveEdits(prev => [edit, ...prev.slice(0, 49)]); // Keep last 50 edits
          }
        }
      })
    ];

    return () => {
      handlers.forEach(handlerId => unregisterHandler(handlerId));
    };
  }, [resourceType, resourceId, user?.id, registerHandler, unregisterHandler]);

  // Auto-join session on mount
  useEffect(() => {
    if (user && activeWorkspace?.id) {
      joinSession();
    }

    return () => {
      leaveSession();
    };
  }, [user, activeWorkspace?.id, joinSession, leaveSession]);

  // Periodic presence heartbeat
  useEffect(() => {
    if (!isConnected) return;

    const interval = setInterval(() => {
      updatePresence({
        last_seen: new Date().toISOString(),
        current_page: window.location.pathname
      });
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, [isConnected, updatePresence]);

  // Get collaborators for specific location
  const getCollaboratorsAt = useCallback((location: string) => {
    return collaborationState.collaborators.filter(c => 
      c.current_page === location || c.typing_location === location
    );
  }, [collaborationState.collaborators]);

  // Get pending edits
  const getPendingEdits = useCallback(() => {
    return liveEdits.filter(edit => !edit.applied);
  }, [liveEdits]);

  // Clear old edits
  const clearOldEdits = useCallback(() => {
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    setLiveEdits(prev => 
      prev.filter(edit => new Date(edit.timestamp) > oneHourAgo)
    );
  }, []);

  return {
    collaborationState,
    liveEdits: getPendingEdits(),
    isConnected,
    joinSession,
    leaveSession,
    updatePresence,
    sendLiveEdit,
    applyLiveEdit,
    getCollaboratorsAt,
    clearOldEdits
  };
};