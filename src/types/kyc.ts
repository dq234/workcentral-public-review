export type KYCDocumentCategory = 'company' | 'identity' | 'address' | 'branding';
export type KYCDocumentStatus = 'pending' | 'verified' | 'rejected';
export type KYCVerificationStatus = 'pending' | 'in_progress' | 'verified' | 'failed';
export type IDDocumentType = 'nin' | 'voters_card' | 'international_passport';
export type UtilityBillType = 'phcn' | 'waste_management' | 'water_board' | 'other';
export type ClientType = 'nigerian' | 'foreign';
export type BusinessType = 'registered' | 'sole_proprietor' | 'individual';

export interface KYCDocument {
  id: string;
  customer_id: string;
  subscription_id?: string;
  document_category: KYCDocumentCategory;
  document_type: string;
  document_number?: string;
  file_name: string;
  storage_path: string;
  file_size_bytes?: number;
  mime_type?: string;
  status: KYCDocumentStatus;
  verified_at?: string;
  verified_by?: string;
  rejection_reason?: string;
  metadata?: Record<string, unknown>;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

export interface KYCVerification {
  id: string;
  customer_id: string;
  subscription_id?: string;
  status: KYCVerificationStatus;
  submitted_at?: string;
  reviewed_at?: string;
  reviewed_by?: string;
  review_notes?: string;
  client_type: ClientType;
  business_type: BusinessType;
  documents_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface KYCFormData {
  clientType: ClientType;
  businessType: BusinessType;
  
  // Company documents (for registered businesses)
  cacCertificate?: File;
  cacNumber?: string;
  memart?: File;
  directorsForm?: File;
  
  // Identity documents
  idDocumentType: IDDocumentType;
  idDocument?: File;
  idNumber?: string;
  nationality?: string;
  
  // Address verification
  utilityBillType: UtilityBillType;
  utilityBill?: File;
  billDate?: string;
  
  // Branding
  companyLogo?: File;
  letterhead?: File;
}

export interface KYCStepProps {
  formData: KYCFormData;
  onUpdate: (updates: Partial<KYCFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  isSubmitting?: boolean;
}

export interface DocumentRequirement {
  id: string;
  category: KYCDocumentCategory;
  type: string;
  label: string;
  description: string;
  required: boolean;
  acceptedFormats: string[];
  maxSizeMB: number;
  requiresNumber?: boolean;
  numberLabel?: string;
  numberPlaceholder?: string;
}

export const COMPANY_DOCUMENT_REQUIREMENTS: DocumentRequirement[] = [
  {
    id: 'cac_certificate',
    category: 'company',
    type: 'cac_certificate',
    label: 'CAC Certificate',
    description: 'Certificate of Incorporation from Corporate Affairs Commission',
    required: true,
    acceptedFormats: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeMB: 5,
    requiresNumber: true,
    numberLabel: 'RC Number',
    numberPlaceholder: 'e.g., RC 1234567'
  },
  {
    id: 'memart',
    category: 'company',
    type: 'memart',
    label: 'Memorandum & Articles (MEMART)',
    description: 'Memorandum and Articles of Association',
    required: true,
    acceptedFormats: ['application/pdf'],
    maxSizeMB: 10
  },
  {
    id: 'directors_form',
    category: 'company',
    type: 'directors_form',
    label: 'Directors List (Form CAC 7)',
    description: 'Particulars of Directors document',
    required: true,
    acceptedFormats: ['image/jpeg', 'image/png', 'application/pdf'],
    maxSizeMB: 5
  }
];

export const IDENTITY_DOCUMENT_OPTIONS = {
  nigerian: [
    { value: 'nin', label: 'National Identification Number (NIN) Slip', description: 'Issued by NIMC' },
    { value: 'voters_card', label: "Voter's Card (PVC)", description: 'Permanent Voter Card from INEC' }
  ],
  foreign: [
    { value: 'international_passport', label: 'International Passport', description: 'Valid passport with visa (if applicable)' }
  ]
} as const;

export const UTILITY_BILL_OPTIONS = [
  { value: 'phcn', label: 'Electricity Bill (PHCN/DisCo)', description: 'From any distribution company' },
  { value: 'waste_management', label: 'Waste Management Bill', description: 'LAWMA or state equivalent' },
  { value: 'water_board', label: 'Water Board Bill', description: 'State water corporation bill' },
  { value: 'other', label: 'Other Utility Bill', description: 'Internet, cable TV, etc.' }
] as const;
