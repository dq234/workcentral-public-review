import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface LegalCase {
  id: string;
  workspace_id: string;
  case_number: string;
  title: string;
  description?: string;
  case_type: 'contract_dispute' | 'employment' | 'intellectual_property' | 'regulatory' | 'litigation' | 'compliance';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in_progress' | 'pending_review' | 'closed' | 'settled';
  assigned_lawyer?: string;
  client_name?: string;
  opposing_party?: string;
  case_value?: number;
  estimated_hours?: number;
  actual_hours?: number;
  court_date?: string;
  statute_of_limitations?: string;
  case_notes?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface LegalContract {
  id: string;
  workspace_id: string;
  contract_number: string;
  title: string;
  contract_type: 'employment' | 'vendor' | 'client' | 'partnership' | 'lease' | 'license' | 'nda';
  status: 'draft' | 'under_review' | 'pending_approval' | 'active' | 'expired' | 'terminated';
  party_a: string;
  party_b: string;
  contract_value?: number;
  start_date?: string;
  end_date?: string;
  auto_renewal?: boolean;
  renewal_notice_days?: number;
  termination_clause?: string;
  governing_law?: string;
  contract_terms?: any;
  risk_level?: 'low' | 'medium' | 'high';
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ComplianceItem {
  id: string;
  workspace_id: string;
  regulation_name: string;
  category: 'gdpr' | 'sox' | 'hipaa' | 'pci_dss' | 'iso_27001' | 'employment_law' | 'tax_compliance' | 'environmental';
  compliance_status: 'not_started' | 'in_progress' | 'compliant' | 'non_compliant' | 'needs_review';
  due_date?: string;
  last_audit_date?: string;
  next_audit_date?: string;
  compliance_score?: number;
  requirements?: any[];
  evidence_documents?: any[];
  responsible_person?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export const useLegalData = () => {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['legal_data'],
    queryFn: async () => {
      // Get user's workspace
      const { data: profile } = await supabase
        .from('profiles')
        .select('workspace_id')
        .eq('id', user?.id)
        .single();

      if (!profile?.workspace_id) {
        throw new Error('No workspace found');
      }

      // Get all legal-related data in parallel
      const [
        { data: cases },
        { data: contracts },
        { data: complianceItems },
        { data: legalDocuments }
      ] = await Promise.all([
        // For now, return empty arrays as tables don't exist yet
        Promise.resolve({ data: [], error: null }),
        
        supabase
          .from('legal_contracts')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),
        
        supabase
          .from('legal_compliance_items')
          .select('*')
          .eq('workspace_id', profile.workspace_id)
          .order('created_at', { ascending: false }),

        // For now, return empty array as table doesn't exist yet
        Promise.resolve({ data: [], error: null })
      ]);

      return {
        cases: cases || [],
        contracts: contracts || [],
        complianceItems: complianceItems || [],
        legalDocuments: legalDocuments || [],
        workspaceId: profile.workspace_id
      };
    },
    enabled: !!user,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    retry: 3,
    retryDelay: 1000,
  });
};