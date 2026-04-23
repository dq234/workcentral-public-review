import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface AIRequest {
  department: 'sales' | 'support' | 'finance' | 'hr' | 'legal' | 'executive';
  action: string;
  data?: any;
  context?: string;
}

interface AIResponse {
  success: boolean;
  department: string;
  action: string;
  insight: string;
  confidence: number;
  timestamp: string;
  error?: string;
}

export const useInternalAI = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [insights, setInsights] = useState<AIResponse[]>([]);
  const { user } = useAuth();

  const generateInsight = useCallback(async (request: AIRequest): Promise<AIResponse | null> => {
    if (!user) {
      toast.error('Authentication required');
      return null;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('internal-ai-assistant', {
        body: {
          ...request,
          userId: user.id
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      const response: AIResponse = data;
      
      if (response.success) {
        setInsights(prev => [response, ...prev.slice(0, 9)]); // Keep last 10 insights
        toast.success(`AI insight generated for ${response.department}`);
        return response;
      } else {
        throw new Error(response.error || 'Failed to generate insight');
      }
    } catch (error: any) {
      console.error('AI insight generation error:', error);
      toast.error(error.message || 'Failed to generate AI insight');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Convenience methods for each department
  const analyzeSales = useCallback((action: string, data?: any, context?: string) => {
    return generateInsight({ department: 'sales', action, data, context });
  }, [generateInsight]);

  const analyzeSupport = useCallback((action: string, data?: any, context?: string) => {
    return generateInsight({ department: 'support', action, data, context });
  }, [generateInsight]);

  const analyzeFinance = useCallback((action: string, data?: any, context?: string) => {
    return generateInsight({ department: 'finance', action, data, context });
  }, [generateInsight]);

  const analyzeHR = useCallback((action: string, data?: any, context?: string) => {
    return generateInsight({ department: 'hr', action, data, context });
  }, [generateInsight]);

  const analyzeLegal = useCallback((action: string, data?: any, context?: string) => {
    return generateInsight({ department: 'legal', action, data, context });
  }, [generateInsight]);

  const analyzeExecutive = useCallback((action: string, data?: any, context?: string) => {
    return generateInsight({ department: 'executive', action, data, context });
  }, [generateInsight]);

  const clearInsights = useCallback(() => {
    setInsights([]);
  }, []);

  // Real-time streaming AI response
  const generateStreamingInsight = useCallback(async (
    request: AIRequest, 
    onChunk?: (chunk: string) => void
  ): Promise<AIResponse | null> => {
    if (!user) {
      toast.error('Authentication required');
      return null;
    }

    setIsLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('ai-streaming-assistant', {
        body: {
          ...request,
          userId: user.id,
          stream: true
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      // Handle streaming response
      if (onChunk && data.stream) {
        // Process streaming chunks
        data.chunks?.forEach((chunk: string) => onChunk(chunk));
      }

      const response: AIResponse = data;
      
      if (response.success) {
        setInsights(prev => [response, ...prev.slice(0, 9)]);
        toast.success(`AI insight generated for ${response.department}`);
        return response;
      } else {
        throw new Error(response.error || 'Failed to generate insight');
      }
    } catch (error: any) {
      console.error('Streaming AI error:', error);
      toast.error(error.message || 'Failed to generate streaming insight');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  // Subscribe to real-time AI insights
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel(`ai-insights-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'ai_insights',
          filter: `created_by=eq.${user.id}`
        },
        (payload) => {
          console.log('New AI insight:', payload);
          const newInsight = payload.new as AIResponse;
          setInsights(prev => [newInsight, ...prev.slice(0, 9)]);
          
          toast.success('New AI insight available', {
            description: newInsight.insight.substring(0, 100) + '...'
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    generateInsight,
    generateStreamingInsight,
    analyzeSales,
    analyzeSupport,
    analyzeFinance,
    analyzeHR,
    analyzeLegal,
    analyzeExecutive,
    clearInsights,
    insights,
    isLoading
  };
};