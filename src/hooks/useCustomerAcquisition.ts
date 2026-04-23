import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface FunnelAnalytics {
  funnel: {
    visitors: number;
    leads: number;
    signups: number;
    conversions: number;
  };
  conversion_rates: {
    visitor_to_lead: number;
    lead_to_signup: number;
    signup_to_conversion: number;
    overall: number;
  };
  period: {
    start_date: string;
    end_date: string;
  };
}

interface CostAnalytics {
  costs: {
    total_spend: number;
    cost_per_lead: number;
    cost_per_acquisition: number;
  };
  returns: {
    total_revenue: number;
    roi_percentage: number;
    roas: number;
  };
  metrics: {
    total_leads: number;
    total_conversions: number;
  };
}

interface ChannelPerformance {
  [channel: string]: {
    total_spend: number;
    total_leads: number;
    total_conversions: number;
    total_revenue: number;
    campaign_count: number;
    cost_per_lead: number;
    cost_per_acquisition: number;
    roi: number;
    conversion_rate: number;
  };
}

interface AttributionData {
  summary: {
    total_sessions: number;
    converted_sessions: number;
    conversion_rate: number;
  };
  first_touch_attribution: { [channel: string]: number };
  last_touch_attribution: { [channel: string]: number };
}

export const useCustomerAcquisition = () => {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getFunnelAnalytics = async (startDate?: string, endDate?: string): Promise<FunnelAnalytics> => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);

      const { data, error } = await supabase.functions.invoke('customer-acquisition/funnel-analytics', {
        body: { params: params.toString() }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching funnel analytics:', error);
      toast({
        title: "Error",
        description: "Failed to fetch funnel analytics",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getCostAnalytics = async (startDate?: string, endDate?: string): Promise<CostAnalytics> => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);

      const { data, error } = await supabase.functions.invoke('customer-acquisition/cost-analytics', {
        body: { params: params.toString() }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching cost analytics:', error);
      toast({
        title: "Error",
        description: "Failed to fetch cost analytics",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getChannelPerformance = async (startDate?: string, endDate?: string): Promise<ChannelPerformance> => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (startDate) params.append('start_date', startDate);
      if (endDate) params.append('end_date', endDate);

      const { data, error } = await supabase.functions.invoke('customer-acquisition/channel-performance', {
        body: { params: params.toString() }
      });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching channel performance:', error);
      toast({
        title: "Error",
        description: "Failed to fetch channel performance",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getAttributionData = async (): Promise<AttributionData> => {
    try {
      setLoading(true);
      const { data, error } = await supabase.functions.invoke('customer-acquisition/attribution');

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error fetching attribution data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch attribution data",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getComprehensiveReport = async (startDate?: string, endDate?: string) => {
    try {
      setLoading(true);
      const [funnel, costs, channels, attribution] = await Promise.all([
        getFunnelAnalytics(startDate, endDate),
        getCostAnalytics(startDate, endDate),
        getChannelPerformance(startDate, endDate),
        getAttributionData()
      ]);

      return {
        funnel,
        costs,
        channels,
        attribution,
        generated_at: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error generating comprehensive report:', error);
      toast({
        title: "Error",
        description: "Failed to generate comprehensive report",
        variant: "destructive",
      });
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    getFunnelAnalytics,
    getCostAnalytics,
    getChannelPerformance,
    getAttributionData,
    getComprehensiveReport
  };
};