import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface LegalCase {
  id: string;
  case_number: string;
  title: string;
  case_type: string;
  status: string;
  priority: string;
  description?: string;
  opposing_party?: string;
  assigned_counsel?: string;
  case_value?: number;
  currency?: string;
  court_jurisdiction?: string;
  filing_date?: string;
  next_hearing?: string;
  workspace_id?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CaseFormData {
  title: string;
  case_type: string;
  status: string;
  priority: string;
  description?: string;
  opposing_party?: string;
  assigned_counsel?: string;
  case_value?: number;
  currency?: string;
  court_jurisdiction?: string;
  filing_date?: string;
  next_hearing?: string;
}

export const useLegalCases = () => {
  const [cases, setCases] = useState<LegalCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCases = async (searchTerm?: string, filters?: any) => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from('legal_cases')
        .select('*')
        .order('created_at', { ascending: false });

      if (searchTerm) {
        query = query.or(`title.ilike.%${searchTerm}%,case_number.ilike.%${searchTerm}%,opposing_party.ilike.%${searchTerm}%`);
      }

      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.case_type) {
        query = query.eq('case_type', filters.case_type);
      }
      if (filters?.priority) {
        query = query.eq('priority', filters.priority);
      }

      const { data, error } = await query;

      if (error) throw error;
      setCases(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch cases');
      toast.error('Failed to fetch cases');
    } finally {
      setLoading(false);
    }
  };

  const createCase = async (caseData: CaseFormData) => {
    try {
      setError(null);

      // Generate case number
      const { data: caseNumber, error: numberError } = await supabase
        .rpc('generate_case_number', { p_case_type: caseData.case_type });

      if (numberError) throw numberError;

      const { data, error } = await supabase
        .from('legal_cases')
        .insert([{
          ...caseData,
          case_number: caseNumber,
        }])
        .select()
        .single();

      if (error) throw error;

      setCases(prev => [data, ...prev]);
      toast.success('Case created successfully');
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create case');
      toast.error('Failed to create case');
      throw err;
    }
  };

  const updateCase = async (id: string, updates: Partial<CaseFormData>) => {
    try {
      setError(null);

      const { data, error } = await supabase
        .from('legal_cases')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setCases(prev => prev.map(c => c.id === id ? data : c));
      toast.success('Case updated successfully');
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update case');
      toast.error('Failed to update case');
      throw err;
    }
  };

  const deleteCase = async (id: string) => {
    try {
      setError(null);

      const { error } = await supabase
        .from('legal_cases')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setCases(prev => prev.filter(c => c.id !== id));
      toast.success('Case deleted successfully');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete case');
      toast.error('Failed to delete case');
      throw err;
    }
  };

  const getCaseById = async (id: string): Promise<LegalCase | null> => {
    try {
      const { data, error } = await supabase
        .from('legal_cases')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch case');
      return null;
    }
  };

  useEffect(() => {
    fetchCases();
  }, []);

  return {
    cases,
    loading,
    error,
    fetchCases,
    createCase,
    updateCase,
    deleteCase,
    getCaseById,
    refreshCases: fetchCases
  };
};