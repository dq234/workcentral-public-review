
import { supabase } from '@/integrations/supabase/client';

export interface WebhookConfig {
  url: string;
  secret: string;
  events: string[];
  headers?: Record<string, string>;
  timeout?: number;
  retryAttempts?: number;
}

export interface AnalyticsEvent {
  id: string;
  event_type: string;
  event_data: Record<string, any>;
  session_id?: string;
  workspace_id?: string;
  company_id?: string;
  created_at: string;
}

class EnterpriseIntegrationService {
  // CRM Integration
  async syncContactToCRM(contactData: any) {
    try {
      const { data, error } = await supabase
        .from('contacts')
        .insert({
          name: contactData.name,
          email: contactData.email,
          company: contactData.company,
          phone: contactData.phone,
          status: contactData.status,
          user_id: 'system-integration'
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('CRM sync failed:', error);
      throw error;
    }
  }

  async getCRMContacts(userId: string) {
    try {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Failed to fetch CRM contacts:', error);
      throw error;
    }
  }

  // Helpdesk Integration
  async createTicket(ticketData: any) {
    try {
      const { data, error } = await supabase
        .from('helpdesk_tickets')
        .insert({
          subject: ticketData.subject,
          description: ticketData.description,
          priority: ticketData.priority || 'medium',
          status: 'open',
          user_id: ticketData.user_id
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Ticket creation failed:', error);
      throw error;
    }
  }

  async getTickets(userId: string) {
    try {
      const { data, error } = await supabase
        .from('helpdesk_tickets')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Failed to fetch tickets:', error);
      throw error;
    }
  }

  // Analytics Integration
  async trackEvent(eventData: Omit<AnalyticsEvent, 'id' | 'created_at'>) {
    try {
      const { data, error } = await supabase
        .from('analytics_events')
        .insert({
          event_type: eventData.event_type,
          event_data: eventData.event_data,
          session_id: eventData.session_id,
          workspace_id: eventData.workspace_id,
          company_id: eventData.company_id
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Event tracking failed:', error);
      throw error;
    }
  }

  async getAnalyticsEvents(filters: any = {}) {
    try {
      let query = supabase
        .from('analytics_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (filters.event_type) {
        query = query.eq('event_type', filters.event_type);
      }

      if (filters.workspace_id) {
        query = query.eq('workspace_id', filters.workspace_id);
      }

      const { data, error } = await query;
      if (error) throw error;

      // Transform the data to match our interface
      const events: AnalyticsEvent[] = (data || []).map(item => ({
        id: item.id,
        event_type: item.event_type,
        event_data: typeof item.event_data === 'string' 
          ? JSON.parse(item.event_data) 
          : item.event_data as Record<string, any>,
        session_id: item.session_id,
        workspace_id: item.workspace_id,
        company_id: item.company_id,
        created_at: item.created_at
      }));

      return events;
    } catch (error) {
      console.error('Failed to fetch analytics events:', error);
      throw error;
    }
  }

  // Webhook Management
  async registerWebhook(config: WebhookConfig) {
    try {
      const webhookId = Math.random().toString(36).substr(2, 9);
      
      // Store webhook configuration in audit logs for now
      const { data, error } = await supabase
        .from('audit_logs')
        .insert({
          action: 'webhook_registered',
          resource_type: 'webhook',
          resource_id: webhookId,
          details: config as any,
          severity: 'low'
        });

      if (error) throw error;
      
      return { id: webhookId, ...config };
    } catch (error) {
      console.error('Webhook registration failed:', error);
      throw error;
    }
  }

  async getWebhooks() {
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('action', 'webhook_registered')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return (data || []).map(log => ({
        id: log.resource_id,
        ...(typeof log.details === 'object' ? log.details : {})
      }));
    } catch (error) {
      console.error('Failed to fetch webhooks:', error);
      throw error;
    }
  }

  async triggerWebhook(webhookId: string, payload: any) {
    try {
      // In a real implementation, you would fetch the webhook config
      // and make an HTTP request to the configured URL
      
      // For now, we'll just log the webhook trigger
      const { data, error } = await supabase
        .from('audit_logs')
        .insert({
          action: 'webhook_triggered',
          resource_type: 'webhook',
          resource_id: webhookId,
          details: { payload } as any,
          severity: 'low'
        });

      if (error) throw error;
      return { success: true, triggered_at: new Date().toISOString() };
    } catch (error) {
      console.error('Webhook trigger failed:', error);
      throw error;
    }
  }

  // Load Balancing & Performance
  async getSystemHealth() {
    return {
      status: 'healthy',
      uptime: 0,
      memory_usage: 0,
      cpu_usage: 0,
      active_connections: 0,
      response_time: 0
    };
  }

  async balanceLoad(requests: any[]) {
    // Simulate load balancing logic
    const servers = ['server-1', 'server-2', 'server-3'];
    return requests.map((request, index) => ({
      ...request,
      assigned_server: servers[index % servers.length],
      priority: request.priority || 'normal'
    }));
  }

  // API Rate Limiting
  async checkRateLimit(userId: string, endpoint: string) {
    try {
      const now = new Date();
      const windowStart = new Date(now.getTime() - 60000); // 1 minute window

      const { data, error } = await supabase
        .from('api_rate_limits')
        .select('request_count')
        .eq('user_id', userId)
        .eq('endpoint', endpoint)
        .gte('window_start', windowStart.toISOString());

      if (error) throw error;

      const totalRequests = data?.reduce((sum, record) => sum + record.request_count, 0) || 0;
      const limit = 100; // requests per minute

      return {
        allowed: totalRequests < limit,
        remaining: Math.max(0, limit - totalRequests),
        reset_time: new Date(now.getTime() + 60000).toISOString()
      };
    } catch (error) {
      console.error('Rate limit check failed:', error);
      return { allowed: true, remaining: 100, reset_time: new Date().toISOString() };
    }
  }

  // External API Integration
  async callExternalAPI(url: string, options: any = {}) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), options.timeout || 10000);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('External API call failed:', error);
      throw error;
    }
  }

  // Data Synchronization
  async syncData(source: string, destination: string, data: any) {
    try {
      // Log the sync operation
      const { error } = await supabase
        .from('audit_logs')
        .insert({
          action: 'data_sync',
          resource_type: 'integration',
          details: { source, destination, record_count: Array.isArray(data) ? data.length : 1 } as any,
          severity: 'low'
        });

      if (error) throw error;

      return {
        success: true,
        synced_at: new Date().toISOString(),
        records_processed: Array.isArray(data) ? data.length : 1
      };
    } catch (error) {
      console.error('Data sync failed:', error);
      throw error;
    }
  }
}

export const enterpriseIntegrationService = new EnterpriseIntegrationService();
