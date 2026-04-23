import React, { createContext, useContext, ReactNode } from 'react';
import { 
  useSalesLeads, 
  useSalesDeals, 
  usePipelineStages, 
  useSalesMetrics,
  useSalesRealtime
} from '@/hooks/sales/useSalesData';

interface SalesDataContextType {
  leads: any[];
  deals: any[];
  stages: any[];
  metrics: any;
  isLoading: boolean;
  error: string | null;
}

const SalesDataContext = createContext<SalesDataContextType | undefined>(undefined);

export const useSalesDataContext = () => {
  const context = useContext(SalesDataContext);
  if (!context) {
    throw new Error('useSalesDataContext must be used within SalesDataProvider');
  }
  return context;
};

interface SalesDataProviderProps {
  children: ReactNode;
}

export const SalesDataProvider: React.FC<SalesDataProviderProps> = ({ children }) => {
  const { data: leads = [], isLoading: leadsLoading, error: leadsError } = useSalesLeads();
  const { data: deals = [], isLoading: dealsLoading, error: dealsError } = useSalesDeals();
  const { data: stages = [], isLoading: stagesLoading, error: stagesError } = usePipelineStages();
  const { data: metrics = {}, isLoading: metricsLoading, error: metricsError } = useSalesMetrics();

  // Set up real-time subscriptions
  useSalesRealtime();

  const isLoading = leadsLoading || dealsLoading || stagesLoading || metricsLoading;
  const error = leadsError?.message || dealsError?.message || stagesError?.message || metricsError?.message || null;

  const value: SalesDataContextType = {
    leads,
    deals,
    stages,
    metrics,
    isLoading,
    error
  };

  return (
    <SalesDataContext.Provider value={value}>
      {children}
    </SalesDataContext.Provider>
  );
};