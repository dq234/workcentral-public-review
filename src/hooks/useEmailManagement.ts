import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface EmailMessage {
  id: string;
  subject: string;
  body_html?: string;
  body_text?: string;
  from_address: string;
  from_name?: string;
  to_addresses: string[];
  cc_addresses?: string[];
  bcc_addresses?: string[];
  is_read: boolean;
  is_starred: boolean;
  is_draft: boolean;
  is_sent: boolean;
  is_archived: boolean;
  sent_at?: string;
  received_at: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  labels: string[];
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface EmailTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  subject: string;
  body_html: string;
  body_text?: string;
  variables: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailContact {
  id: string;
  email_address: string;
  first_name?: string;
  last_name?: string;
  company?: string;
  phone?: string;
  tags: string[];
  notes?: string;
  unsubscribed: boolean;
  created_at: string;
  updated_at: string;
}

export interface EmailCampaign {
  id: string;
  name: string;
  description?: string;
  subject: string;
  content: string;
  recipient_count: number;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled';
  scheduled_at?: string;
  sent_at?: string;
  analytics: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface EmailAnalytics {
  totalSent: number;
  totalReceived: number;
  unreadCount: number;
  campaignsSent: number;
  templatesCount: number;
  contactsCount: number;
}

export const useEmailManagement = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [contacts, setContacts] = useState<EmailContact[]>([]);
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [analytics, setAnalytics] = useState<EmailAnalytics>({
    totalSent: 0,
    totalReceived: 0,
    unreadCount: 0,
    campaignsSent: 0,
    templatesCount: 0,
    contactsCount: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Email API helper
  const callEmailAPI = async (action: string, data?: any) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const response = await supabase.functions.invoke('email-management-api', {
        body: { action, data },
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });

      if (response.error) {
        console.error('Edge function error:', response.error);
        throw new Error(response.error.message || 'Failed to send a request to the Edge Function');
      }

      return response.data;
    } catch (error) {
      console.error('API call error:', error);
      throw new Error('Failed to send a request to the Edge Function');
    }
  };

  // Send email
  const sendEmail = async (emailData: {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
    from?: string;
  }) => {
    try {
      const result = await callEmailAPI('send_email', emailData);
      await refreshMessages();
      return result;
    } catch (err) {
      console.error('Error sending email:', err);
      throw err;
    }
  };

  // Send campaign
  const sendCampaign = async (campaignId: string, recipients: string[]) => {
    try {
      const result = await callEmailAPI('send_campaign', { campaignId, recipients });
      await refreshCampaigns();
      return result;
    } catch (err) {
      console.error('Error sending campaign:', err);
      throw err;
    }
  };

  // Create template
  const createTemplate = async (templateData: Omit<EmailTemplate, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const result = await callEmailAPI('create_template', templateData);
      await refreshTemplates();
      return result.template;
    } catch (err) {
      console.error('Error creating template:', err);
      throw err;
    }
  };

  // Add contact
  const addContact = async (contactData: Omit<EmailContact, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const result = await callEmailAPI('add_contact', contactData);
      await refreshContacts();
      return result.contact;
    } catch (err) {
      console.error('Error adding contact:', err);
      throw err;
    }
  };

  // Mark message as read
  const markAsRead = async (messageId: string) => {
    try {
      await callEmailAPI('mark_read', { messageId });
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, is_read: true } : msg
      ));
    } catch (err) {
      console.error('Error marking message as read:', err);
      throw err;
    }
  };

  // Delete message
  const deleteMessage = async (messageId: string) => {
    try {
      await callEmailAPI('delete_message', { messageId });
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
    } catch (err) {
      console.error('Error deleting message:', err);
      throw err;
    }
  };

  // Star/unstar message  
  const toggleStar = async (messageId: string) => {
    // Mock implementation since we don't have the exact table structure
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, is_starred: !msg.is_starred } : msg
    ));
  };

  // Archive message
  const archiveMessage = async (messageId: string) => {
    // Mock implementation since we don't have the exact table structure
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, is_archived: true } : msg
    ));
  };

  // Create campaign using existing schema
  const createCampaign = async (campaignData: Omit<EmailCampaign, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (!user) throw new Error('User not authenticated');

      // Use edge function to create campaigns
      const result = await callEmailAPI('create_campaign', campaignData);
      await refreshCampaigns();
      return result.campaign;
    } catch (err) {
      console.error('Error creating campaign:', err);
      throw err;
    }
  };

  // Refresh functions
  const refreshMessages = async () => {
    try {
      const result = await callEmailAPI('get_messages');
      setMessages(result.messages || []);
    } catch (err) {
      console.error('Error refreshing messages:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch messages');
    }
  };

  const refreshTemplates = async () => {
    try {
      const result = await callEmailAPI('get_templates');
      setTemplates(result.templates || []);
    } catch (err) {
      console.error('Error refreshing templates:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch templates');
    }
  };

  const refreshContacts = async () => {
    try {
      const result = await callEmailAPI('get_contacts');
      setContacts(result.contacts || []);
    } catch (err) {
      console.error('Error refreshing contacts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch contacts');
    }
  };

  const refreshCampaigns = async () => {
    try {
      if (!user) return;

      // Use edge function to bypass type issues
      const result = await callEmailAPI('get_campaigns');
      
      // Convert to our interface format
      const convertedCampaigns: EmailCampaign[] = (result.campaigns || []).map((item: any) => ({
        id: item.id,
        name: item.name,
        subject: item.subject,
        content: item.body_html || item.body_text || '',
        status: item.status as 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled',
        recipient_count: item.recipient_count || 0,
        sent_at: item.sent_at,
        scheduled_at: item.scheduled_at,
        created_at: item.created_at,
        updated_at: item.updated_at,
        analytics: item.analytics || {}
      }));

      setCampaigns(convertedCampaigns);
    } catch (err) {
      console.error('Error refreshing campaigns:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch campaigns');
    }
  };

  const refreshAnalytics = async () => {
    try {
      const result = await callEmailAPI('get_analytics');
      setAnalytics(result.analytics);
    } catch (err) {
      console.error('Error refreshing analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    }
  };

  // Initialize data
  useEffect(() => {
    if (user) {
      const loadData = async () => {
        setIsLoading(true);
        setError(null);

        try {
          await Promise.all([
            refreshMessages(),
            refreshTemplates(),
            refreshContacts(),
            refreshCampaigns(),
            refreshAnalytics()
          ]);
        } catch (err) {
          console.error('Error loading email data:', err);
          setError('Failed to load email data');
        } finally {
          setIsLoading(false);
        }
      };

      loadData();
    }
  }, [user]);

  return {
    // Data
    messages,
    templates,
    contacts,
    campaigns,
    analytics,
    isLoading,
    error,

    // Actions
    sendEmail,
    sendCampaign,
    createTemplate,
    addContact,
    createCampaign,
    markAsRead,
    deleteMessage,
    toggleStar,
    archiveMessage,

    // Refresh functions
    refreshMessages,
    refreshTemplates,
    refreshContacts,
    refreshCampaigns,
    refreshAnalytics,
    refresh: async () => {
      await Promise.all([
        refreshMessages(),
        refreshTemplates(),
        refreshContacts(),
        refreshCampaigns(),
        refreshAnalytics()
      ]);
    }
  };
};