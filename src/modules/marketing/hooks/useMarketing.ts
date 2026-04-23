import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface MarketingCampaign {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  campaign_type: string;
  status: string;
  start_date: string | null;
  end_date: string | null;
  budget: number | null;
  spent_amount: number | null;
  target_audience_size: number | null;
  automation_config: any;
  campaign_data: any;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface MarketingLead {
  id: string;
  workspace_id: string;
  campaign_id: string | null;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  source: string;
  status: string;
  score: number;
  tags: any;
  notes: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
}

export interface MarketingContent {
  id: string;
  workspace_id: string;
  campaign_id: string | null;
  title: string;
  content_type: string;
  subject: string | null;
  body: string | null;
  design_data: any;
  status: string;
  published_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export const useMarketing = () => {
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [leads, setLeads] = useState<MarketingLead[]>([]);
  const [content, setContent] = useState<MarketingContent[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchMarketingData();
    
    // Set up real-time subscriptions
    const campaignsChannel = supabase
      .channel('marketing_campaigns_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketing_campaigns' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setCampaigns(prev => [payload.new as MarketingCampaign, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setCampaigns(prev => prev.map(c => c.id === payload.new.id ? payload.new as MarketingCampaign : c));
        } else if (payload.eventType === 'DELETE') {
          setCampaigns(prev => prev.filter(c => c.id !== payload.old.id));
        }
      })
      .subscribe();

    const leadsChannel = supabase
      .channel('marketing_leads_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'marketing_leads' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setLeads(prev => [payload.new as MarketingLead, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setLeads(prev => prev.map(l => l.id === payload.new.id ? payload.new as MarketingLead : l));
        } else if (payload.eventType === 'DELETE') {
          setLeads(prev => prev.filter(l => l.id !== payload.old.id));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(campaignsChannel);
      supabase.removeChannel(leadsChannel);
    };
  }, []);

  const fetchMarketingData = async () => {
    try {
      setLoading(true);
      
      // Fetch real data from database
      const [campaignsRes, leadsRes, contentRes] = await Promise.all([
        supabase.from('marketing_campaigns').select('*').order('created_at', { ascending: false }),
        supabase.from('marketing_leads').select('*').order('created_at', { ascending: false }),
        supabase.from('marketing_content').select('*').order('created_at', { ascending: false })
      ]);

      if (campaignsRes.error) throw campaignsRes.error;
      if (leadsRes.error) throw leadsRes.error;
      if (contentRes.error) throw contentRes.error;

      // Use real data only — no mock fallbacks
      const mappedCampaigns = (campaignsRes.data || []).map(c => ({
        id: c.id,
        workspace_id: c.workspace_id,
        title: c.name || '',
        description: c.description,
        campaign_type: c.campaign_type,
        status: c.status,
        start_date: c.start_date,
        end_date: c.end_date,
        budget: c.budget,
        spent_amount: c.spent_amount,
        target_audience_size: c.target_audience_size,
        automation_config: c.automation_config,
        campaign_data: c.campaign_data,
        created_by: c.created_by,
        created_at: c.created_at,
        updated_at: c.updated_at
      } as MarketingCampaign));

      setCampaigns(mappedCampaigns);
      setLeads(leadsRes.data || []);
      setContent(contentRes.data || []);
    } catch (error) {
      console.error('Error fetching marketing data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch marketing data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const createCampaign = async (campaignData: Partial<MarketingCampaign>) => {
    try {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .insert({
          name: campaignData.title || '',
          description: campaignData.description || null,
          campaign_type: campaignData.campaign_type || 'email',
          status: campaignData.status || 'draft',
          start_date: campaignData.start_date || null,
          end_date: campaignData.end_date || null,
          budget: campaignData.budget || 0,
          spent_amount: 0,
          target_audience_size: campaignData.target_audience_size || null,
          automation_config: campaignData.automation_config || {},
          campaign_data: campaignData.campaign_data || {},
          created_by: (await supabase.auth.getUser()).data.user?.id || '',
          workspace_id: campaignData.workspace_id || 'default-workspace'
        })
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Campaign created successfully",
      });
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast({
        title: "Error",
        description: "Failed to create campaign",
        variant: "destructive"
      });
    }
  };

  const createLead = async (leadData: Partial<MarketingLead>) => {
    try {
      const { data, error } = await supabase
        .from('marketing_leads')
        .insert({
          campaign_id: leadData.campaign_id || null,
          first_name: leadData.first_name || '',
          last_name: leadData.last_name || '',
          email: leadData.email || '',
          phone: leadData.phone || null,
          company: leadData.company || null,
          source: leadData.source || 'organic',
          status: leadData.status || 'new',
          score: leadData.score || 0,
          tags: leadData.tags || [],
          notes: leadData.notes || null,
          assigned_to: leadData.assigned_to || null,
          workspace_id: leadData.workspace_id || 'default-workspace'
        })
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Lead created successfully",
      });
    } catch (error) {
      console.error('Error creating lead:', error);
      toast({
        title: "Error",
        description: "Failed to create lead",
        variant: "destructive"
      });
    }
  };

  const updateLeadStatus = async (leadId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('marketing_leads')
        .update({ status })
        .eq('id', leadId);

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Lead status updated",
      });
    } catch (error) {
      console.error('Error updating lead status:', error);
      toast({
        title: "Error",
        description: "Failed to update lead status",
        variant: "destructive"
      });
    }
  };

  return {
    campaigns,
    leads,
    content,
    loading,
    createCampaign,
    createLead,
    updateLeadStatus,
    refetch: fetchMarketingData
  };
};