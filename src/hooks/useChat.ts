import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useEffect } from 'react';

export interface ChatRoom {
  id: string;
  workspace_id: string;
  name: string;
  description?: string;
  type: 'channel' | 'direct' | 'group';
  is_private: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Computed fields
  member_count?: number;
  last_message?: ChatMessage;
  unread_count?: number;
}

export interface ChatMessage {
  id: string;
  room_id: string;
  sender_id: string;
  content: string;
  message_type: string;
  attachments: any[];
  reply_to?: string;
  edited_at?: string;
  created_at: string;
  // Joined data
  sender?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
  reply_message?: ChatMessage;
}

export interface ChatRoomMember {
  id: string;
  room_id: string;
  user_id: string;
  joined_at: string;
  role: string;
  last_read_at: string;
  // Joined data
  user?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
  };
}

// Get chat rooms for workspace
export const useChatRooms = (workspaceId?: string) => {
  return useQuery({
    queryKey: ['chat-rooms', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];

      const { data: user } = await supabase.auth.getUser();
      if (!user.user) return [];

      const { data, error } = await supabase
        .from('chat_rooms')
        .select(`
          *,
          chat_room_members!inner(user_id)
        `)
        .eq('workspace_id', workspaceId)
        .eq('chat_room_members.user_id', user.user.id)
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error fetching chat rooms:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!workspaceId,
  });
};

// Get chat messages for a room
export const useChatMessages = (roomId?: string) => {
  return useQuery({
    queryKey: ['chat-messages', roomId],
    queryFn: async () => {
      if (!roomId) return [];

      const { data, error } = await supabase
        .from('team_chat_messages')
        .select(`
          *,
          sender:profiles!sender_id(first_name, last_name, avatar_url),
          reply_message:team_chat_messages!reply_to(
            id, content,
            sender:profiles!sender_id(first_name, last_name)
          )
        `)
        .eq('room_id', roomId)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching chat messages:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!roomId,
  });
};

// Get chat room members
export const useChatRoomMembers = (roomId?: string) => {
  return useQuery({
    queryKey: ['chat-room-members', roomId],
    queryFn: async () => {
      if (!roomId) return [];

      const { data, error } = await supabase
        .from('chat_room_members')
        .select(`
          *,
          user:profiles!user_id(first_name, last_name, avatar_url)
        `)
        .eq('room_id', roomId)
        .order('joined_at', { ascending: false });

      if (error) {
        console.error('Error fetching chat room members:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!roomId,
  });
};

// Create chat room
export const useCreateChatRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      workspaceId, 
      room 
    }: { 
      workspaceId: string; 
      room: Omit<ChatRoom, 'id' | 'created_at' | 'updated_at' | 'workspace_id'>; 
    }) => {
      const { data: user } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('chat_rooms')
        .insert({
          ...room,
          workspace_id: workspaceId,
          created_by: user.user?.id,
        })
        .select()
        .single();

      if (error) throw error;

      // Add creator as member
      const { error: memberError } = await supabase
        .from('chat_room_members')
        .insert({
          room_id: data.id,
          user_id: user.user?.id,
          role: 'admin',
        });

      if (memberError) throw memberError;

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-rooms'] });
      toast.success('Chat room created successfully');
    },
    onError: (error) => {
      console.error('Error creating chat room:', error);
      toast.error('Failed to create chat room');
    },
  });
};

// Send message
export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      roomId, 
      content, 
      replyTo 
    }: { 
      roomId: string; 
      content: string; 
      replyTo?: string; 
    }) => {
      const { data: user } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('team_chat_messages')
        .insert({
          room_id: roomId,
          sender_id: user.user?.id,
          content,
          reply_to: replyTo,
        })
        .select(`
          *,
          sender:profiles!sender_id(first_name, last_name, avatar_url)
        `)
        .single();

      if (error) throw error;

      // Update room updated_at
      await supabase
        .from('chat_rooms')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', roomId);

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', data.room_id] });
      queryClient.invalidateQueries({ queryKey: ['chat-rooms'] });
    },
    onError: (error) => {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    },
  });
};

// Join chat room
export const useJoinChatRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: string) => {
      const { data: user } = await supabase.auth.getUser();
      
      const { data, error } = await supabase
        .from('chat_room_members')
        .insert({
          room_id: roomId,
          user_id: user.user?.id,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['chat-room-members'] });
      toast.success('Joined chat room successfully');
    },
    onError: (error) => {
      console.error('Error joining chat room:', error);
      toast.error('Failed to join chat room');
    },
  });
};

// Leave chat room
export const useLeaveChatRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (roomId: string) => {
      const { data: user } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('chat_room_members')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', user.user?.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat-rooms'] });
      queryClient.invalidateQueries({ queryKey: ['chat-room-members'] });
      toast.success('Left chat room successfully');
    },
    onError: (error) => {
      console.error('Error leaving chat room:', error);
      toast.error('Failed to leave chat room');
    },
  });
};

// Export alias for useChatRooms
export const useChat = useChatRooms;

// Real-time subscription for chat messages
export const useChatRealtime = (roomId?: string) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!roomId) return;

    const channel = supabase
      .channel(`chat-room-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'team_chat_messages',
          filter: `room_id=eq.${roomId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['chat-messages', roomId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId, queryClient]);
};