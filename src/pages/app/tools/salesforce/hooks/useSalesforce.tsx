
import { useQuery } from '@tanstack/react-query';
import { SalesRep, SalesStats, SalesByPeriod, ForecastData } from "../types";
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { fetchSalesReps, fetchSalesStats, fetchSalesByPeriod, fetchForecastData } from "../api/salesforceApi";

export const useSalesforce = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  
  // Fetch sales reps
  const { 
    data: salesReps = [], 
    isLoading: isLoadingReps
  } = useQuery({
    queryKey: ['salesReps', activeWorkspace?.id],
    queryFn: async () => {
      if (!user || !activeWorkspace?.id) return [];
      return fetchSalesReps(user.id);
    },
    enabled: !!user && !!activeWorkspace?.id
  });

  // Fetch sales statistics
  const { 
    data: salesStats = { 
      totalRevenue: 0, 
      totalDeals: 0, 
      avgDealValue: 0,
      winRate: 0,
      salesCycle: 0,
      openDeals: 0,
      closedDeals: 0,
      forecast: 0,
      conversionRate: 0,
      leadQuality: 0,
      customerLifetimeValue: 0,
      churnRate: 0
    }, 
    isLoading: isLoadingStats
  } = useQuery({
    queryKey: ['salesStats', activeWorkspace?.id],
    queryFn: async () => {
      if (!user || !activeWorkspace?.id) return { 
        totalRevenue: 0, 
        totalDeals: 0, 
        avgDealValue: 0,
        winRate: 0,
        salesCycle: 0,
        openDeals: 0,
        closedDeals: 0,
        forecast: 0,
        conversionRate: 0,
        leadQuality: 0,
        customerLifetimeValue: 0,
        churnRate: 0
      };
      return fetchSalesStats(user.id);
    },
    enabled: !!user && !!activeWorkspace?.id
  });

  // Fetch sales by period
  const { 
    data: salesByPeriod = [], 
    isLoading: isLoadingPeriod
  } = useQuery({
    queryKey: ['salesByPeriod', activeWorkspace?.id],
    queryFn: async () => {
      if (!user || !activeWorkspace?.id) return [];
      return fetchSalesByPeriod(user.id);
    },
    enabled: !!user && !!activeWorkspace?.id
  });

  // Fetch forecast data
  const { 
    data: forecastData = [], 
    isLoading: isLoadingForecast
  } = useQuery({
    queryKey: ['forecastData', activeWorkspace?.id],
    queryFn: async () => {
      if (!user || !activeWorkspace?.id) return [];
      return fetchForecastData(user.id);
    },
    enabled: !!user && !!activeWorkspace?.id
  });

  return {
    salesReps,
    salesStats,
    salesByPeriod,
    forecastData,
    isLoading: isLoadingReps || isLoadingStats || isLoadingPeriod || isLoadingForecast,
    hasAPIData: false
  };
};
