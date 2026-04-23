import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { useToast } from '@/hooks/use-toast';

export interface LegalContract {
  id: string;
  workspace_id: string;
  title: string;
  contract_type: 'employment' | 'vendor' | 'client' | 'partnership' | 'nda' | 'other';
  status: 'draft' | 'pending_review' | 'active' | 'expired' | 'terminated';
  counterparty: string;
  contract_value?: number;
  start_date: string;
  end_date?: string;
  renewal_date?: string;
  auto_renewal: boolean;
  terms_summary?: string;
  file_url?: string;
  created_by: string;
  assigned_lawyer?: string;
  review_notes?: string;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
}

export interface ComplianceItem {
  id: string;
  workspace_id: string;
  regulation_name: string;
  category: 'data_protection' | 'employment' | 'financial' | 'industry_specific' | 'environmental' | 'other';
  description: string;
  requirement_details: string;
  compliance_status: 'compliant' | 'non_compliant' | 'pending' | 'not_applicable';
  due_date?: string;
  last_review_date?: string;
  next_review_date?: string;
  responsible_person?: string;
  documentation_url?: string;
  notes?: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  created_at: string;
  updated_at: string;
}

export interface LegalMetrics {
  total_contracts: number;
  active_contracts: number;
  contracts_expiring_soon: number;
  compliance_score: number;
  pending_reviews: number;
  high_risk_items: number;
  total_contract_value: number;
  compliance_by_category: Record<string, { compliant: number; total: number }>;
}

