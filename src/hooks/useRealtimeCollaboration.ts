import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ActiveCollaborator, DocumentChange, RealtimeSession } from '@/types/office-suite';

interface UseRealtimeCollaborationProps {
  documentId?: string;
  userId?: string;
  userName?: string;
  workspaceId?: string;
  sessionType?: string;
  onContentChange?: (changes: DocumentChange[]) => void;
  onCollaboratorUpdate?: (collaborators: ActiveCollaborator[]) => void;
}

export const useRealtimeCollaboration = ({
  documentId,
  userId,
  userName,
  workspaceId,
  sessionType,
  onContentChange,
  onCollaboratorUpdate
}: UseRealtimeCollaborationProps) => {
  const [isConnected, setIsConnected] = useState(false);
  const [activeCollaborators, setActiveCollaborators] = useState<ActiveCollaborator[]>([]);
  const [sessionId] = useState(() => crypto.randomUUID());
  const channelRef = useRef<any>(null);
  const heartbeatRef = useRef<NodeJS.Timeout>();

  // Initialize real-time session
  const initializeSession = useCallback(async () => {
    try {
      // Create or update session in database
      const { error } = await supabase
        .from('active_connections')
        .upsert({
          connection_id: sessionId,
          user_id: userId,
          workspace_id: workspaceId,
          session_data: {
            document_id: documentId,
            started_at: new Date().toISOString()
          },
          last_seen: new Date().toISOString()
        });

      if (error) {
        console.error('Failed to initialize session:', error);
        return;
      }

      // Set up real-time channel for this document
      channelRef.current = supabase
        .channel(`document_${documentId}`)
        .on('presence', { event: 'sync' }, () => {
          const newState = channelRef.current.presenceState();
          const collaborators: ActiveCollaborator[] = Object.values(newState).flat().map((user: any) => ({
            user_id: user.user_id,
            user_name: user.user_name,
            user_avatar: user.user_avatar,
            cursor_position: user.cursor_position,
            selection_range: user.selection_range,
            last_seen: new Date().toISOString(),
            is_editing: user.is_editing || false
          }));
          setActiveCollaborators(collaborators);
          onCollaboratorUpdate?.(collaborators);
        })
        .on('presence', { event: 'join' }, ({ newPresences }) => {
          console.log('User joined:', newPresences);
        })
        .on('presence', { event: 'leave' }, ({ leftPresences }) => {
          console.log('User left:', leftPresences);
        })
        .on('broadcast', { event: 'content_change' }, ({ payload }) => {
          if (payload.user_id !== userId) {
            onContentChange?.([payload.change]);
          }
        })
        .on('broadcast', { event: 'cursor_move' }, ({ payload }) => {
          if (payload.user_id !== userId) {
            setActiveCollaborators(prev => 
              prev.map(collab => 
                collab.user_id === payload.user_id 
                  ? { ...collab, cursor_position: payload.cursor_position, selection_range: payload.selection_range }
                  : collab
              )
            );
          }
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            setIsConnected(true);
            
            // Track user presence
            await channelRef.current.track({
              user_id: userId,
              user_name: userName,
              user_avatar: null, // Add avatar URL if available
              is_editing: false,
              joined_at: new Date().toISOString()
            });
          }
        });

      // Set up heartbeat to keep session alive
      heartbeatRef.current = setInterval(async () => {
        await supabase
          .from('active_connections')
          .update({ last_seen: new Date().toISOString() })
          .eq('connection_id', sessionId);
      }, 30000); // Update every 30 seconds

    } catch (error) {
      console.error('Failed to initialize real-time collaboration:', error);
    }
  }, [documentId, userId, userName, sessionId, onContentChange, onCollaboratorUpdate]);

  // Broadcast content changes to other users
  const broadcastChange = useCallback(async (change: Omit<DocumentChange, 'id' | 'timestamp' | 'applied'>) => {
    if (!channelRef.current || !isConnected) return;

    const fullChange: DocumentChange = {
      id: crypto.randomUUID(),
      user_id: userId,
      timestamp: new Date().toISOString(),
      operation: change.operation,
      data: change.data,
      applied: false
    };

    await channelRef.current.send({
      type: 'broadcast',
      event: 'content_change',
      payload: { change: fullChange, user_id: userId }
    });
  }, [isConnected, userId]);

  // Broadcast cursor/selection changes
  const broadcastCursor = useCallback(async (cursorPosition: any, selectionRange?: any) => {
    if (!channelRef.current || !isConnected) return;

    await channelRef.current.send({
      type: 'broadcast',
      event: 'cursor_move',
      payload: {
        user_id: userId,
        cursor_position: cursorPosition,
        selection_range: selectionRange
      }
    });
  }, [isConnected, userId]);

  // Update editing status
  const setEditingStatus = useCallback(async (isEditing: boolean) => {
    if (!channelRef.current || !isConnected) return;

    await channelRef.current.track({
      user_id: userId,
      user_name: userName,
      is_editing: isEditing,
      last_activity: new Date().toISOString()
    });
  }, [isConnected, userId, userName]);

  // Clean up session
  const cleanup = useCallback(async () => {
    if (heartbeatRef.current) {
      clearInterval(heartbeatRef.current);
    }

    if (channelRef.current) {
      await channelRef.current.untrack();
      await supabase.removeChannel(channelRef.current);
    }

    // Mark session as ended
    await supabase
      .from('active_connections')
      .update({ 
        last_seen: new Date().toISOString(),
        is_active: false
      })
      .eq('connection_id', sessionId);

    setIsConnected(false);
  }, [sessionId]);

  // Initialize on mount
  useEffect(() => {
    initializeSession();
    return () => {
      cleanup();
    };
  }, [initializeSession]);

  // Handle page visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setEditingStatus(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [setEditingStatus]);

  return {
    isConnected,
    activeCollaborators,
    broadcastChange,
    broadcastCursor,
    setEditingStatus,
    cleanup,
    activeSession: { id: sessionId, participants: activeCollaborators },
    participants: activeCollaborators,
    createSession: async (name: string) => {
      console.log('Creating session:', name);
    },
    emitEvent: async (type: string, data: any) => {
      console.log('Emitting event:', type, data);
    }
  };
};
