import { useState, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { CollabChannel, CollabMessage, CollabReaction, CollabMessageRead } from '../types';

export function useCollabChat(workspaceId: string | undefined) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(null);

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

  // Fetch messages for selected channel
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ['collab-messages', selectedChannelId],
    queryFn: async () => {
      if (!selectedChannelId) return [];
      const { data, error } = await supabase
        .from('collaboration_messages')
        .select(`
          *,
          collaboration_message_reactions(id, emoji, user_id),
          collaboration_message_attachments(*)
        `)
        .eq('channel_id', selectedChannelId)
        .is('parent_message_id', null)
        .order('created_at', { ascending: true })
        .limit(100);
      if (error) throw error;
      return (data || []).map(msg => ({
        ...msg,
        reactions: msg.collaboration_message_reactions || [],
        attachments: msg.collaboration_message_attachments || [],
      })) as CollabMessage[];
    },
    enabled: !!selectedChannelId,
  });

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

  // Send message mutation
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
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['collab-messages', variables.channelId] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to send message',
        description: error.message,
        variant: 'destructive',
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
      if (error && error.code !== '23505') throw error; // Ignore duplicate
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-messages', selectedChannelId] });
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
      queryClient.invalidateQueries({ queryKey: ['collab-messages', selectedChannelId] });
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

  // Real-time subscription
  useEffect(() => {
    if (!selectedChannelId) return;

    const channel = supabase
      .channel(`collab-messages-${selectedChannelId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'collaboration_messages',
          filter: `channel_id=eq.${selectedChannelId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['collab-messages', selectedChannelId] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedChannelId, queryClient]);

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
  };
}
