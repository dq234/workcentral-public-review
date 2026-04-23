import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ComplianceRequirement, ComplianceAudit } from '../types/legal';

export interface UseComplianceTrackingReturn {
  requirements: ComplianceRequirement[];
  audits: ComplianceAudit[];
  loading: boolean;
  error: string | null;
  createRequirement: (requirement: Partial<ComplianceRequirement>) => Promise<void>;
  updateRequirement: (id: string, updates: Partial<ComplianceRequirement>) => Promise<void>;
  deleteRequirement: (id: string) => Promise<void>;
  createAudit: (audit: Partial<ComplianceAudit>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const useComplianceTracking = (): UseComplianceTrackingReturn => {
  const [requirements, setRequirements] = useState<ComplianceRequirement[]>([]);
  const [audits, setAudits] = useState<ComplianceAudit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // No dedicated compliance tables yet — start empty
      setRequirements([]);
      setAudits([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch compliance data');
    } finally {
      setLoading(false);
    }
  };

  const createRequirement = async (requirement: Partial<ComplianceRequirement>) => {
    try {
      setError(null);
      
      const newRequirement: ComplianceRequirement = {
        id: Date.now().toString(),
        title: requirement.title || '',
        description: requirement.description || '',
        regulation_type: requirement.regulation_type || '',
        status: requirement.status || 'active',
        due_date: requirement.due_date || '',
        priority: requirement.priority || 'medium',
        responsible_party: requirement.responsible_party || '',
        compliance_score: requirement.compliance_score || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      setRequirements(prev => [...prev, newRequirement]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create requirement');
    }
  };

  const updateRequirement = async (id: string, updates: Partial<ComplianceRequirement>) => {
    try {
      setError(null);
      
      setRequirements(prev => prev.map(req => 
        req.id === id 
          ? { ...req, ...updates, updated_at: new Date().toISOString() }
          : req
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update requirement');
    }
  };

  const deleteRequirement = async (id: string) => {
    try {
      setError(null);
      setRequirements(prev => prev.filter(req => req.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete requirement');
    }
  };

  const createAudit = async (audit: Partial<ComplianceAudit>) => {
    try {
      setError(null);
      
      const newAudit: ComplianceAudit = {
        id: Date.now().toString(),
        audit_type: audit.audit_type || 'internal',
        scope: audit.scope || '',
        auditor: audit.auditor || '',
        start_date: audit.start_date || new Date().toISOString().split('T')[0],
        end_date: audit.end_date,
        status: audit.status || 'planned',
        findings_count: audit.findings_count || 0,
        high_risk_findings: audit.high_risk_findings || 0,
        medium_risk_findings: audit.medium_risk_findings || 0,
        low_risk_findings: audit.low_risk_findings || 0,
        overall_rating: audit.overall_rating,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      setAudits(prev => [...prev, newAudit]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create audit');
    }
  };

  const refreshData = async () => {
    await fetchData();
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    requirements,
    audits,
    loading,
    error,
    createRequirement,
    updateRequirement,
    deleteRequirement,
    createAudit,
    refreshData
  };
};

export default useComplianceTracking;