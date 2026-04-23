import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { useToast } from '@/hooks/use-toast';

// Simplified interfaces that match the actual database schema
interface SupportTicket {
  id: string;
  workspace_id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  assigned_to?: string;
  customer_id?: string;
  created_at: string;
  updated_at: string;
}

interface ChatSession {
  id: string;
  visitor_id: string;
  status: 'active' | 'waiting' | 'ended';
  started_at: string;
  ended_at?: string;
  assigned_agent_id?: string;
  needs_human_agent: boolean;
  human_agent_notes?: string;
  metadata?: any;
  created_at: string;
}

interface SupportMetrics {
  total_tickets: number;
  open_tickets: number;
  resolved_tickets: number;
  pending_tickets: number;
  active_chat_sessions: number;
  average_response_time: number;
  avg_response_time: number; // Alias for compatibility
  avg_resolution_time: number;
  customer_satisfaction: number;
  resolution_rate: number;
  first_response_time: number;
  tickets_by_priority: { [key: string]: number };
  tickets_by_status: { [key: string]: number };
}

export const useComprehensiveSupport = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const { toast } = useToast();
  
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [metrics, setMetrics] = useState<SupportMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch all support data
  const fetchSupportData = async () => {
    if (!activeWorkspaceId) return;

    try {
      setLoading(true);
      setError(null);

      const [ticketsRes, chatSessionsRes] = await Promise.all([
        supabase
          .from('support_tickets')
          .select('*')
          .eq('workspace_id', activeWorkspaceId)
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('chat_sessions')
          .select('*')
          .eq('needs_human_agent', true)
          .order('started_at', { ascending: false })
          .limit(50)
      ]);

      if (ticketsRes.error) throw ticketsRes.error;
      if (chatSessionsRes.error) throw chatSessionsRes.error;

      const ticketsData = ticketsRes.data || [];
      const chatData = chatSessionsRes.data || [];

      // Transform tickets to include required title field
      const transformedTickets: SupportTicket[] = ticketsData.map((ticket: any) => ({
        id: ticket.id,
        workspace_id: ticket.workspace_id,
        title: ticket.title || ticket.subject || `Ticket #${ticket.id.slice(0, 8)}`,
        description: ticket.description,
        status: ticket.status,
        priority: ticket.priority,
        category: ticket.category,
        assigned_to: ticket.assigned_to,
        customer_id: ticket.customer_id,
        created_at: ticket.created_at,
        updated_at: ticket.updated_at
      }));

      // Transform chat sessions to ensure proper status type
      const transformedChatSessions: ChatSession[] = chatData.map((session: any) => ({
        id: session.id,
        visitor_id: session.visitor_id,
        status: (session.status === 'active' || session.status === 'waiting' || session.status === 'ended') 
          ? session.status 
          : 'waiting',
        started_at: session.started_at,
        ended_at: session.ended_at,
        assigned_agent_id: session.assigned_agent_id,
        needs_human_agent: session.needs_human_agent,
        human_agent_notes: session.human_agent_notes,
        metadata: session.metadata,
        created_at: session.created_at
      }));

      setTickets(transformedTickets);
      setChatSessions(transformedChatSessions);

      // Calculate metrics
      calculateMetrics(transformedTickets, transformedChatSessions);

    } catch (err) {
      console.error('Error fetching support data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch support data');
      toast({
        title: "Error",
        description: "Failed to fetch support data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate support metrics
  const calculateMetrics = (tickets: SupportTicket[], chatSessions: ChatSession[]) => {
    const totalTickets = tickets.length;
    const openTickets = tickets.filter(t => t.status === 'open').length;
    const resolvedTickets = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
    const pendingTickets = tickets.filter(t => t.status === 'pending').length;
    
    const activeChatSessions = chatSessions.filter(s => s.status === 'active').length;
    
    // Calculate priority and status distribution
    const priorityCounts = tickets.reduce((acc, ticket) => {
      acc[ticket.priority] = (acc[ticket.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const statusCounts = tickets.reduce((acc, ticket) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    setMetrics({
      total_tickets: totalTickets,
      open_tickets: openTickets,
      resolved_tickets: resolvedTickets,
      pending_tickets: pendingTickets,
      active_chat_sessions: activeChatSessions,
      average_response_time: 4.2, // Mock data
      avg_response_time: 4.2, // Alias for compatibility
      avg_resolution_time: 2.8, // Mock data
      customer_satisfaction: 8.5, // Mock data
      resolution_rate: totalTickets > 0 ? (resolvedTickets / totalTickets) * 100 : 0,
      first_response_time: 15, // Mock data in minutes
      tickets_by_priority: priorityCounts,
      tickets_by_status: statusCounts
    });
  };

  // Ticket management
  const createTicket = async (ticketData: Partial<SupportTicket>) => {
    if (!activeWorkspaceId) return;

    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .insert({
          workspace_id: activeWorkspaceId,
          title: ticketData.title || '',
          description: ticketData.description || '',
          status: 'open',
          priority: ticketData.priority || 'medium',
          category: ticketData.category || 'general',
          assigned_to: ticketData.assigned_to,
          customer_id: ticketData.customer_id,
          subject: ticketData.title || '', // Map title to subject for database compatibility
          ticket_number: `T-${Date.now()}`, // Generate ticket number
          user_id: ticketData.customer_id // Map customer_id to user_id for database compatibility
        })
        .select()
        .single();

      if (error) throw error;

      // Transform the response back to our interface
      const transformedTicket: SupportTicket = {
        id: data.id,
        workspace_id: data.workspace_id,
        title: data.subject || 'Untitled Ticket',
        description: data.description,
        status: data.status,
        priority: data.priority,
        category: data.category,
        assigned_to: data.assigned_to,
        customer_id: data.user_id,
        created_at: data.created_at,
        updated_at: data.updated_at
      };

      setTickets(prev => [transformedTicket, ...prev]);
      toast({
        title: "Success",
        description: "Support ticket created successfully"
      });

      return transformedTicket;
    } catch (err) {
      console.error('Error creating ticket:', err);
      toast({
        title: "Error",
        description: "Failed to create support ticket",
        variant: "destructive"
      });
      throw err;
    }
  };

  const updateTicket = async (id: string, updates: Partial<SupportTicket>) => {
    try {
      const { data, error } = await supabase
        .from('support_tickets')
        .update({
          ...updates,
          subject: updates.title, // Map title to subject for database compatibility
          user_id: updates.customer_id // Map customer_id to user_id for database compatibility
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Transform the response back to our interface
      const transformedTicket: SupportTicket = {
        id: data.id,
        workspace_id: data.workspace_id,
        title: data.subject || 'Untitled Ticket',
        description: data.description,
        status: data.status,
        priority: data.priority,
        category: data.category,
        assigned_to: data.assigned_to,
        customer_id: data.user_id,
        created_at: data.created_at,
        updated_at: data.updated_at
      };

      setTickets(prev => prev.map(ticket => ticket.id === id ? transformedTicket : ticket));
      toast({
        title: "Success",
        description: "Support ticket updated successfully"
      });

      return transformedTicket;
    } catch (err) {
      console.error('Error updating ticket:', err);
      toast({
        title: "Error",
        description: "Failed to update support ticket",
        variant: "destructive"
      });
      throw err;
    }
  };

  // Chat session management
  const updateChatSession = async (sessionId: string, updates: Partial<ChatSession>) => {
    try {
      const { data, error } = await supabase
        .from('chat_sessions')
        .update(updates)
        .eq('id', sessionId)
        .select()
        .single();

      if (error) throw error;

      // Transform the response
      const transformedSession: ChatSession = {
        id: data.id,
        visitor_id: data.visitor_id,
        status: (data.status === 'active' || data.status === 'waiting' || data.status === 'ended') 
          ? data.status 
          : 'waiting',
        started_at: data.started_at,
        ended_at: data.ended_at,
        assigned_agent_id: data.assigned_agent_id,
        needs_human_agent: data.needs_human_agent,
        human_agent_notes: data.human_agent_notes,
        metadata: data.metadata,
        created_at: data.created_at
      };

      setChatSessions(prev => prev.map(session => session.id === sessionId ? transformedSession : session));
      toast({
        title: "Success",
        description: "Chat session updated successfully"
      });

      return transformedSession;
    } catch (err) {
      console.error('Error updating chat session:', err);
      toast({
        title: "Error",
        description: "Failed to update chat session",
        variant: "destructive"
      });
      throw err;
    }
  };

  // Additional helper methods for compatibility
  const assignTicket = async (ticketId: string, agentId: string) => {
    return updateTicket(ticketId, { assigned_to: agentId });
  };

  const resolveTicket = async (ticketId: string) => {
    return updateTicket(ticketId, { status: 'resolved' });
  };

  const assignChatSession = async (sessionId: string, agentId: string) => {
    return updateChatSession(sessionId, { assigned_agent_id: agentId });
  };

  const endChatSession = async (sessionId: string) => {
    return updateChatSession(sessionId, { status: 'ended', ended_at: new Date().toISOString() });
  };

  useEffect(() => {
    fetchSupportData();
  }, [activeWorkspaceId]);

  // Helper functions
  const getActiveTickets = () => {
    return tickets.filter(ticket => ticket.status !== 'closed' && ticket.status !== 'resolved');
  };

  return {
    // Data
    tickets,
    chatSessions,
    metrics,
    loading,
    error,

    // Actions
    fetchSupportData,
    createTicket,
    updateTicket,
    updateChatSession,
    assignTicket,
    resolveTicket,
    assignChatSession,
    endChatSession,

    // Helper functions
    getActiveTickets
  };
};