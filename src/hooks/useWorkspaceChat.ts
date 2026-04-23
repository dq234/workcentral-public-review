import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export interface ChatRoom {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  type: 'direct' | 'group' | 'project' | 'announcement';
  is_private: boolean;
  project_id?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  message_type: 'text' | 'file' | 'image' | 'system' | 'voice' | 'video';
  reply_to?: string;
  attachments: any[];
  reactions: Record<string, any>;
  is_edited: boolean;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export const useWorkspaceChat = (workspaceId?: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isConnected, setIsConnected] = useState(false);

  // Get workspace chat rooms
  const { data: chatRooms = [], isLoading: roomsLoading } = useQuery({
    queryKey: ['workspace-chat-rooms', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      
      const { data, error } = await supabase
        .from('workspace_chat_rooms')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ChatRoom[];
    },
    enabled: !!workspaceId
  });

  // Get messages for a specific room
  const useRoomMessages = (roomId: string) => {
    return useQuery({
      queryKey: ['chat-messages', roomId],
      queryFn: async () => {
        if (!roomId) return [];
        
        const { data, error } = await supabase
          .from('workspace_chat_messages')
          .select(`
            *,
            user:user_id (
              id,
              email,
              profiles!inner (
                first_name,
                last_name
              )
            ),
            reply_message:reply_to (
              id,
              content,
              user:user_id (
                email,
                profiles!inner (
                  first_name,
                  last_name
                )
              )
            )
          `)
          .eq('room_id', roomId)
          .order('created_at', { ascending: true });

        if (error) throw error;
        return data as any[];
      },
      enabled: !!roomId
    });
  };

  // Create chat room
  const createRoomMutation = useMutation({
    mutationFn: async (roomData: Partial<ChatRoom>) => {
      const { data, error } = await supabase
        .from('workspace_chat_rooms')
        .insert({
          workspace_id: workspaceId,
          name: roomData.name,
          description: roomData.description,
          type: roomData.type || 'group',
          is_private: roomData.is_private || false,
          project_id: roomData.project_id
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as owner
      await supabase
        .from('workspace_chat_members')
        .insert({
          room_id: data.id,
          user_id: user?.id,
          role: 'owner'
        });

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workspace-chat-rooms'] });
      toast.success('Chat room created successfully');
    },
    onError: (error) => {
      console.error('Error creating chat room:', error);
      toast.error('Failed to create chat room');
    }
  });

  // Send message
  const sendMessageMutation = useMutation({
    mutationFn: async ({ roomId, content, messageType = 'text', replyTo }: {
      roomId: string;
      content: string;
      messageType?: string;
      replyTo?: string;
    }) => {
      const { data, error } = await supabase
        .from('workspace_chat_messages')
        .insert({
          room_id: roomId,
          content,
          message_type: messageType,
          reply_to: replyTo
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', data.room_id] });
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  });

  // Real-time subscriptions
  useEffect(() => {
    if (!workspaceId || !user) return;

    // Subscribe to new messages
    const messagesSubscription = supabase
      .channel('workspace-chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'workspace_chat_messages'
        },
        (payload) => {
          // Invalidate queries to refetch messages
          queryClient.invalidateQueries({ queryKey: ['chat-messages'] });
        }
      )
      .subscribe();

    // Subscribe to room changes
    const roomsSubscription = supabase
      .channel('workspace-chat-rooms')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'workspace_chat_rooms',
          filter: `workspace_id=eq.${workspaceId}`
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ['workspace-chat-rooms'] });
        }
      )
      .subscribe();

    setIsConnected(true);

    return () => {
      supabase.removeChannel(messagesSubscription);
      supabase.removeChannel(roomsSubscription);
      setIsConnected(false);
    };
  }, [workspaceId, user, queryClient]);

  return {
    chatRooms,
    roomsLoading,
    isConnected,
    useRoomMessages,
    createRoom: createRoomMutation.mutate,
    sendMessage: sendMessageMutation.mutate,
    isCreatingRoom: createRoomMutation.isPending,
    isSendingMessage: sendMessageMutation.isPending
  };
};