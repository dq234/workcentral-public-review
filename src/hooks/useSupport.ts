import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface HelpdeskCategory {
  id: string;
  name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface HelpdeskTicket {
  id: string;
  subject: string;
  description?: string;
  status: 'open' | 'closed' | 'pending';
  priority: 'high' | 'medium' | 'low';
  user_id: string;
  created_at?: string;
  updated_at?: string;
}

export interface TicketReply {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  is_internal: boolean;
  created_at: string;
  updated_at: string;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  content: string;
  category_id?: string;
  status: 'draft' | 'published' | 'archived';
  views: number;
  likes: number;
  dislikes: number;
  created_at: string;
  updated_at: string;
}

// Helpdesk Categories Hook
export const useHelpdeskCategories = () => {
  return useQuery({
    queryKey: ['helpdesk_categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('helpdesk_categories')
        .select('*')
        .order('name');

      if (error) throw error;
      return data as HelpdeskCategory[];
    }
  });
};

// Helpdesk Tickets Hook
export const useHelpdeskTickets = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const ticketsQuery = useQuery({
    queryKey: ['helpdesk_tickets', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      // Fetch tickets without join for now since the relation might not exist
      const { data, error } = await supabase
        .from('helpdesk_tickets')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as HelpdeskTicket[];
    },
    enabled: !!user?.id
  });

  const createTicket = useMutation({
    mutationFn: async (ticketData: Omit<HelpdeskTicket, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('helpdesk_tickets')
        .insert(ticketData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpdesk_tickets'] });
      toast.success('Support ticket created successfully');
    },
    onError: (error) => {
      console.error('Error creating ticket:', error);
      toast.error('Failed to create support ticket');
    }
  });

  const updateTicket = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<HelpdeskTicket> & { id: string }) => {
      const { data, error } = await supabase
        .from('helpdesk_tickets')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpdesk_tickets'] });
      toast.success('Ticket updated successfully');
    },
    onError: (error) => {
      console.error('Error updating ticket:', error);
      toast.error('Failed to update ticket');
    }
  });

  return {
    data: ticketsQuery.data || [],
    loading: ticketsQuery.isLoading,
    error: ticketsQuery.error,
    createTicket: createTicket.mutate,
    updateTicket: updateTicket.mutate,
    isCreating: createTicket.isPending,
    isUpdating: updateTicket.isPending
  };
};

// Ticket Replies Hook
export const useTicketReplies = (ticketId: string) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const repliesQuery = useQuery({
    queryKey: ['ticket_replies', ticketId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ticket_replies')
        .select('*')
        .eq('ticket_id', parseInt(ticketId))
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Map database fields to our interface
      return (data || []).map(reply => ({
        id: reply.id.toString(),
        ticket_id: reply.ticket_id.toString(),
        user_id: reply.author_id,
        message: reply.body,
        is_internal: reply.is_internal_note || false,
        created_at: reply.created_at,
        updated_at: reply.created_at // ticket_replies doesn't have updated_at
      })) as TicketReply[];
    },
    enabled: !!ticketId
  });

  const addReply = useMutation({
    mutationFn: async (replyData: Omit<TicketReply, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('ticket_replies')
        .insert({
          ticket_id: parseInt(replyData.ticket_id),
          author_id: replyData.user_id,
          body: replyData.message,
          is_internal_note: replyData.is_internal
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket_replies', ticketId] });
      toast.success('Reply added successfully');
    },
    onError: (error) => {
      console.error('Error adding reply:', error);
      toast.error('Failed to add reply');
    }
  });

  return {
    data: repliesQuery.data || [],
    loading: repliesQuery.isLoading,
    error: repliesQuery.error,
    addReply: addReply.mutate,
    isAdding: addReply.isPending
  };
};

// Knowledge Base Hook
export const useKnowledgeBase = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const articlesQuery = useQuery({
    queryKey: ['knowledge_base_articles', searchTerm, selectedCategory],
    queryFn: async () => {
      let query = supabase
        .from('knowledge_base_articles')
        .select('*')
        .eq('status', 'published')
        .order('views', { ascending: false });

      if (selectedCategory !== 'all') {
        query = query.eq('category_id', selectedCategory);
      }

      if (searchTerm) {
        query = query.ilike('title', `%${searchTerm}%`);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data as KnowledgeBaseArticle[];
    }
  });

  const incrementViews = useMutation({
    mutationFn: async (articleId: string) => {
      // Use the existing increment_article_views function
      const { error } = await supabase.rpc('increment_article_views', { 
        article_id: articleId 
      });

      if (error) throw error;
    }
  });

  const updateFeedback = useMutation({
    mutationFn: async ({ articleId, isHelpful }: { articleId: string; isHelpful: boolean }) => {
      const field = isHelpful ? 'likes' : 'dislikes';
      
      // Get current value and increment
      const { data: current, error: fetchError } = await supabase
        .from('knowledge_base_articles')
        .select(field)
        .eq('id', articleId)
        .single();

      if (fetchError) throw fetchError;

      const newValue = (current[field] || 0) + 1;
      const { error } = await supabase
        .from('knowledge_base_articles')
        .update({ [field]: newValue })
        .eq('id', articleId);

      if (error) throw error;
    },
    onSuccess: () => {
      articlesQuery.refetch();
    }
  });

  return {
    articles: articlesQuery.data || [],
    loading: articlesQuery.isLoading,
    error: articlesQuery.error,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    incrementViews: incrementViews.mutate,
    updateFeedback: updateFeedback.mutate
  };
};

// File Upload Hook for Ticket Attachments
export const useTicketAttachments = () => {
  const uploadAttachment = useMutation({
    mutationFn: async ({ file, ticketId }: { file: File; ticketId: string }) => {
      const fileExt = file.name.split('.').pop();
      const fileName = `${ticketId}/${Date.now()}.${fileExt}`;

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('ticket-attachments')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('ticket-attachments')
        .getPublicUrl(fileName);

      return {
        path: uploadData.path,
        publicUrl: urlData.publicUrl,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      };
    },
    onError: (error) => {
      console.error('Error uploading attachment:', error);
      toast.error('Failed to upload attachment');
    }
  });

  return {
    uploadAttachment: uploadAttachment.mutate,
    isUploading: uploadAttachment.isPending
  };
};