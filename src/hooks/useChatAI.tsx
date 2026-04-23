
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface UseChatAIProps {
  sessionId: string;
}

export const useChatAI = ({ sessionId }: UseChatAIProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessageToAI = async (message: string): Promise<string | null> => {
    if (!sessionId) {
      setError('Chat session ID is required');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase.functions.invoke('chat-ai', {
        body: { sessionId, message },
      });

      if (error) {
        throw new Error(error.message);
      }

      return data.message;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to get AI response';
      setError(errorMessage);
      toast.error('AI Response Error', {
        description: errorMessage,
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    sendMessageToAI,
    isLoading,
    error,
  };
};
