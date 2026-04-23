import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { SalesLead, SalesDeal, PipelineStage } from '../types';

export const useSalesPipeline = () => {
  const { activeWorkspace } = useWorkspace();
  const [leads, setLeads] = useState<SalesLead[]>([]);
  const [deals, setDeals] = useState<SalesDeal[]>([]);
  const [stages, setStages] = useState<PipelineStage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeWorkspace?.id) {
      fetchPipelineData();
    }
  }, [activeWorkspace?.id]);

  const fetchPipelineData = async () => {
    try {
      setLoading(true);
      
      // Fetch leads
      const { data: leadsData, error: leadsError } = await supabase
        .from('sales_leads')
        .select('*')
        .eq('workspace_id', activeWorkspace!.id)
        .order('created_at', { ascending: false });

      if (leadsError) throw leadsError;

      // Fetch deals
      const { data: dealsData, error: dealsError } = await supabase
        .from('unified_deals')
        .select('*')
        .eq('workspace_id', activeWorkspace!.id)
        .order('created_at', { ascending: false });

      if (dealsError) throw dealsError;

      // Fetch pipeline stages
      const { data: stagesData, error: stagesError } = await supabase
        .from('sales_pipeline_stages')
        .select('*')
        .eq('workspace_id', activeWorkspace!.id)
        .order('stage_order', { ascending: true });

      if (stagesError) throw stagesError;

      setLeads((leadsData || []) as any[]);
      setDeals((dealsData || []) as any[]);
      setStages((stagesData || []) as any[]);
    } catch (err) {
      console.error('Error fetching pipeline data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch pipeline data');
    } finally {
      setLoading(false);
    }
  };

  const createLead = async (leadData: Partial<SalesLead>) => {
    try {
      const { data, error } = await supabase
        .from('sales_leads')
        .insert({
          workspace_id: activeWorkspace!.id,
          name: (leadData as any).name || '',
          email: (leadData as any).email || '',
          company: (leadData as any).company || '',
          source: (leadData as any).source || 'manual',
          status: (leadData as any).status || 'new',
          ai_score: (leadData as any).score || 0,
          enrichment_data: (leadData as any).lead_data || {}
        })
        .select()
        .single();

      if (error) throw error;
      
      setLeads(prev => [data as any, ...prev]);
      return data;
    } catch (err) {
      console.error('Error creating lead:', err);
      throw err;
    }
  };

  const updateLead = async (id: string, updates: Partial<SalesLead>) => {
    try {
      const { data, error } = await supabase
        .from('sales_leads')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setLeads(prev => prev.map(lead => lead.id === id ? data as any : lead));
      return data;
    } catch (err) {
      console.error('Error updating lead:', err);
      throw err;
    }
  };

  const createDeal = async (dealData: Partial<SalesDeal>) => {
    try {
      const { data, error } = await supabase
        .from('unified_deals')
        .insert({
          workspace_id: activeWorkspace!.id,
          client_name: (dealData as any).client_name || '',
          deal_name: (dealData as any).title || '',
          description: (dealData as any).description || '',
          deal_value: (dealData as any).value || 0,
          ai_win_probability: (dealData as any).probability || 0.5,
          activities: (dealData as any).activities || []
        })
        .select()
        .single();

      if (error) throw error;
      
      setDeals(prev => [data as any, ...prev]);
      return data;
    } catch (err) {
      console.error('Error creating deal:', err);
      throw err;
    }
  };

  const updateDeal = async (id: string, updates: Partial<SalesDeal>) => {
    try {
      const { data, error } = await supabase
        .from('unified_deals')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setDeals(prev => prev.map(deal => deal.id === id ? data as any : deal));
      return data;
    } catch (err) {
      console.error('Error updating deal:', err);
      throw err;
    }
  };

  const progressDealStage = async (dealId: string, newStage: string) => {
    try {
      const { data, error } = await supabase.rpc('progress_deal_stage', {
        deal_id: dealId,
        new_stage: newStage
      });

      if (error) throw error;
      
      await fetchPipelineData(); // Refresh data
      return data;
    } catch (err) {
      console.error('Error progressing deal stage:', err);
      throw err;
    }
  };

  const convertLeadToDeal = async (leadId: string, dealData: Partial<SalesDeal>) => {
    try {
      // Create deal
      const deal = await createDeal({
        ...dealData,
        source_lead_id: leadId,
      });

      // Update lead as converted
      await updateLead(leadId, {
        status: 'converted',
        converted_at: new Date().toISOString(),
        converted_to_deal_id: deal.id,
      });

      return deal;
    } catch (err) {
      console.error('Error converting lead to deal:', err);
      throw err;
    }
  };

  return {
    leads,
    deals,
    stages,
    loading,
    error,
    createLead,
    updateLead,
    createDeal,
    updateDeal,
    progressDealStage,
    convertLeadToDeal,
    refetch: fetchPipelineData,
  };
};