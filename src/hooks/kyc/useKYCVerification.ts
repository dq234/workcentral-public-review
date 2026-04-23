import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import type { KYCVerification, KYCVerificationStatus, ClientType, BusinessType, KYCDocument } from '@/types/kyc';

/**
 * Validates that all required documents are uploaded based on client/business type
 */
const validateDocumentsComplete = (
  documents: KYCDocument[],
  clientType: ClientType,
  businessType: BusinessType
): { isComplete: boolean; missing: string[] } => {
  const missing: string[] = [];
  
  // Identity document - always required (at least one)
  const hasIdentity = documents.some(d => d.document_category === 'identity');
  if (!hasIdentity) {
    missing.push(clientType === 'nigerian' ? 'NIN or Voter\'s Card' : 'International Passport');
  }
  
  // Address verification - required for Nigerian clients
  if (clientType === 'nigerian') {
    const hasAddress = documents.some(d => d.document_category === 'address');
    if (!hasAddress) {
      missing.push('Utility Bill');
    }
  }
  
  // Company documents - required for registered businesses
  if (businessType === 'registered') {
    const companyDocs = documents.filter(d => d.document_category === 'company');
    const docTypes = companyDocs.map(d => d.document_type);
    
    if (!docTypes.includes('cac_certificate')) missing.push('CAC Certificate');
    if (!docTypes.includes('memart')) missing.push('MEMART');
    if (!docTypes.includes('directors_form')) missing.push('Directors Form (CAC 7)');
  }
  
  return { isComplete: missing.length === 0, missing };
};

export const useKYCVerification = (customerId?: string, subscriptionId?: string) => {
  const [verification, setVerification] = useState<KYCVerification | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchVerification = useCallback(async () => {
    if (!customerId) return;
    
    setLoading(true);
    try {
      let query = supabase
        .from('vo_kyc_verifications')
        .select('*')
        .eq('customer_id', customerId);

      if (subscriptionId) {
        query = query.eq('subscription_id', subscriptionId);
      }

      const { data, error } = await query.order('created_at', { ascending: false }).limit(1).single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
      setVerification(data as KYCVerification | null);
    } catch (error) {
      console.error('Error fetching KYC verification:', error);
    } finally {
      setLoading(false);
    }
  }, [customerId, subscriptionId]);

  const createVerification = useCallback(async (
    clientType: ClientType,
    businessType: BusinessType
  ): Promise<KYCVerification | null> => {
    if (!customerId) return null;

    try {
      const { data, error } = await supabase
        .from('vo_kyc_verifications')
        .insert({
          customer_id: customerId,
          subscription_id: subscriptionId,
          client_type: clientType,
          business_type: businessType,
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;
      setVerification(data as KYCVerification);
      return data as KYCVerification;
    } catch (error) {
      console.error('Error creating verification:', error);
      toast({
        title: 'Error',
        description: 'Failed to initialize verification',
        variant: 'destructive'
      });
      return null;
    }
  }, [customerId, subscriptionId, toast]);

  const updateVerification = useCallback(async (
    updates: Partial<Pick<KYCVerification, 'client_type' | 'business_type' | 'documents_complete'>>
  ): Promise<boolean> => {
    if (!verification?.id) return false;

    try {
      const { error } = await supabase
        .from('vo_kyc_verifications')
        .update(updates)
        .eq('id', verification.id);

      if (error) throw error;
      
      setVerification(prev => prev ? { ...prev, ...updates } : null);
      return true;
    } catch (error) {
      console.error('Error updating verification:', error);
      return false;
    }
  }, [verification?.id]);

  const submitForReview = useCallback(async (documents: KYCDocument[]): Promise<boolean> => {
    if (!verification?.id) return false;

    // Validate required documents are uploaded
    const { isComplete, missing } = validateDocumentsComplete(
      documents,
      verification.client_type as ClientType,
      verification.business_type as BusinessType
    );

    if (!isComplete) {
      toast({
        title: 'Missing Required Documents',
        description: `Please upload: ${missing.join(', ')}`,
        variant: 'destructive'
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('vo_kyc_verifications')
        .update({
          status: 'in_progress',
          submitted_at: new Date().toISOString(),
          documents_complete: true
        })
        .eq('id', verification.id);

      if (error) throw error;

      // Also update subscription verification status
      if (subscriptionId) {
        await supabase
          .from('vo_subscriptions')
          .update({ verification_status: 'in_progress' })
          .eq('id', subscriptionId);
      }

      setVerification(prev => prev ? {
        ...prev,
        status: 'in_progress' as KYCVerificationStatus,
        submitted_at: new Date().toISOString(),
        documents_complete: true
      } : null);

      toast({
        title: 'Documents Submitted',
        description: 'Your documents have been submitted for verification. We\'ll notify you once reviewed.'
      });

      return true;
    } catch (error) {
      console.error('Error submitting for review:', error);
      toast({
        title: 'Submission Failed',
        description: 'Failed to submit documents for review',
        variant: 'destructive'
      });
      return false;
    }
  }, [verification, subscriptionId, toast]);

  const getRequiredDocuments = useCallback((clientType: ClientType, businessType: BusinessType) => {
    const required: string[] = [];
    
    // Identity document - always required
    if (clientType === 'nigerian') {
      required.push('nin', 'voters_card'); // Either one
    } else {
      required.push('international_passport');
    }
    
    // Address verification - required for all except foreign clients
    if (clientType === 'nigerian') {
      required.push('utility_bill');
    }
    
    // Company documents - only for registered businesses
    if (businessType === 'registered') {
      required.push('cac_certificate', 'memart', 'directors_form');
    }
    
    // Logo - optional but recommended
    // required.push('company_logo');
    
    return required;
  }, []);

  useEffect(() => {
    fetchVerification();
  }, [fetchVerification]);

  return {
    verification,
    loading,
    fetchVerification,
    createVerification,
    updateVerification,
    submitForReview,
    getRequiredDocuments,
    isPending: verification?.status === 'pending',
    isInProgress: verification?.status === 'in_progress',
    isVerified: verification?.status === 'verified',
    isFailed: verification?.status === 'failed'
  };
};
