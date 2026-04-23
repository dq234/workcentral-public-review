import { useState, useEffect, useCallback, useRef } from 'react';
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { CollabChannel, CollabMessage, CollabReaction, CollabMessageRead } from '../types';
import { useCollabPresence } from './useCollabPresence';

const MESSAGES_PER_PAGE = 50;

interface OptimisticMessage extends CollabMessage {
  _optimistic?: boolean;
  _failed?: boolean;
}

export function useCollabChatRealtime(workspaceId: string | undefined) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<{ id: string; name?: string; avatarUrl?: string } | null>(null);

  // Get current user
  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setCurrentUser({
          id: user.id,
          name: user.user_metadata?.full_name || user.email?.split('@')[0],
          avatarUrl: user.user_metadata?.avatar_url,
        });
      }
    });
  }, []);

  // Presence tracking
  const presence = useCollabPresence(workspaceId, selectedChannelId, currentUser || undefined);

  // Fetch channels
  const { data: channels = [], isLoading: channelsLoading } = useQuery({
    queryKey: ['collab-channels', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      const { data, error } = await supabase
        .from('collaboration_channels')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('is_archived', false)
        .order('name');
      if (error) throw error;
      return data as CollabChannel[];
    },
    enabled: !!workspaceId,
  });

  // Fetch messages with pagination (infinite query for infinite scroll)
  const {
    data: messagesData,
    isLoading: messagesLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['collab-messages', selectedChannelId],
    queryFn: async ({ pageParam = 0 }) => {
      if (!selectedChannelId) return { messages: [], nextCursor: null };
      
      const from = pageParam * MESSAGES_PER_PAGE;
      const to = from + MESSAGES_PER_PAGE - 1;

      const { data, error, count } = await supabase
        .from('collaboration_messages')
        .select(`
          *,
          collaboration_message_reactions(id, emoji, user_id),
          collaboration_message_attachments(*)
        `, { count: 'exact' })
        .eq('channel_id', selectedChannelId)
        .is('parent_message_id', null)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) throw error;

      const messages = (data || []).map(msg => ({
        ...msg,
        reactions: msg.collaboration_message_reactions || [],
        attachments: msg.collaboration_message_attachments || [],
      })) as CollabMessage[];

      const hasMore = count ? from + messages.length < count : false;

      return {
        messages: messages.reverse(), // Reverse to show oldest first
        nextCursor: hasMore ? pageParam + 1 : null,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: !!selectedChannelId,
    initialPageParam: 0,
  });

  // Flatten paginated messages
  const messages: OptimisticMessage[] = messagesData?.pages.flatMap(page => page.messages) || [];

  // Fetch thread messages
  const fetchThreadMessages = useCallback(async (parentMessageId: string) => {
    const { data, error } = await supabase
      .from('collaboration_messages')
      .select(`
        *,
        collaboration_message_reactions(id, emoji, user_id),
        collaboration_message_attachments(*)
      `)
      .eq('parent_message_id', parentMessageId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map(msg => ({
      ...msg,
      reactions: msg.collaboration_message_reactions || [],
      attachments: msg.collaboration_message_attachments || [],
    })) as CollabMessage[];
  }, []);

  // Send message mutation with optimistic updates
  const sendMessage = useMutation({
    mutationFn: async ({ 
      content, 
      channelId, 
      parentMessageId 
    }: { 
      content: string; 
      channelId: string; 
      parentMessageId?: string;
    }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const channel = channels.find(c => c.id === channelId);
      if (!channel) throw new Error('Channel not found');

      const { data, error } = await supabase
        .from('collaboration_messages')
        .insert({
          workspace_id: channel.workspace_id,
          channel_id: channelId,
          parent_message_id: parentMessageId || null,
          sender_id: user.id,
          content,
          message_type: 'text',
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    // Optimistic update
    onMutate: async ({ content, channelId, parentMessageId }) => {
      await queryClient.cancelQueries({ queryKey: ['collab-messages', channelId] });

      const previousMessages = queryClient.getQueryData(['collab-messages', channelId]);

      const optimisticMessage: OptimisticMessage = {
        id: `temp-${Date.now()}`,
        workspace_id: workspaceId || '',
        channel_id: channelId,
        parent_message_id: parentMessageId || null,
        sender_id: currentUser?.id || '',
        content,
        message_type: 'text',
        is_pinned: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        reactions: [],
        attachments: [],
        _optimistic: true,
      };

      // Add optimistic message to cache
      queryClient.setQueryData(['collab-messages', channelId], (old: any) => {
        if (!old?.pages) return old;
        const newPages = [...old.pages];
        const lastPageIndex = newPages.length - 1;
        newPages[lastPageIndex] = {
          ...newPages[lastPageIndex],
          messages: [...newPages[lastPageIndex].messages, optimisticMessage],
        };
        return { ...old, pages: newPages };
      });

      // Stop typing
      presence.stopTyping();

      return { previousMessages };
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousMessages) {
        queryClient.setQueryData(['collab-messages', variables.channelId], context.previousMessages);
      }
      toast({
        title: 'Failed to send message',
        description: error.message,
        variant: 'destructive',
      });
    },
    onSuccess: (data, variables) => {
      // Replace optimistic message with real one
      queryClient.setQueryData(['collab-messages', variables.channelId], (old: any) => {
        if (!old?.pages) return old;
        const newPages = old.pages.map((page: any) => ({
          ...page,
          messages: page.messages.map((msg: OptimisticMessage) =>
            msg._optimistic ? { ...data, reactions: [], attachments: [] } : msg
          ),
        }));
        return { ...old, pages: newPages };
      });
    },
  });

  // Add reaction mutation
  const addReaction = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const message = messages.find(m => m.id === messageId);
      if (!message) throw new Error('Message not found');

      const { error } = await supabase
        .from('collaboration_message_reactions')
        .insert({
          workspace_id: message.workspace_id,
          message_id: messageId,
          user_id: user.id,
          emoji,
        });
      if (error && error.code !== '23505') throw error;
    },
    onSuccess: () => {
      // Realtime will handle the update
    },
  });

  // Remove reaction mutation
  const removeReaction = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('collaboration_message_reactions')
        .delete()
        .eq('message_id', messageId)
        .eq('user_id', user.id)
        .eq('emoji', emoji);
      if (error) throw error;
    },
    onSuccess: () => {
      // Realtime will handle the update
    },
  });

  // Mark as read mutation
  const markAsRead = useMutation({
    mutationFn: async (channelId: string) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const channel = channels.find(c => c.id === channelId);
      if (!channel) return;

      const lastMessage = messages[messages.length - 1];

      const { error } = await supabase
        .from('collaboration_message_reads')
        .upsert({
          workspace_id: channel.workspace_id,
          channel_id: channelId,
          user_id: user.id,
          last_read_at: new Date().toISOString(),
          last_read_message_id: lastMessage?.id || null,
        }, {
          onConflict: 'channel_id,user_id',
        });
      if (error) throw error;
    },
  });

  // Create channel mutation
  const createChannel = useMutation({
    mutationFn: async ({ name, isPrivate, hubId }: { name: string; isPrivate?: boolean; hubId?: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !workspaceId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('collaboration_channels')
        .insert({
          workspace_id: workspaceId,
          name,
          is_private: isPrivate || false,
          hub_id: hubId || null,
          created_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-channels', workspaceId] });
      toast({ title: 'Channel created' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create channel',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // ========================================
  // REALTIME SUBSCRIPTIONS
  // ========================================
  useEffect(() => {
    if (!selectedChannelId) return;

    // Subscribe to new messages
    const messagesChannel = supabase
      .channel(`collab-messages-rt-${selectedChannelId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'collaboration_messages',
          filter: `channel_id=eq.${selectedChannelId}`,
        },
        (payload) => {
          const newMessage = payload.new as CollabMessage;
          // Only add if not our own optimistic message
          if (!newMessage.id.startsWith('temp-')) {
            queryClient.setQueryData(['collab-messages', selectedChannelId], (old: any) => {
              if (!old?.pages) return old;
              const existingIds = old.pages.flatMap((p: any) => p.messages.map((m: any) => m.id));
              if (existingIds.includes(newMessage.id)) return old;

              const newPages = [...old.pages];
              const lastPageIndex = newPages.length - 1;
              newPages[lastPageIndex] = {
                ...newPages[lastPageIndex],
                messages: [
                  ...newPages[lastPageIndex].messages.filter((m: any) => !m._optimistic),
                  { ...newMessage, reactions: [], attachments: [] },
                ],
              };
              return { ...old, pages: newPages };
            });
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'collaboration_messages',
          filter: `channel_id=eq.${selectedChannelId}`,
        },
        () => {
          // Refetch to get updated content
          queryClient.invalidateQueries({ queryKey: ['collab-messages', selectedChannelId] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'collaboration_messages',
          filter: `channel_id=eq.${selectedChannelId}`,
        },
        (payload) => {
          const deletedId = payload.old.id;
          queryClient.setQueryData(['collab-messages', selectedChannelId], (old: any) => {
            if (!old?.pages) return old;
            return {
              ...old,
              pages: old.pages.map((page: any) => ({
                ...page,
                messages: page.messages.filter((m: any) => m.id !== deletedId),
              })),
            };
          });
        }
      )
      .subscribe();

    // Subscribe to reactions
    const reactionsChannel = supabase
      .channel(`collab-reactions-rt-${selectedChannelId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'collaboration_message_reactions',
        },
        () => {
          // Refetch messages to update reaction counts
          queryClient.invalidateQueries({ queryKey: ['collab-messages', selectedChannelId] });
        }
      )
      .subscribe();

    // Subscribe to read receipts
    const readsChannel = supabase
      .channel(`collab-reads-rt-${selectedChannelId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'collaboration_message_reads',
          filter: `channel_id=eq.${selectedChannelId}`,
        },
        () => {
          // Could update read receipt indicators here
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(messagesChannel);
      supabase.removeChannel(reactionsChannel);
      supabase.removeChannel(readsChannel);
    };
  }, [selectedChannelId, queryClient]);

  // Auto mark as read when viewing channel
  useEffect(() => {
    if (selectedChannelId && messages.length > 0) {
      markAsRead.mutate(selectedChannelId);
    }
  }, [selectedChannelId, messages.length]);

  return {
    channels,
    channelsLoading,
    messages,
    messagesLoading,
    selectedChannelId,
    setSelectedChannelId,
    sendMessage,
    addReaction,
    removeReaction,
    markAsRead,
    createChannel,
    fetchThreadMessages,
    // Pagination
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    // Presence
    onlineUsers: presence.onlineUsers,
    typingUsers: presence.typingUsers,
    onlineCount: presence.onlineCount,
    startTyping: presence.startTyping,
    stopTyping: presence.stopTyping,
    isConnected: presence.isConnected,
    currentUserId: currentUser?.id,
  };
}