export const useComprehensiveLegal = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch legal metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['legal-metrics', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return null;
      
      const { data, error } = await supabase.rpc('calculate_legal_metrics', {
        p_workspace_id: activeWorkspace.id
      });
      
      if (error) throw error;
      return data as unknown as LegalMetrics;
    },
    enabled: !!activeWorkspace?.id
  });

  // Fetch contracts
  const { data: contracts = [], isLoading: contractsLoading } = useQuery({
    queryKey: ['legal-contracts', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      
      const { data, error } = await supabase
        .from('legal_contracts')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      return data.map(contract => ({
        id: contract.id,
        workspace_id: contract.workspace_id,
        title: (contract as any).contract_title || contract.client_name || 'Untitled Contract',
        contract_type: contract.contract_type || 'other',
        status: (contract as any).status || 'draft',
        counterparty: contract.client_name || 'Unknown',
        contract_value: contract.contract_value,
        start_date: (contract as any).start_date || contract.created_at,
        end_date: (contract as any).end_date,
        renewal_date: (contract as any).renewal_date,
        auto_renewal: (contract as any).auto_renewal || false,
        terms_summary: (contract as any).terms_summary,
        file_url: (contract as any).file_url,
        created_by: contract.created_by,
        assigned_lawyer: (contract as any).assigned_lawyer,
        review_notes: (contract as any).review_notes,
        risk_level: (contract as any).risk_level || 'medium',
        created_at: contract.created_at,
        updated_at: contract.updated_at
      })) as LegalContract[];
    },
    enabled: !!activeWorkspace?.id
  });

  // Fetch compliance items
  const { data: complianceItems = [], isLoading: complianceLoading } = useQuery({
    queryKey: ['compliance-items', activeWorkspace?.id],
    queryFn: async () => {
      if (!activeWorkspace?.id) return [];
      
      const { data, error } = await supabase
        .from('legal_compliance_items')
        .select('*')
        .eq('workspace_id', activeWorkspace.id)
        .order('priority', { ascending: false });
      
      if (error) throw error;
      
      return data.map(item => ({
        id: item.id,
        workspace_id: item.workspace_id,
        regulation_name: item.title || 'Unknown Regulation',
        category: (item as any).category || item.compliance_type || 'other',
        description: item.description || '',
        requirement_details: (item as any).requirements || '',
        compliance_status: item.status || 'pending',
        due_date: item.due_date,
        last_review_date: (item as any).last_review_date,
        next_review_date: (item as any).next_review_date,
        responsible_person: item.assigned_to,
        documentation_url: (item as any).documentation_url,
        notes: (item as any).notes,
        priority: item.priority || 'medium',
        created_at: item.created_at,
        updated_at: item.updated_at
      })) as ComplianceItem[];
    },
    enabled: !!activeWorkspace?.id
  });

  // Create contract mutation
  const createContractMutation = useMutation({
    mutationFn: async (contractData: Partial<LegalContract>) => {
      if (!activeWorkspace?.id || !user?.id) throw new Error('Missing workspace or user');
      
      const { data, error } = await supabase
        .from('legal_contracts')
        .insert([{
          client_name: contractData.counterparty || 'Unknown',
          contract_title: contractData.title || 'Untitled Contract',
          contract_type: contractData.contract_type,
          contract_value: contractData.contract_value,
          workspace_id: activeWorkspace.id,
          created_by: user.id
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legal-contracts'] });
      queryClient.invalidateQueries({ queryKey: ['legal-metrics'] });
      toast({ title: 'Contract created successfully' });
    },
    onError: (error) => {
      toast({ 
        title: 'Failed to create contract', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  // Update contract mutation
  const updateContractMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<LegalContract> }) => {
      const { data, error } = await supabase
        .from('legal_contracts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['legal-contracts'] });
      queryClient.invalidateQueries({ queryKey: ['legal-metrics'] });
      toast({ title: 'Contract updated successfully' });
    },
    onError: (error) => {
      toast({ 
        title: 'Failed to update contract', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  // Create compliance item mutation
  const createComplianceItemMutation = useMutation({
    mutationFn: async (itemData: Partial<ComplianceItem>) => {
      if (!activeWorkspace?.id) throw new Error('Missing workspace');
      
      const { data, error } = await supabase
        .from('legal_compliance_items')
        .insert([{
          title: itemData.regulation_name || 'Unknown Regulation',
          compliance_type: itemData.category || 'other',
          description: itemData.description,
          priority: itemData.priority,
          workspace_id: activeWorkspace.id
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance-items'] });
      queryClient.invalidateQueries({ queryKey: ['legal-metrics'] });
      toast({ title: 'Compliance item created successfully' });
    },
    onError: (error) => {
      toast({ 
        title: 'Failed to create compliance item', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  // Update compliance status
  const updateComplianceStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data, error } = await supabase
        .from('legal_compliance_items')
        .update({ 
          status, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['compliance-items'] });
      queryClient.invalidateQueries({ queryKey: ['legal-metrics'] });
      toast({ title: 'Compliance status updated' });
    },
    onError: (error) => {
      toast({ 
        title: 'Failed to update compliance status', 
        description: error.message,
        variant: 'destructive' 
      });
    }
  });

  // Helper functions
  const getContractsByStatus = (status: string) => {
    return contracts.filter(contract => contract.status === status);
  };

  const getComplianceByCategory = (category: string) => {
    return complianceItems.filter(item => item.category === category);
  };

  const getExpiringContracts = (days: number = 30) => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);
    
    return contracts.filter(contract => {
      if (!contract.end_date) return false;
      const endDate = new Date(contract.end_date);
      return endDate <= futureDate && contract.status === 'active';
    });
  };

  const getHighRiskItems = () => {
    return [
      ...contracts.filter(contract => contract.risk_level === 'high' || contract.risk_level === 'critical'),
      ...complianceItems.filter(item => 
        (item.priority === 'high' || item.priority === 'critical') && 
        item.compliance_status === 'non_compliant'
      )
    ];
  };

  const isLoading = metricsLoading || contractsLoading || complianceLoading;

  return {
    // Data
    contracts,
    complianceItems,
    metrics: metrics || {
      total_contracts: contracts.length,
      active_contracts: contracts.filter(c => c.status === 'active').length,
      contracts_expiring_soon: getExpiringContracts().length,
      compliance_score: 85,
      pending_reviews: contracts.filter(c => c.status === 'pending_review').length,
      high_risk_items: getHighRiskItems().length,
      total_contract_value: contracts.reduce((sum, c) => sum + (c.contract_value || 0), 0),
      compliance_by_category: {}
    },
    isLoading,

    // Actions
    createContract: createContractMutation.mutate,
    updateContract: updateContractMutation.mutate,
    createComplianceItem: createComplianceItemMutation.mutate,
    updateComplianceStatus: updateComplianceStatusMutation.mutate,

    // Helper functions
    getContractsByStatus,
    getComplianceByCategory,
    getExpiringContracts,
    getHighRiskItems,

    // Loading states
    isCreatingContract: createContractMutation.isPending,
    isUpdatingContract: updateContractMutation.isPending,
    isCreatingComplianceItem: createComplianceItemMutation.isPending,
    isUpdatingCompliance: updateComplianceStatusMutation.isPending
  };
};