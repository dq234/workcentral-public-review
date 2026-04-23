
export type PartnershipType = 'franchise' | 'landlord_operator' | 'agent' | 'referral' | 'community';
export type PartnershipStatus = 'pending' | 'active' | 'suspended' | 'terminated';
export type CommissionStatus = 'pending' | 'approved' | 'paid' | 'disputed';
export type ApplicationStatus = 'submitted' | 'under_review' | 'approved' | 'rejected';

export interface Partnership {
  id: string;
  partner_name: string;
  partner_type: PartnershipType;
  status: PartnershipStatus;
  contact_email: string;
  contact_phone?: string;
  contact_person?: string;
  company_name?: string;
  address?: any;
  territory?: any;
  commission_rate?: number; // Make this optional
  created_at: string;
  updated_at: string;
  created_by?: string;
  metadata?: any;
}

export interface PartnershipApplication {
  id: string;
  applicant_name: string;
  applicant_email: string;
  applicant_phone?: string;
  partnership_type: PartnershipType;
  status: ApplicationStatus;
  application_data: any;
  reviewed_by?: string;
  reviewed_at?: string;
  review_notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Commission {
  id: string;
  partnership_id: string;
  amount: number;
  commission_rate: number;
  base_amount: number;
  status: CommissionStatus;
  transaction_reference?: string;
  customer_reference?: string;
  service_type?: string;
  earned_at: string;
  paid_at?: string;
  payment_reference?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Referral {
  id: string;
  referrer_id: string;
  referral_code: string;
  referred_customer_email?: string;
  referred_customer_name?: string;
  conversion_date?: string;
  commission_earned: number;
  service_purchased?: string;
  purchase_amount?: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PartnershipMetric {
  id: string;
  partnership_id: string;
  metric_type: string;
  metric_value: number;
  metric_date: string;
  additional_data?: any;
  created_at: string;
}
