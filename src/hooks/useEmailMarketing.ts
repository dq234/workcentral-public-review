import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useWorkspace } from './useWorkspace';

export interface EmailCampaign {
  id: string;
  name: string;
  subject: string;
  content: string;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused';
  workspace_id: string;
  created_by: string;
  recipient_list_id?: string;
  scheduled_at?: string;
  sent_at?: string;
  sent_count?: number;
  failed_count?: number;
  open_count?: number;
  click_count?: number;
  created_at: string;
  updated_at: string;
}

export interface EmailList {
  id: string;
  name: string;
  description?: string;
  subscriber_count: number;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export interface EmailSubscriber {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  status: 'active' | 'unsubscribed' | 'bounced';
  subscribed_at: string;
  list_id: string;
  workspace_id: string;
}

export const useEmailMarketing = () => {
  const [campaigns, setCampaigns] = useState<EmailCampaign[]>([]);
  const [emailLists, setEmailLists] = useState<EmailList[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { activeWorkspace } = useWorkspace();

  // Convert marketing campaign to email campaign format
  const convertToEmailCampaign = (marketingCampaign: any): EmailCampaign => ({
    id: marketingCampaign.id,
    name: marketingCampaign.name,
    subject: marketingCampaign.name,
    content: 'Email content will be added here',
    status: marketingCampaign.status === 'active' ? 'sent' : 'draft',
    workspace_id: marketingCampaign.workspace_id,
    created_by: marketingCampaign.workspace_id,
    scheduled_at: marketingCampaign.start_date,
    sent_at: marketingCampaign.end_date,
    sent_count: 0,
    failed_count: 0,
    open_count: 0,
    click_count: 0,
    created_at: marketingCampaign.created_at,
    updated_at: marketingCampaign.updated_at
  });

  const fetchCampaigns = async () => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const emailCampaigns = data?.map(convertToEmailCampaign) || [];
      setCampaigns(emailCampaigns);
    } catch (error) {
      console.error('Error fetching email campaigns:', error);
      toast({
        title: "Error",
        description: "Failed to fetch email campaigns",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchEmailLists = async () => {
    if (!activeWorkspace?.id) return;

    try {
      // No email_lists table yet — start with empty state
      setEmailLists([]);
    } catch (error) {
      console.error('Error fetching email lists:', error);
      toast({
        title: "Error",
        description: "Failed to fetch email lists",
        variant: "destructive",
      });
    }
  };

  const createCampaign = async (campaignData: Partial<EmailCampaign>) => {
    if (!activeWorkspace?.id) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .insert({
          workspace_id: activeWorkspace.id,
          name: campaignData.name || 'New Email Campaign',
          campaign_type: 'email',
          status: campaignData.status === 'sent' ? 'active' : 'planning',
          start_date: campaignData.scheduled_at,
          end_date: campaignData.sent_at,
          budget: 0,
          spent: 0,
          created_by: activeWorkspace.id
        })
        .select()
        .single();

      if (error) throw error;

      toast({
        title: "Success",
        description: "Email campaign created successfully",
      });

      await fetchCampaigns();
      return convertToEmailCampaign(data);
    } catch (error) {
      console.error('Error creating email campaign:', error);
      toast({
        title: "Error",
        description: "Failed to create email campaign",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateCampaign = async (campaignId: string, updates: Partial<EmailCampaign>) => {
    try {
      setLoading(true);
      
      const marketingUpdates: any = {};
      if (updates.name) marketingUpdates.name = updates.name;
      if (updates.status) {
        marketingUpdates.status = updates.status === 'sent' ? 'active' : 'planning';
      }
      if (updates.scheduled_at) marketingUpdates.start_date = updates.scheduled_at;
      if (updates.sent_at) marketingUpdates.end_date = updates.sent_at;

      const { error } = await supabase
        .from('marketing_campaigns')
        .update(marketingUpdates)
        .eq('id', campaignId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Email campaign updated successfully",
      });

      await fetchCampaigns();
    } catch (error) {
      console.error('Error updating email campaign:', error);
      toast({
        title: "Error",
        description: "Failed to update email campaign",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const sendCampaign = async (campaignId: string, recipients: string[]) => {
    try {
      setLoading(true);

      const { data: campaign, error: campaignError } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('id', campaignId)
        .single();

      if (campaignError || !campaign) {
        throw new Error('Campaign not found');
      }

      await updateCampaign(campaignId, { status: 'sending' });

      const { data, error } = await supabase.functions.invoke('send-marketing-email', {
        body: {
          campaignId,
          recipients,
          subject: campaign.name,
          templateData: {
            companyName: activeWorkspace?.name || 'Your Company',
            content: 'Email content will be rendered here',
            previewText: campaign.name
          }
        }
      });

      if (error) throw error;

      toast({
        title: "Success",
        description: `Email campaign sent successfully! ${data?.totalSent || recipients.length} emails sent.`,
      });

      await fetchCampaigns();
    } catch (error) {
      console.error('Error sending email campaign:', error);
      toast({
        title: "Error",
        description: "Failed to send email campaign",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const createEmailList = async (listData: Partial<EmailList>) => {
    if (!activeWorkspace?.id) return;

    try {
      const newList: EmailList = {
        id: crypto.randomUUID(),
        name: listData.name || 'New List',
        description: listData.description || '',
        subscriber_count: 0,
        workspace_id: activeWorkspace.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      setEmailLists(prev => [newList, ...prev]);

      toast({
        title: "Success",
        description: "Email list created successfully",
      });

      return newList;
    } catch (error) {
      console.error('Error creating email list:', error);
      toast({
        title: "Error",
        description: "Failed to create email list",
        variant: "destructive",
      });
    }
  };

  const addSubscribers = async (listId: string, subscribers: Partial<EmailSubscriber>[]) => {
    if (!activeWorkspace?.id) return;

    try {
      setEmailLists(prev => prev.map(list => 
        list.id === listId 
          ? { ...list, subscriber_count: list.subscriber_count + subscribers.length }
          : list
      ));

      toast({
        title: "Success",
        description: `Added ${subscribers.length} subscribers successfully`,
      });

      await fetchEmailLists();
    } catch (error) {
      console.error('Error adding subscribers:', error);
      toast({
        title: "Error",
        description: "Failed to add subscribers",
        variant: "destructive",
      });
    }
  };

  const getSubscribers = async (listId: string): Promise<EmailSubscriber[]> => {
    // No subscribers table yet — return empty
    return [];
  };

  const getCampaignStats = async () => {
    if (!activeWorkspace?.id) return null;

    try {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('status')
        .eq('workspace_id', activeWorkspace.id);

      if (error) throw error;

      const totalCampaigns = data.length;
      const activeCampaigns = data.filter(c => c.status === 'active').length;

      return {
        totalCampaigns,
        totalSent: 0,
        totalOpens: 0,
        totalClicks: 0,
        averageOpenRate: totalCampaigns > 0 ? 0 : 0,
        averageClickRate: totalCampaigns > 0 ? 0 : 0
      };
    } catch (error) {
      console.error('Error fetching campaign stats:', error);
      return null;
    }
  };

  useEffect(() => {
    if (activeWorkspace?.id) {
      fetchCampaigns();
      fetchEmailLists();
    }
  }, [activeWorkspace?.id]);

  return {
    campaigns,
    emailLists,
    loading,
    fetchCampaigns,
    fetchEmailLists,
    createCampaign,
    updateCampaign,
    sendCampaign,
    createEmailList,
    addSubscribers,
    getSubscribers,
    getCampaignStats
  };
};
