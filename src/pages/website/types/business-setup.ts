export interface CompanyRegistrationStatus {
  isRegistered: boolean;
  companyType?: string;
}

export interface BusinessNameCheckResult {
  available: boolean;
  similarNames?: string[];
  suggestedNames?: string[];
  suggestions?: string[]; // Added for backward compatibility
  domainAvailable?: boolean;
  socialMediaAvailable?: {
    facebook?: boolean;
    twitter?: boolean;
    instagram?: boolean;
    linkedin?: boolean;
  };
  socialMediaAvailability?: Record<string, boolean>; // Added for backward compatibility
}

export interface BusinessFormData {
  businessName?: string;
  industry?: string;
  structure?: string;
  description?: string;
  country?: string;
  contactEmail?: string;
  email_address?: string;
}

export interface VirtualOfficeData {
  plan: string;
  address: string;
  mailHandling: boolean;
  phoneService: boolean;
  receptionService: boolean;
}

export interface DigitalToolsData {
  email: boolean;
  website: boolean;
  crm: boolean;
  accounting: boolean;
  marketingTools: boolean;
  [key: string]: boolean;
}

export interface BusinessSetupSummary {
  totalCost: number;
  selectedServices: Array<{ name: string; price: number }>;
  paymentOption: string;
  virtualOfficePlan?: string;
  digitalTools?: Record<string, boolean>;
  businessStructure?: string;
}

export interface SetupStep {
  id: string;
  title: string;
  description: string;
  completed?: boolean;
}

