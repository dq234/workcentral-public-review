import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { AISummaryResponse } from '../types';

export function useCollabAI(workspaceId?: string) {
  const { toast } = useToast();

  // Summarize channel or thread
  const summarize = useMutation({
    mutationFn: async ({ 
      type, 
      id, 
      messageCount = 50 
    }: { 
      type: 'channel' | 'thread'; 
      id: string; 
      messageCount?: number;
    }): Promise<AISummaryResponse> => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required for summarization');
      }
      
      const { data, error } = await supabase.functions.invoke('collab-v2/summarize', {
        body: { type, id, messageCount, workspaceId },
      });
      
      if (error) throw error;
      return data as AISummaryResponse;
    },
    onError: (error) => {
      toast({
        title: 'Summarization failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Create task from message
  const messageToTask = useMutation({
    mutationFn: async ({ 
      messageId, 
      projectId 
    }: { 
      messageId: string; 
      projectId?: string;
    }) => {
      const { data, error } = await supabase.functions.invoke('collab-v2/message-to-task', {
        body: { messageId, projectId, workspaceId },
      });
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast({ title: 'Task created from message' });
    },
    onError: (error) => {
      toast({
        title: 'Failed to create task',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Summarize document
  const summarizeDoc = useMutation({
    mutationFn: async (docId: string): Promise<AISummaryResponse> => {
      if (!workspaceId) {
        throw new Error('Workspace ID is required for document summarization');
      }
      
      const { data, error } = await supabase.functions.invoke('collab-v2/doc-summarize', {
        body: { docId, workspaceId },
      });
      
      if (error) throw error;
      return data as AISummaryResponse;
    },
    onError: (error) => {
      toast({
        title: 'Document summarization failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return {
    summarize,
    messageToTask,
    summarizeDoc,
  };
}
