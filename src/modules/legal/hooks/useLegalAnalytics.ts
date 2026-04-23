import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface LegalKPI {
  id: string;
  title: string;
  value: number;
  unit: string;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  target?: number;
}

export interface LegalAnalyticsData {
  contractMetrics: {
    totalContracts: number;
    activeContracts: number;
    expiringContracts: number;
    totalValue: number;
    averageValue: number;
  };
  caseMetrics: {
    activeCases: number;
    pendingCases: number;
    resolvedCases: number;
    successRate: number;
    averageDuration: number;
  };
  complianceMetrics: {
    complianceScore: number;
    overdueTasks: number;
    completedAudits: number;
    riskLevel: string;
  };
  financialMetrics: {
    legalSpend: number;
    legalBudget: number;
    costPerCase: number;
    savingsFromAutomation: number;
  };
}

export interface UseLegalAnalyticsReturn {
  kpis: LegalKPI[];
  analytics: LegalAnalyticsData;
  loading: boolean;
  error: string | null;
  refreshAnalytics: () => Promise<void>;
}

const useLegalAnalytics = (): UseLegalAnalyticsReturn => {
  const [kpis, setKpis] = useState<LegalKPI[]>([]);
  const [analytics, setAnalytics] = useState<LegalAnalyticsData>({
    contractMetrics: {
      totalContracts: 0,
      activeContracts: 0,
      expiringContracts: 0,
      totalValue: 0,
      averageValue: 0
    },
    caseMetrics: {
      activeCases: 0,
      pendingCases: 0,
      resolvedCases: 0,
      successRate: 0,
      averageDuration: 0
    },
    complianceMetrics: {
      complianceScore: 0,
      overdueTasks: 0,
      completedAudits: 0,
      riskLevel: 'low'
    },
    financialMetrics: {
      legalSpend: 0,
      legalBudget: 0,
      costPerCase: 0,
      savingsFromAutomation: 0
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // No dedicated legal tables yet — return zeroed KPIs
      const emptyKpis: LegalKPI[] = [
        { id: 'contracts-total', title: 'Total Contracts', value: 0, unit: 'contracts', change: 0, trend: 'neutral' },
        { id: 'contract-value', title: 'Contract Value', value: 0, unit: 'USD', change: 0, trend: 'neutral' },
        { id: 'active-cases', title: 'Active Cases', value: 0, unit: 'cases', change: 0, trend: 'neutral' },
        { id: 'compliance-score', title: 'Compliance Score', value: 0, unit: '%', change: 0, trend: 'neutral', target: 95 },
        { id: 'legal-spend', title: 'Legal Spend', value: 0, unit: 'USD', change: 0, trend: 'neutral' },
        { id: 'case-success-rate', title: 'Case Success Rate', value: 0, unit: '%', change: 0, trend: 'neutral', target: 85 }
      ];

      const emptyAnalytics: LegalAnalyticsData = {
        contractMetrics: { totalContracts: 0, activeContracts: 0, expiringContracts: 0, totalValue: 0, averageValue: 0 },
        caseMetrics: { activeCases: 0, pendingCases: 0, resolvedCases: 0, successRate: 0, averageDuration: 0 },
        complianceMetrics: { complianceScore: 0, overdueTasks: 0, completedAudits: 0, riskLevel: 'low' },
        financialMetrics: { legalSpend: 0, legalBudget: 0, costPerCase: 0, savingsFromAutomation: 0 }
      };
      
      setKpis(emptyKpis);
      setAnalytics(emptyAnalytics);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  const refreshAnalytics = async () => {
    await fetchAnalytics();
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  return {
    kpis,
    analytics,
    loading,
    error,
    refreshAnalytics
  };
};

export default useLegalAnalytics;