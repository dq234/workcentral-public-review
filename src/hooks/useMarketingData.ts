import { useState, useEffect } from 'react';
import { marketingService, type MarketingCampaign, type MarketingAutomationWorkflow } from '@/services/marketingService';

export const useMarketingData = (workspaceId: string) => {
  const [campaigns, setCampaigns] = useState<MarketingCampaign[]>([]);
  const [workflows, setWorkflows] = useState<MarketingAutomationWorkflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const data = await marketingService.getCampaigns(workspaceId);
      setCampaigns(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch campaigns');
    } finally {
      setLoading(false);
    }
  };

  const fetchWorkflows = async () => {
    try {
      const data = await marketingService.getAutomationWorkflows(workspaceId);
      setWorkflows(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch workflows');
    }
  };

  const createCampaign = async (campaign: Omit<MarketingCampaign, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const newCampaign = await marketingService.createCampaign(campaign);
      setCampaigns(prev => [newCampaign, ...prev]);
      return newCampaign;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign');
      throw err;
    }
  };

  useEffect(() => {
    if (workspaceId) {
      fetchCampaigns();
      fetchWorkflows();
    }
  }, [workspaceId]);

  return {
    campaigns,
    workflows,
    loading,
    error,
    fetchCampaigns,
    fetchWorkflows,
    createCampaign,
    refetch: fetchCampaigns
  };
};