import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { CollabDoc, DocComment } from '../types';

export function useCollabDocs(workspaceId: string | undefined) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  // Fetch all docs
  const { data: docs = [], isLoading: docsLoading } = useQuery({
    queryKey: ['collab-docs', workspaceId],
    queryFn: async () => {
      if (!workspaceId) return [];
      const { data, error } = await supabase
        .from('collaboration_docs')
        .select('*')
        .eq('workspace_id', workspaceId)
        .neq('status', 'archived')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return data as CollabDoc[];
    },
    enabled: !!workspaceId,
  });

  // Fetch selected doc
  const { data: selectedDoc, isLoading: docLoading } = useQuery({
    queryKey: ['collab-doc', selectedDocId],
    queryFn: async () => {
      if (!selectedDocId) return null;
      const { data, error } = await supabase
        .from('collaboration_docs')
        .select('*')
        .eq('id', selectedDocId)
        .single();
      if (error) throw error;
      return data as CollabDoc;
    },
    enabled: !!selectedDocId,
  });

  // Fetch comments for selected doc
  const { data: comments = [], isLoading: commentsLoading } = useQuery({
    queryKey: ['collab-doc-comments', selectedDocId],
    queryFn: async () => {
      if (!selectedDocId) return [];
      const { data, error } = await supabase
        .from('collaboration_doc_comments')
        .select('*')
        .eq('doc_id', selectedDocId)
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as DocComment[];
    },
    enabled: !!selectedDocId,
  });

  // Create doc mutation
  const createDoc = useMutation({
    mutationFn: async ({ title, content }: { title: string; content?: Record<string, any> }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !workspaceId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('collaboration_docs')
        .insert({
          workspace_id: workspaceId,
          title,
          content: content || { type: 'doc', content: [] },
          status: 'active',
          created_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['collab-docs', workspaceId] });
      setSelectedDocId(data.id);
      toast({ title: 'Document created' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create document',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Update doc mutation
  const updateDoc = useMutation({
    mutationFn: async ({ docId, title, content }: { docId: string; title?: string; content?: Record<string, any> }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const updates: Partial<CollabDoc> = {
        last_edited_by: user.id,
        updated_at: new Date().toISOString(),
      };
      if (title !== undefined) updates.title = title;
      if (content !== undefined) updates.content = content;

      const { data, error } = await supabase
        .from('collaboration_docs')
        .update(updates)
        .eq('id', docId)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['collab-docs', workspaceId] });
      queryClient.invalidateQueries({ queryKey: ['collab-doc', data.id] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to save document',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Delete doc mutation
  const deleteDoc = useMutation({
    mutationFn: async (docId: string) => {
      const { error } = await supabase
        .from('collaboration_docs')
        .update({ status: 'archived' })
        .eq('id', docId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-docs', workspaceId] });
      setSelectedDocId(null);
      toast({ title: 'Document archived' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to archive document',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Add comment mutation
  const addComment = useMutation({
    mutationFn: async ({ docId, body, anchor }: { docId: string; body: string; anchor?: Record<string, any> }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user || !workspaceId) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('collaboration_doc_comments')
        .insert({
          workspace_id: workspaceId,
          doc_id: docId,
          body,
          anchor,
          created_by: user.id,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-doc-comments', selectedDocId] });
    },
    onError: (error) => {
      toast({
        title: 'Failed to add comment',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Delete comment mutation
  const deleteComment = useMutation({
    mutationFn: async (commentId: string) => {
      const { error } = await supabase
        .from('collaboration_doc_comments')
        .delete()
        .eq('id', commentId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collab-doc-comments', selectedDocId] });
    },
  });

  return {
    docs,
    docsLoading,
    selectedDoc,
    docLoading,
    selectedDocId,
    setSelectedDocId,
    comments,
    commentsLoading,
    createDoc,
    updateDoc,
    deleteDoc,
    addComment,
    deleteComment,
  };
}
