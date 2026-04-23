/**
 * CRM Provider Adapter Interface
 * Provider-agnostic interface for CRM operations
 */

export interface CRMLeadData {
  id: string;
  full_name?: string | null;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  source?: string | null;
  service_interest?: string | null;
  landing_url?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  metadata?: Record<string, unknown>;
}

export interface CRMContactData extends CRMLeadData {
  lead_id?: string;
}

export interface CRMDealData {
  lead_id: string;
  contact_id?: string;
  title: string;
  amount?: number;
  stage?: string;
  expected_close_date?: string;
}

export interface CRMNoteData {
  entity_type: 'lead' | 'contact' | 'deal';
  entity_id: string;
  title?: string;
  content: string;
}

export interface CRMSyncResult {
  success: boolean;
  external_id?: string;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  raw_response?: unknown;
}

/**
 * CRM Provider Adapter Interface
 * All CRM providers must implement this interface
 */
export interface CRMProviderAdapter {
  /** Provider name for identification */
  readonly provider: string;
  
  /** Check if the provider is properly configured */
  isConfigured(): Promise<boolean>;
  
  /** Create or update a lead in the CRM */
  upsertLead(data: CRMLeadData): Promise<CRMSyncResult>;
  
  /** Create or update a contact in the CRM */
  upsertContact(data: CRMContactData): Promise<CRMSyncResult>;
  
  /** Create a deal/opportunity in the CRM */
  createDeal(data: CRMDealData): Promise<CRMSyncResult>;
  
  /** Add a note to an entity in the CRM */
  addNote(data: CRMNoteData): Promise<CRMSyncResult>;
  
  /** Get lead by external ID */
  getLead(externalId: string): Promise<CRMLeadData | null>;
  
  /** Get contact by external ID */
  getContact(externalId: string): Promise<CRMContactData | null>;
}

/**
 * CRM Configuration for database storage
 */
export interface CRMConnectorConfig {
  id: string;
  provider: 'zoho' | 'salesforce' | 'hubspot' | 'pipedrive';
  is_enabled: boolean;
  config: Record<string, unknown>;
  workspace_id?: string;
}

/**
 * CRM External Link for tracking synced entities
 */
export interface CRMExternalLink {
  id: string;
  lead_id: string;
  provider: string;
  external_lead_id?: string;
  external_contact_id?: string;
  external_deal_id?: string;
  external_account_id?: string;
  last_synced_at?: string;
  sync_status: 'pending' | 'ok' | 'failed';
  error_last?: Record<string, unknown>;
}

/**
 * CRM Sync Job for async processing
 */
export interface CRMSyncJob {
  id: string;
  provider: 'zoho' | 'salesforce' | 'hubspot' | 'pipedrive';
  lead_id: string;
  job_type: 'upsert_lead' | 'upsert_contact' | 'create_deal' | 'add_note';
  status: 'queued' | 'processing' | 'success' | 'failed';
  attempts: number;
  max_attempts: number;
  next_retry_at?: string;
  error?: Record<string, unknown>;
  request_payload?: Record<string, unknown>;
  response_payload?: Record<string, unknown>;
}
