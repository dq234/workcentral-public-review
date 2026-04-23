import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface WhatsAppConversation {
  id: string;
  phoneNumber: string;
  lastMessage: string;
  salesStage: string;
  leadScore: number;
  status: 'active' | 'closed' | 'waiting';
  created_at: string;
  metadata?: any;
}

interface WhatsAppAnalytics {
  activeConversations: number;
  qualifiedLeads: number;
  revenuePipeline: number;
  avgResponseTime: number;
  conversionRate: number;
  totalMessages: number;
}

export const useWhatsAppSales = () => {
  const [conversations, setConversations] = useState<WhatsAppConversation[]>([]);
  const [analytics, setAnalytics] = useState<WhatsAppAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchConversations = useCallback(async () => {
    try {
      const { data: sessions, error: sessionsError } = await supabase
        .from('whatsapp_sessions')
        .select(`
          id,
          phone,
          status,
          context,
          created_at
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(50);

      if (sessionsError) throw sessionsError;

      const formattedConversations: WhatsAppConversation[] = sessions?.map(session => {
        return {
          id: session.id,
          phoneNumber: session.phone || '',
          lastMessage: 'Recent conversation',
          salesStage: (session.context as any)?.sales_stage || 'discovery',
          leadScore: (session.context as any)?.lead_score || 0,
          status: (session.status as 'active' | 'closed' | 'waiting') || 'active',
          created_at: session.created_at,
          metadata: session.context
        };
      }) || [];

      setConversations(formattedConversations);
    } catch (error) {
      console.error('Error fetching WhatsApp conversations:', error);
      setError(error instanceof Error ? error.message : 'Failed to fetch conversations');
    }
  }, []);

  const fetchAnalytics = useCallback(async () => {
    try {
      // Get active conversations count
      const { count: activeCount } = await supabase
        .from('whatsapp_sessions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'active');

      // Get qualified leads (score > 70)
      const { data: qualifiedSessions } = await supabase
        .from('whatsapp_sessions')
        .select('ai_context')
        .gte('ai_context->lead_score', 70);

      // Get total messages for response time calculation
      const { data: recentMessages } = await supabase
        .from('whatsapp_messages')
        .select('created_at, direction')
        .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        .order('created_at', { ascending: true });

      // Calculate average response time
      let totalResponseTime = 0;
      let responseCount = 0;
      
      if (recentMessages && recentMessages.length > 1) {
        for (let i = 1; i < recentMessages.length; i++) {
          if (recentMessages[i-1].direction === 'inbound' && recentMessages[i].direction === 'outbound') {
            const timeDiff = new Date(recentMessages[i].created_at).getTime() - 
                            new Date(recentMessages[i-1].created_at).getTime();
            totalResponseTime += timeDiff;
            responseCount++;
          }
        }
      }

      const avgResponseTime = responseCount > 0 ? Math.round(totalResponseTime / responseCount / 1000) : 0;

      // Calculate revenue pipeline (mock calculation)
      const revenuePipeline = (qualifiedSessions?.length || 0) * 5000; // Average deal size

      const analyticsData: WhatsAppAnalytics = {
        activeConversations: activeCount || 0,
        qualifiedLeads: qualifiedSessions?.length || 0,
        revenuePipeline,
        avgResponseTime,
        conversionRate: 0.15, // 15% conversion rate (mock)
        totalMessages: recentMessages?.length || 0
      };

      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching WhatsApp analytics:', error);
    }
  }, []);

  const sendMessage = useCallback(async (phoneNumber: string, message: string, salesContext?: any) => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase.functions.invoke('whatsapp-sales-automation', {
        body: {
          phoneNumber,
          message,
          salesContext
        }
      });

      if (error) throw error;

      // Refresh conversations after sending message
      await fetchConversations();
      
      toast.success('Message sent successfully');
      return data;
    } catch (error) {
      console.error('Error sending WhatsApp message:', error);
      toast.error('Failed to send message');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [fetchConversations]);

  const escalateToHuman = useCallback(async (sessionId: string, reason?: string) => {
    try {
      const { error } = await supabase
        .from('whatsapp_sessions')
        .update({
          context: {
            escalated_to_human: true,
            escalation_reason: reason,
            escalation_time: new Date().toISOString()
          }
        })
        .eq('id', sessionId);

      if (error) throw error;

      toast.success('Conversation escalated to human agent');
      await fetchConversations();
    } catch (error) {
      console.error('Error escalating conversation:', error);
      toast.error('Failed to escalate conversation');
    }
  }, [fetchConversations]);

  const updateSalesStage = useCallback(async (sessionId: string, stage: string) => {
    try {
      const { error } = await supabase
        .from('whatsapp_sessions')
        .update({
          context: {
            sales_stage: stage,
            stage_updated_at: new Date().toISOString()
          }
        })
        .eq('id', sessionId);

      if (error) throw error;

      toast.success('Sales stage updated');
      await fetchConversations();
    } catch (error) {
      console.error('Error updating sales stage:', error);
      toast.error('Failed to update sales stage');
    }
  }, [fetchConversations]);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await Promise.all([
        fetchConversations(),
        fetchAnalytics()
      ]);
      setIsLoading(false);
    };

    loadData();

    // Set up real-time subscriptions
    const conversationsSubscription = supabase
      .channel('whatsapp_sessions_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'whatsapp_sessions'
      }, () => {
        fetchConversations();
        fetchAnalytics();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(conversationsSubscription);
    };
  }, [fetchConversations, fetchAnalytics]);

  return {
    conversations,
    analytics,
    isLoading,
    error,
    sendMessage,
    escalateToHuman,
    updateSalesStage,
    refreshData: () => Promise.all([fetchConversations(), fetchAnalytics()])
  };
};