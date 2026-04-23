
import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface AIResponse {
  success: boolean;
  result?: string;
  module?: string;
  action?: string;
  error?: string;
}

interface AIRequest {
  module: 'sales' | 'support' | 'finance' | 'hr' | 'legal' | 'executive';
  action: string;
  data?: any;
  context?: string;
}

export const useAI = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callAI = useCallback(async (request: AIRequest): Promise<AIResponse | null> => {
    setLoading(true);
    setError(null);

    try {
      console.log('Calling AI with request:', request);
      
      const { data: result, error } = await supabase.functions.invoke('internal-ai-assistant', {
        body: request
      });

      if (error) {
        console.error('AI function error:', error);
        throw error;
      }

      console.log('AI response:', result);
      
      if (!result.success) {
        throw new Error(result.error || 'AI request failed');
      }

      toast.success('AI analysis complete', {
        description: `Generated insights for ${request.module} ${request.action}`
      });

      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'AI request failed';
      setError(errorMessage);
      console.error('AI request error:', err);
      
      toast.error('AI Request Failed', {
        description: errorMessage
      });
      
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Convenience methods for specific modules
  const analyzeLead = useCallback(async (leadData: any) => {
    return callAI({
      module: 'sales',
      action: 'lead_analysis',
      data: leadData,
      context: 'recent_leads'
    });
  }, [callAI]);

  const analyzeTicket = useCallback(async (ticketData: any) => {
    return callAI({
      module: 'support',
      action: 'ticket_analysis',
      data: ticketData,
      context: 'open_tickets'
    });
  }, [callAI]);

  const analyzeExpense = useCallback(async (expenseData: any) => {
    return callAI({
      module: 'finance',
      action: 'expense_analysis',
      data: expenseData
    });
  }, [callAI]);

  const analyzeLeave = useCallback(async (leaveData: any) => {
    return callAI({
      module: 'hr',
      action: 'leave_planning',
      data: leaveData
    });
  }, [callAI]);

  const analyzeContract = useCallback(async (contractData: any) => {
    return callAI({
      module: 'legal',
      action: 'contract_analysis',
      data: contractData
    });
  }, [callAI]);

  const analyzeKPI = useCallback(async (kpiData: any) => {
    return callAI({
      module: 'executive',
      action: 'kpi_analysis',
      data: kpiData
    });
  }, [callAI]);

  return {
    callAI,
    analyzeLead,
    analyzeTicket,
    analyzeExpense,
    analyzeLeave,
    analyzeContract,
    analyzeKPI,
    loading,
    error
  };
};
