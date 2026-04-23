export type ContractStatus = 'draft' | 'under_review' | 'approved' | 'active' | 'expired' | 'terminated' | 'renewal_due';

export type ContractType = 'nda' | 'service_agreement' | 'employment' | 'vendor' | 'license' | 'partnership' | 'lease' | 'other';

export type CaseStatus = 'open' | 'under_review' | 'in_litigation' | 'settled' | 'closed' | 'appealed';

export type CaseType = 'litigation' | 'arbitration' | 'investigation' | 'compliance' | 'employment' | 'ip' | 'commercial' | 'regulatory';

export type ComplianceStatus = 'compliant' | 'non_compliant' | 'pending_review' | 'remediation_required';

export type DocumentType = 'contract' | 'policy' | 'case_file' | 'compliance_doc' | 'template' | 'correspondence' | 'evidence';

export type LegalRole = 'legal_admin' | 'general_counsel' | 'lawyer' | 'compliance_officer' | 'paralegal' | 'legal_staff';

export interface Contract {
  id: string;
  title: string;
  counterparty: string;
  contract_type: string;
  value?: number;
  currency?: string;
  start_date?: string;
  end_date?: string;
  status: string;
  owner_id?: string;
  document_url?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  // Extended fields for UI compatibility
  parties?: Party[];
  auto_renewal?: boolean;
  renewal_notice_period?: number;
  key_terms?: KeyTerm[];
  clauses?: Clause[];
  documents?: ContractDocument[];
  approval_workflow?: ApprovalStep[];
  risk_score?: number;
  compliance_status?: ComplianceStatus;
  tags?: string[];
  created_by?: string;
  assigned_lawyer?: string;
  client_id?: string;
  workspace_id?: string;
}

export interface Party {
  id: string;
  name: string;
  type: 'individual' | 'company';
  role: 'client' | 'counterparty' | 'vendor' | 'partner';
  contact_info: ContactInfo;
  signatory?: string;
  entity_type?: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
}

export interface KeyTerm {
  id: string;
  term: string;
  value: string;
  description?: string;
  risk_level: 'low' | 'medium' | 'high';
}

export interface Clause {
  id: string;
  title: string;
  content: string;
  category: string;
  risk_score: number;
  suggestions?: string[];
  is_standard: boolean;
  alternatives?: string[];
}

export interface ContractDocument {
  id: string;
  name: string;
  type: 'main_contract' | 'amendment' | 'exhibit' | 'signature_page';
  file_path: string;
  version: number;
  size: number;
  mime_type: string;
  checksum: string;
  uploaded_by: string;
  uploaded_at: string;
}

export interface ApprovalStep {
  id: string;
  step_name: string;
  approver_role: LegalRole;
  approver_id?: string;
  status: 'pending' | 'approved' | 'rejected' | 'skipped';
  comments?: string;
  approved_at?: string;
  order_index: number;
}

