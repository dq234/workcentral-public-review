/**
 * E-Signature Types
 * 
 * Types for the e-signature integration:
 * - Envelope tracking (DocuSign, HelloSign, Adobe, Zoho)
 * - Callback processing
 */

// ============================================
// ESIGN ENVELOPES
// ============================================

export type EsignProvider = 
  | 'docusign' 
  | 'hellosign' 
  | 'adobe' 
  | 'zoho';

export type EsignStatus = 
  | 'created' 
  | 'sent' 
  | 'delivered' 
  | 'viewed' 
  | 'signed' 
  | 'declined' 
  | 'voided' 
  | 'expired' 
  | 'failed';

export type DocumentType = 
  | 'lease_agreement' 
  | 'offer_letter' 
  | 'nda' 
  | 'service_agreement' 
  | 'addendum' 
  | 'other';

export interface EsignEnvelope {
  id: string;
  workspace_id: string | null;
  lease_id: string | null;
  contract_id: string | null;
  document_type: DocumentType | null;
  provider: EsignProvider;
  envelope_id: string | null;
  template_id: string | null;
  status: EsignStatus;
  signers: EsignSigner[] | null;
  signed_at: string | null;
  signed_file_url: string | null;
  signed_file_storage_path: string | null;
  callback_url: string | null;
  last_webhook_at: string | null;
  payload: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface EsignSigner {
  email: string;
  name: string;
  role?: string;
  order?: number;
  status: 'pending' | 'sent' | 'viewed' | 'signed' | 'declined';
  signed_at?: string;
}

export interface CreateEnvelopeParams {
  workspaceId?: string;
  leaseId?: string;
  contractId?: string;
  documentType?: DocumentType;
  provider: EsignProvider;
  templateId?: string;
  signers: Omit<EsignSigner, 'status' | 'signed_at'>[];
  documentUrl?: string;
  callbackUrl?: string;
  metadata?: Record<string, any>;
}

export interface SendEnvelopeResult {
  success: boolean;
  envelopeId?: string;
  error?: string;
  signingUrls?: Record<string, string>;
}

// ============================================
// PROVIDER CONFIGURATION
// ============================================

export interface EsignProviderConfig {
  provider: EsignProvider;
  isConfigured: boolean;
  apiKeySet: boolean;
  webhookConfigured: boolean;
  defaultTemplates: EsignTemplate[];
}

export interface EsignTemplate {
  id: string;
  name: string;
  documentType: DocumentType;
  provider: EsignProvider;
  templateId: string;
  description: string | null;
  signerRoles: string[];
}

// ============================================
// LEASE INTEGRATION
// ============================================

export interface EsignEnvelopeWithLease extends EsignEnvelope {
  lease?: {
    id: string;
    suite_name: string;
    tenant_name: string;
    tenant_email: string;
    start_date: string;
    end_date: string;
    monthly_rent: number;
  };
}

// ============================================
// ADMIN VIEWS
// ============================================

export interface EsignStats {
  total_envelopes: number;
  pending_signature: number;
  signed_this_month: number;
  declined: number;
  envelopes_by_status: Record<EsignStatus, number>;
  envelopes_by_provider: Record<EsignProvider, number>;
  avg_time_to_sign_hours: number;
}

export interface EsignActivity {
  id: string;
  envelope_id: string;
  document_type: DocumentType | null;
  status: EsignStatus;
  signer_email: string | null;
  action: string;
  timestamp: string;
}
