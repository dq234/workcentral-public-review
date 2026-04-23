import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useWorkspace } from '@/hooks/useWorkspace';
import { SalesForecast } from '../types';

export const useSalesForecasting = () => {
  const { activeWorkspace } = useWorkspace();
  const [forecasts, setForecasts] = useState<SalesForecast[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeWorkspace?.id) {
      fetchForecasts();
    }
  }, [activeWorkspace?.id]);

  const fetchForecasts = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('sales_forecasts')
        .select('*')
        .eq('workspace_id', activeWorkspace!.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setForecasts((data || []).map((item: any) => ({
        ...item,
        forecast_type: item.forecast_type || 'pipeline'
      })) as SalesForecast[]);
    } catch (err) {
      console.error('Error fetching forecasts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch forecasts');
    } finally {
      setLoading(false);
    }
  };

  const generateForecast = async (forecastPeriod: string, forecastType: string = 'pipeline') => {
    try {
      // Use the AI assistant for generating forecasts
      const { data, error } = await supabase.functions.invoke('sales-ai-assistant', {
        body: { 
          action: 'generate_forecast',
          data: { forecastPeriod, forecastType },
          context: `Generate sales forecast for ${forecastPeriod} period`
        }
      });

      if (error) throw error;

      // Create forecast record
      const startDate = new Date();
      const endDate = new Date();
      
      switch (forecastPeriod) {
        case 'monthly':
          endDate.setMonth(endDate.getMonth() + 1);
          break;
        case 'quarterly':
          endDate.setMonth(endDate.getMonth() + 3);
          break;
        case 'yearly':
          endDate.setFullYear(endDate.getFullYear() + 1);
          break;
        default:
          endDate.setMonth(endDate.getMonth() + 1);
      }

      const { data: forecastData, error: insertError } = await supabase
        .from('sales_forecasts')
        .insert({
          workspace_id: activeWorkspace!.id,
          forecast_period: forecastPeriod,
          period_start: startDate.toISOString().split('T')[0],
          period_end: endDate.toISOString().split('T')[0],
          forecast_type: forecastType,
          ai_predicted_amount: data.forecast?.total_pipeline_value || 50000,
          confidence_level: data.forecast?.confidence_level || 0.8,
          best_case_amount: (data.forecast?.total_pipeline_value || 50000) * 1.2,
          worst_case_amount: (data.forecast?.total_pipeline_value || 50000) * 0.8,
          commit_amount: data.forecast?.weighted_pipeline_value || 40000,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      
      setForecasts(prev => [{...forecastData, forecast_type: forecastType} as SalesForecast, ...prev]);
      return forecastData;
    } catch (err) {
      console.error('Error generating forecast:', err);
      throw err;
    }
  };

  const updateForecastActual = async (id: string, actualValue: number) => {
    try {
      const forecast = forecasts.find(f => f.id === id);
      if (!forecast) throw new Error('Forecast not found');

      const variance = actualValue - forecast.ai_predicted_amount;
      
      const { data, error } = await supabase
        .from('sales_forecasts')
        .update({
          actual_amount: actualValue,
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      
      setForecasts(prev => prev.map(f => f.id === id ? {...data, forecast_type: f.forecast_type} as SalesForecast : f));
      return data;
    } catch (err) {
      console.error('Error updating forecast actual:', err);
      throw err;
    }
  };

  const getForecastAccuracy = () => {
    const completedForecasts = forecasts.filter(f => f.actual_amount !== null);
    if (completedForecasts.length === 0) return null;

    const totalVariance = completedForecasts.reduce((sum, f) => {
      const variance = Math.abs((f.actual_amount || 0) - f.ai_predicted_amount);
      const percentage = (variance / f.ai_predicted_amount) * 100;
      return sum + percentage;
    }, 0);

    const averageAccuracy = 100 - (totalVariance / completedForecasts.length);
    return Math.max(0, Math.min(100, averageAccuracy));
  };

  const getPipelineMetrics = async () => {
    try {
      // Return mock metrics for now
      return {
        total_pipeline_value: Math.random() * 500000,
        weighted_pipeline_value: Math.random() * 300000,
        deal_count: Math.floor(Math.random() * 50) + 10,
        win_rate: 0.3 + Math.random() * 0.4,
        avg_deal_size: Math.random() * 25000 + 5000
      };
    } catch (err) {
      console.error('Error getting pipeline metrics:', err);
      throw err;
    }
  };

  const getTrendAnalysis = () => {
    if (forecasts.length < 2) return null;

    const sortedForecasts = [...forecasts]
      .filter(f => f.actual_amount !== null)
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

    if (sortedForecasts.length < 2) return null;

    const recent = sortedForecasts.slice(-3);
    const avgRecent = recent.reduce((sum, f) => sum + (f.actual_amount || 0), 0) / recent.length;
    
    const previous = sortedForecasts.slice(-6, -3);
    const avgPrevious = previous.length > 0 
      ? previous.reduce((sum, f) => sum + (f.actual_amount || 0), 0) / previous.length 
      : 0;

    const trend = avgPrevious > 0 ? ((avgRecent - avgPrevious) / avgPrevious) * 100 : 0;

    return {
      trend: trend > 5 ? 'up' : trend < -5 ? 'down' : 'stable',
      percentage: Math.abs(trend),
      recentAverage: avgRecent,
      previousAverage: avgPrevious,
    };
  };

  return {
    forecasts,
    loading,
    error,
    generateForecast,
    updateForecastActual,
    getForecastAccuracy,
    getPipelineMetrics,
    getTrendAnalysis,
    refetch: fetchForecasts,
  };
};