export interface CaseMatter {
  id: string;
  case_number: string;
  title: string;
  case_type: CaseType;
  status: CaseStatus;
  priority: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  parties: Party[];
  jurisdiction: string;
  court?: string;
  judge?: string;
  opposing_counsel?: string;
  internal_counsel: string;
  client_id?: string;
  estimated_value?: number;
  actual_costs?: number;
  probability_of_success?: number;
  key_dates: CaseDate[];
  documents: CaseDocument[];
  tasks: CaseTask[];
  timeline: CaseEvent[];
  settlement_amount?: number;
  outcome?: string;
  lessons_learned?: string;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export interface CaseDate {
  id: string;
  date_type: 'filing' | 'hearing' | 'deadline' | 'discovery' | 'trial' | 'settlement' | 'appeal';
  date: string;
  description: string;
  location?: string;
  reminder_days?: number;
}

export interface CaseDocument {
  id: string;
  name: string;
  category: 'pleading' | 'discovery' | 'evidence' | 'correspondence' | 'order' | 'brief';
  file_path: string;
  confidential: boolean;
  privilege_claimed: boolean;
  uploaded_by: string;
  uploaded_at: string;
}

export interface CaseTask {
  id: string;
  title: string;
  description?: string;
  assigned_to: string;
  due_date?: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  hours_estimated?: number;
  hours_actual?: number;
  billable: boolean;
  completed_at?: string;
}

export interface CaseEvent {
  id: string;
  event_type: 'created' | 'status_change' | 'document_added' | 'hearing' | 'settlement' | 'judgment';
  description: string;
  event_date: string;
  created_by: string;
  metadata?: Record<string, any>;
}

export interface ComplianceItem {
  id: string;
  title: string;
  regulation: string;
  requirement: string;
  status: ComplianceStatus;
  risk_level: 'low' | 'medium' | 'high' | 'critical';
  owner: string;
  due_date?: string;
  last_review_date?: string;
  next_review_date?: string;
  evidence_documents: string[];
  remediation_plan?: string;
  notes?: string;
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export interface PolicyDocument {
  id: string;
  title: string;
  category: string;
  version: string;
  effective_date: string;
  review_date: string;
  owner: string;
  status: 'draft' | 'active' | 'archived';
  approval_required: boolean;
  acknowledgment_required: boolean;
  content: string;
  file_path?: string;
  acknowledged_by: PolicyAcknowledgment[];
  workspace_id: string;
  created_at: string;
  updated_at: string;
}

export interface PolicyAcknowledgment {
  user_id: string;
  acknowledged_at: string;
  version: string;
  ip_address?: string;
}

export interface LegalMetrics {
  contracts: {
    total: number;
    by_status: Record<ContractStatus, number>;
    by_type: Record<ContractType, number>;
    total_value: number;
    expiring_soon: number;
    renewal_pipeline: number;
    avg_negotiation_time: number;
  };
  cases: {
    total: number;
    active: number;
    by_status: Record<CaseStatus, number>;
    by_type: Record<CaseType, number>;
    avg_resolution_time: number;
    success_rate: number;
    total_legal_spend: number;
  };
  compliance: {
    total_items: number;
    compliant: number;
    non_compliant: number;
    pending_review: number;
    overall_score: number;
    high_risk_items: number;
  };
  documents: {
    total: number;
    by_type: Record<DocumentType, number>;
    storage_used: number;
    recent_uploads: number;
  };
}

export interface AIContractAnalysis {
  risk_score: number;
  key_risks: string[];
  missing_clauses: string[];
  suggested_amendments: string[];
  compliance_issues: string[];
  negotiation_priorities: string[];
  benchmark_comparison?: {
    market_standard: boolean;
    favorable_terms: string[];
    unfavorable_terms: string[];
  };
}

export interface LegalWorkflowTemplate {
  id: string;
  name: string;
  description: string;
  trigger_type: 'manual' | 'contract_type' | 'case_type' | 'compliance_event';
  steps: WorkflowStep[];
  roles_required: LegalRole[];
  estimated_duration: number;
  is_active: boolean;
}

export interface WorkflowStep {
  id: string;
  name: string;
  type: 'approval' | 'review' | 'task' | 'notification' | 'ai_analysis';
  assigned_role: LegalRole;
  estimated_hours: number;
  parallel_execution: boolean;
  required_documents: string[];
  checklist_items: string[];
  ai_assistance: boolean;
}

// Legal Case interface for case tracking
export interface LegalCase {
  id: string;
  title: string;
  case_number: string;
  case_type: CaseType;
  status: CaseStatus;
  client_id?: string;
  opposing_party?: string;
  case_value?: number;
  currency?: string;
  description?: string;
  assigned_counsel?: string;
  court_jurisdiction?: string;
  filing_date?: string;
  next_hearing?: string;
  priority?: 'low' | 'medium' | 'high';
  created_at?: string;
  updated_at?: string;
}

// Compliance requirement interface
export interface ComplianceRequirement {
  id: string;
  title: string;
  description: string;
  regulation_type: string;
  status: string;
  due_date: string;
  priority: 'low' | 'medium' | 'high';
  responsible_party: string;
  compliance_score: number;
  created_at: string;
  updated_at: string;
}

// Compliance audit interface
export interface ComplianceAudit {
  id: string;
  audit_type: 'internal' | 'external';
  scope: string;
  auditor: string;
  start_date: string;
  end_date?: string;
  status: 'planned' | 'in_progress' | 'completed';
  findings_count: number;
  high_risk_findings: number;
  medium_risk_findings: number;
  low_risk_findings: number;
  overall_rating?: string;
  created_at: string;
  updated_at: string;
}

export interface LegalNotification {
  id: string;
  type: 'contract_expiry' | 'approval_needed' | 'case_update' | 'compliance_due' | 'document_review';
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  recipient_id: string;
  related_entity_id?: string;
  related_entity_type?: 'contract' | 'case' | 'compliance' | 'document';
  action_required: boolean;
  action_url?: string;
  read: boolean;
  created_at: string;
}