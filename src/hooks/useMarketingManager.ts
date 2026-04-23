import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useWorkspace } from './useWorkspace';
import { Database } from '@/integrations/supabase/types';

type DatabaseCampaign = Database['public']['Tables']['marketing_campaigns']['Row'];
type DatabaseCampaignInsert = Database['public']['Tables']['marketing_campaigns']['Insert'];

interface Campaign {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  budget?: number;
  spent?: number;
  start_date?: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
  workspace_id: string;
  metrics?: any;
}

interface MarketingPerformance {
  total_budget: number;
  total_spent: number;
  budget_utilization: number;
  total_conversions: number;
  total_leads: number;
  average_roi: number;
  active_campaigns: number;
}

export const useMarketingManager = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [performance, setPerformance] = useState<MarketingPerformance | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { activeWorkspace } = useWorkspace();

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
      
      // Map database fields to component interface
      const mappedCampaigns: Campaign[] = (data || []).map((dbCampaign: DatabaseCampaign) => ({
        id: dbCampaign.id,
        name: dbCampaign.name,
        type: dbCampaign.campaign_type,
        status: dbCampaign.status as 'active' | 'paused' | 'completed' | 'draft',
        budget: dbCampaign.budget || 0,
        spent: dbCampaign.spent_amount || 0,
        start_date: dbCampaign.start_date || undefined,
        end_date: dbCampaign.end_date || undefined,
        created_at: dbCampaign.created_at,
        updated_at: dbCampaign.updated_at,
        workspace_id: dbCampaign.workspace_id,
        metrics: dbCampaign.campaign_data || undefined
      }));
      
      setCampaigns(mappedCampaigns);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      toast({
        title: "Error",
        description: "Failed to fetch marketing campaigns",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchPerformance = async () => {
    if (!activeWorkspace?.id) return;
    
    try {
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .select('*')
        .eq('workspace_id', activeWorkspace.id);

      if (error) throw error;
      
      // Map database fields to component interface
      const mappedCampaigns: Campaign[] = (data || []).map((dbCampaign: DatabaseCampaign) => ({
        id: dbCampaign.id,
        name: dbCampaign.name,
        type: dbCampaign.campaign_type,
        status: dbCampaign.status as 'active' | 'paused' | 'completed' | 'draft',
        budget: dbCampaign.budget || 0,
        spent: dbCampaign.spent_amount || 0,
        start_date: dbCampaign.start_date || undefined,
        end_date: dbCampaign.end_date || undefined,
        created_at: dbCampaign.created_at,
        updated_at: dbCampaign.updated_at,
        workspace_id: dbCampaign.workspace_id,
        metrics: dbCampaign.campaign_data || undefined
      }));
      
      // Calculate performance metrics from campaigns data
      const totalBudget = mappedCampaigns.reduce((sum, campaign) => sum + (campaign.budget || 0), 0);
      const totalSpent = mappedCampaigns.reduce((sum, campaign) => sum + (campaign.spent || 0), 0);
      const activeCampaigns = mappedCampaigns.filter(c => c.status === 'active').length;
      
      setPerformance({
        total_budget: totalBudget,
        total_spent: totalSpent,
        budget_utilization: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
        total_conversions: 0, // Will be calculated from actual metrics later
        total_leads: 0, // Will be calculated from actual metrics later
        average_roi: 0, // Will be calculated from actual metrics later
        active_campaigns: activeCampaigns
      });
    } catch (error) {
      console.error('Error fetching performance:', error);
      toast({
        title: "Error",
        description: "Failed to fetch marketing performance",
        variant: "destructive",
      });
    }
  };

  const createCampaign = async (campaignData: Partial<Campaign>) => {
    if (!activeWorkspace?.id) return;
    
    try {
      setLoading(true);
      
      // Map component interface to database fields
      const dbCampaignData: DatabaseCampaignInsert = {
        workspace_id: activeWorkspace.id,
        name: campaignData.name || '',
        campaign_type: campaignData.type || '',
        status: campaignData.status || 'draft',
        budget: campaignData.budget,
        spent_amount: campaignData.spent || 0,
        start_date: campaignData.start_date || null,
        end_date: campaignData.end_date || null,
        campaign_data: campaignData.metrics || {},
        created_by: activeWorkspace.id // Temporary - should be user ID
      };
      
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .insert(dbCampaignData)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Campaign created successfully",
      });
      
      await fetchCampaigns();
      return data;
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast({
        title: "Error",
        description: "Failed to create campaign",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateCampaign = async (campaignId: string, updates: Partial<Campaign>) => {
    try {
      setLoading(true);
      
      // Map component interface to database fields
      const dbUpdates: Partial<DatabaseCampaign> = {};
      if (updates.name) dbUpdates.name = updates.name;
      if (updates.type) dbUpdates.campaign_type = updates.type;
      if (updates.status) dbUpdates.status = updates.status;
      if (updates.budget !== undefined) dbUpdates.budget = updates.budget;
      if (updates.spent !== undefined) dbUpdates.spent_amount = updates.spent;
      if (updates.start_date !== undefined) dbUpdates.start_date = updates.start_date;
      if (updates.end_date !== undefined) dbUpdates.end_date = updates.end_date;
      if (updates.metrics) dbUpdates.campaign_data = updates.metrics;
      
      const { data, error } = await supabase
        .from('marketing_campaigns')
        .update(dbUpdates)
        .eq('id', campaignId)
        .select()
        .single();

      if (error) throw error;
      
      toast({
        title: "Success",
        description: "Campaign updated successfully",
      });
      
      await fetchCampaigns();
      return data;
    } catch (error) {
      console.error('Error updating campaign:', error);
      toast({
        title: "Error",
        description: "Failed to update campaign",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const fetchCampaignAnalytics = async (campaignId?: string, startDate?: string, endDate?: string) => {
    if (!activeWorkspace?.id) return [];
    
    try {
      let query = supabase
        .from('marketing_analytics')
        .select('*')
        .eq('workspace_id', activeWorkspace.id);
      
      if (campaignId) {
        query = query.eq('campaign_id', campaignId);
      }
      
      if (startDate && endDate) {
        query = query
          .gte('date', startDate)
          .lte('date', endDate);
      }

      const { data, error } = await query.order('date', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Error",
        description: "Failed to fetch campaign analytics",
        variant: "destructive",
      });
      throw error;
    }
  };

  const getLeads = async () => {
    if (!activeWorkspace?.id) return [];
    
    try {
      const { data, error } = await supabase
        .from('marketing_leads')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching leads:', error);
      toast({
        title: "Error",
        description: "Failed to fetch leads",
        variant: "destructive",
      });
      throw error;
    }
  };

  useEffect(() => {
    if (activeWorkspace?.id) {
      fetchCampaigns();
      fetchPerformance();
    }
  }, [activeWorkspace?.id]);

  return {
    campaigns,
    performance,
    loading,
    fetchCampaigns,
    fetchPerformance,
    createCampaign,
    updateCampaign,
    fetchCampaignAnalytics,
    getLeads
  };
};