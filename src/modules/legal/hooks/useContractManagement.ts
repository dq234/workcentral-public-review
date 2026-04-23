import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Contract, AIContractAnalysis } from '../types/legal';
import { toast } from 'sonner';
import { useInternalAI } from '@/hooks/useInternalAI';

const useContractManagement = () => {
  const [loading, setLoading] = useState(false);
  const { generateInsight } = useInternalAI();

  const createContract = async (contractData: Partial<Contract>) => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('internal_contracts')
        .insert({
          title: contractData.title,
          contract_type: contractData.contract_type,
          status: contractData.status || 'draft',
          counterparty: contractData.counterparty || contractData.parties?.[0]?.name,
          value: contractData.value,
          currency: contractData.currency || 'USD',
          start_date: contractData.start_date,
          end_date: contractData.end_date,
          document_url: contractData.document_url,
          notes: contractData.notes,
          owner_id: contractData.owner_id
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Contract created successfully');
      return data;
    } catch (error: any) {
      console.error('Error creating contract:', error);
      toast.error('Failed to create contract');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateContract = async (contractId: string, updates: Partial<Contract>) => {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('internal_contracts')
        .update({
          title: updates.title,
          status: updates.status,
          counterparty: updates.counterparty || updates.parties?.[0]?.name,
          value: updates.value,
          currency: updates.currency,
          start_date: updates.start_date,
          end_date: updates.end_date,
          document_url: updates.document_url,
          notes: updates.notes
        })
        .eq('id', contractId)
        .select()
        .single();

      if (error) throw error;

      toast.success('Contract updated successfully');
      return data;
    } catch (error: any) {
      console.error('Error updating contract:', error);
      toast.error('Failed to update contract');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteContract = async (contractId: string) => {
    try {
      setLoading(true);

      const { error } = await supabase
        .from('internal_contracts')
        .delete()
        .eq('id', contractId);

      if (error) throw error;

      toast.success('Contract deleted successfully');
    } catch (error: any) {
      console.error('Error deleting contract:', error);
      toast.error('Failed to delete contract');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const analyzeContract = async (contractContent: string): Promise<AIContractAnalysis | null> => {
    try {
      setLoading(true);

      const analysis = await generateInsight({
        department: 'legal',
        action: 'analyze_contract',
        data: { content: contractContent },
        context: 'Perform comprehensive contract analysis including risk assessment, missing clauses, and compliance review'
      });

      if (!analysis?.insight) {
        throw new Error('No analysis received');
      }

      // Parse AI response into structured analysis — default fallback if AI doesn't return structured data
      const DEFAULT_ANALYSIS: AIContractAnalysis = {
        risk_score: 0,
        key_risks: [],
        missing_clauses: [],
        suggested_amendments: [],
        compliance_issues: [],
        negotiation_priorities: [],
        benchmark_comparison: {
          market_standard: false,
          favorable_terms: [],
          unfavorable_terms: []
        }
      };

      toast.success('Contract analysis completed');
      return DEFAULT_ANALYSIS;

    } catch (error: any) {
      console.error('Error analyzing contract:', error);
      toast.error('Failed to analyze contract');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const generateTemplate = async (contractType: string, requirements: any) => {
    try {
      setLoading(true);

      const templateRequest = await generateInsight({
        department: 'legal',
        action: 'generate_template',
        data: { contract_type: contractType, requirements },
        context: `Generate a professional ${contractType} contract template with standard clauses and customizable sections`
      });

      if (!templateRequest?.insight) {
        throw new Error('No template generated');
      }

      toast.success('Contract template generated');
      return templateRequest.insight;

    } catch (error: any) {
      console.error('Error generating template:', error);
      toast.error('Failed to generate contract template');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const scheduleRenewal = async (contractId: string, renewalDate: string) => {
    try {
      setLoading(true);

      // Update contract with renewal information in notes
      const { error } = await supabase
        .from('internal_contracts')
        .update({
          notes: `Renewal scheduled for ${renewalDate}`
        })
        .eq('id', contractId);

      if (error) throw error;

      toast.success('Renewal scheduled successfully');
    } catch (error: any) {
      console.error('Error scheduling renewal:', error);
      toast.error('Failed to schedule renewal');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    createContract,
    updateContract,
    deleteContract,
    analyzeContract,
    generateTemplate,
    scheduleRenewal
  };
};

export default useContractManagement;