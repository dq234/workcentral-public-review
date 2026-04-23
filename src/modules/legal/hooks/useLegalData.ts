import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Contract, CaseMatter, ComplianceItem, LegalMetrics } from '../types/legal';
import { toast } from 'sonner';

export interface LegalData {
  contracts: Contract[];
  cases: CaseMatter[];
  complianceItems: ComplianceItem[];
  metrics: LegalMetrics | null;
  loading: boolean;
  error: string | null;
}

const useLegalData = () => {
  const [data, setData] = useState<LegalData>({
    contracts: [],
    cases: [],
    complianceItems: [],
    metrics: null,
    loading: true,
    error: null
  });

  const fetchLegalData = async () => {
    try {
      setData(prev => ({ ...prev, loading: true, error: null }));

      // Fetch contracts (using internal_contracts table)
      const { data: contractsData, error: contractsError } = await supabase
        .from('internal_contracts')
        .select('*')
        .order('created_at', { ascending: false });

      if (contractsError) throw contractsError;

      // Cases and compliance — no dedicated tables yet, start empty
      const cases: CaseMatter[] = [];
      const complianceItems: ComplianceItem[] = [];

      // Transform database data to match our Contract interface
      const transformedContracts: Contract[] = (contractsData || []).map(contract => ({
        ...contract,
        parties: [],
        clauses: [],
        documents: []
      }));

      // Calculate metrics from real data only
      const metrics: LegalMetrics = {
        contracts: {
          total: transformedContracts.length,
          by_status: transformedContracts.reduce((acc, contract) => {
            acc[contract.status as keyof typeof acc] = (acc[contract.status as keyof typeof acc] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          by_type: transformedContracts.reduce((acc, contract) => {
            acc[contract.contract_type as keyof typeof acc] = (acc[contract.contract_type as keyof typeof acc] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          total_value: transformedContracts.reduce((sum, contract) => sum + (contract.value || 0), 0),
          expiring_soon: transformedContracts.filter(contract => {
            if (!contract.end_date) return false;
            const thirtyDaysFromNow = new Date();
            thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
            return new Date(contract.end_date) <= thirtyDaysFromNow;
          }).length,
          renewal_pipeline: transformedContracts.filter(contract => contract.auto_renewal).length,
          avg_negotiation_time: 0
        },
        cases: {
          total: cases.length,
          active: cases.filter(c => c.status === 'open').length,
          by_status: cases.reduce((acc, case_item) => {
            acc[case_item.status] = (acc[case_item.status] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          by_type: cases.reduce((acc, case_item) => {
            acc[case_item.case_type] = (acc[case_item.case_type] || 0) + 1;
            return acc;
          }, {} as Record<string, number>),
          avg_resolution_time: 0,
          success_rate: 0,
          total_legal_spend: cases.reduce((sum, case_item) => sum + (case_item.actual_costs || 0), 0)
        },
        compliance: {
          total_items: complianceItems.length,
          compliant: complianceItems.filter(c => c.status === 'compliant').length,
          non_compliant: complianceItems.filter(c => c.status === 'non_compliant').length,
          pending_review: complianceItems.filter(c => c.status === 'pending_review').length,
          overall_score: 0,
          high_risk_items: complianceItems.filter(c => c.risk_level === 'high' || c.risk_level === 'critical').length
        },
        documents: {
          total: 0,
          by_type: {} as Record<string, number>,
          storage_used: 0,
          recent_uploads: 0
        }
      };

      setData({
        contracts: transformedContracts,
        cases,
        complianceItems,
        metrics,
        loading: false,
        error: null
      });

    } catch (error: any) {
      console.error('Error fetching legal data:', error);
      setData(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to fetch legal data'
      }));
      toast.error('Failed to load legal data');
    }
  };

  useEffect(() => {
    fetchLegalData();
  }, []);

  const refreshData = () => {
    fetchLegalData();
  };

  return {
    ...data,
    refreshData
  };
};

export default useLegalData;
