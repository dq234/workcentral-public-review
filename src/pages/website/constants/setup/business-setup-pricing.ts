
// Business setup pricing constants based on CAC updated fees (August 2024) with 40% margin

export interface BusinessSetupPricing {
  basePrice: number;
  documentManagement: number;
  expeditedProcessing: number;
  additionalFee?: number;
  total?: number;
  description?: string;
  shareCapitalInfo?: string;
  cacFee?: number; // Original CAC fee for reference
}

// CAC Updated Fees (August 2024) with 40% margin applied
export const businessStructurePricing: Record<string, BusinessSetupPricing> = {
  "business-name": {
    basePrice: 14000, // CAC: ₦10,000 + 40% = ₦14,000
    cacFee: 10000,
    documentManagement: 7000,
    expeditedProcessing: 14000,
    additionalFee: 0,
    total: 14000,
    description: "Individual business name registration for sole proprietorship",
    shareCapitalInfo: "No share capital required"
  },
  "limited-company": {
    basePrice: 140000, // CAC: ₦100,000 + 40% = ₦140,000
    cacFee: 100000,
    documentManagement: 21000,
    expeditedProcessing: 35000,
    additionalFee: 140000,
    total: 140000,
    description: "Private limited liability company registration",
    shareCapitalInfo: "Minimum share capital: ₦100,000"
  },
  "public-company": {
    basePrice: 280000, // CAC: ₦200,000 + 40% = ₦280,000
    cacFee: 200000,
    documentManagement: 35000,
    expeditedProcessing: 56000,
    additionalFee: 280000,
    total: 280000,
    description: "Public limited liability company registration",
    shareCapitalInfo: "Minimum share capital: ₦2,000,000"
  },
  "incorporated-trustees": {
    basePrice: 42000, // CAC: ₦30,000 + 40% = ₦42,000
    cacFee: 30000,
    documentManagement: 28000,
    expeditedProcessing: 49000,
    additionalFee: 42000,
    total: 42000,
    description: "Incorporated trustees for non-profit organizations",
    shareCapitalInfo: "No share capital required (non-profit)"
  },
  "limited-partnership": {
    basePrice: 70000, // CAC: ₦50,000 + 40% = ₦70,000
    cacFee: 50000,
    documentManagement: 21000,
    expeditedProcessing: 35000,
    additionalFee: 70000,
    total: 70000,
    description: "Limited partnership registration",
    shareCapitalInfo: "Partnership agreement required"
  },
  "limited-liability-partnership": {
    basePrice: 70000, // CAC: ₦50,000 + 40% = ₦70,000
    cacFee: 50000,
    documentManagement: 21000,
    expeditedProcessing: 35000,
    additionalFee: 70000,
    total: 70000,
    description: "Limited liability partnership registration",
    shareCapitalInfo: "LLP agreement required"
  }
};

// Additional CAC services with 40% margin
export const additionalCACServices = {
  "name-reservation": {
    basePrice: 1400, // CAC: ₦1,000 + 40% = ₦1,400
    cacFee: 1000,
    description: "Company name reservation (60 days)"
  },
  "change-of-name": {
    basePrice: 14000, // CAC: ₦10,000 + 40% = ₦14,000
    cacFee: 10000,
    description: "Company name change"
  },
  "increase-share-capital": {
    basePrice: 14000, // CAC: ₦10,000 + 40% = ₦14,000
    cacFee: 10000,
    description: "Increase in authorized share capital"
  },
  "change-of-address": {
    basePrice: 7000, // CAC: ₦5,000 + 40% = ₦7,000
    cacFee: 5000,
    description: "Change of registered address"
  },
  "annual-returns": {
    basePrice: 14000, // CAC: ₦10,000 + 40% = ₦14,000
    cacFee: 10000,
    description: "Filing of annual returns"
  },
  "certified-true-copy": {
    basePrice: 2800, // CAC: ₦2,000 + 40% = ₦2,800
    cacFee: 2000,
    description: "Certified true copy of documents"
  },
  "status-report": {
    basePrice: 7000, // CAC: ₦5,000 + 40% = ₦7,000
    cacFee: 5000,
    description: "Company status enquiry report"
  }
};

// Export aliases for backward compatibility
export const businessTypePricing = businessStructurePricing;
export const companyTypePricing = businessStructurePricing;

export const documentPricing = {
  baseProcessing: 7000,
  expedited: 14000,
  basicDocuments: 7000
};

export const getCompanyTypeOptions = () => {
  return Object.keys(businessStructurePricing).map(key => ({
    id: key,
    name: key.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    pricing: businessStructurePricing[key]
  }));
};

export const calculateRegistrationCost = (
  isRegistered: boolean,
  companyType?: string,
  includeDocumentManagement: boolean = false,
  registrationStatus?: { companyType?: string }
) => {
  if (isRegistered) {
    return businessStructurePricing["business-name"]?.documentManagement || 7000;
  }
  
  const selectedType = companyType || registrationStatus?.companyType || "business-name";
  const pricing = businessStructurePricing[selectedType];
  
  if (!pricing) {
    return businessStructurePricing["business-name"].basePrice;
  }
  
  let cost = pricing.basePrice;
  
  if (includeDocumentManagement) {
    cost += pricing.documentManagement;
  }
  
  return cost;
};

export const getExpeditedProcessingCost = (companyType: string) => {
  const pricing = businessStructurePricing[companyType];
  return pricing?.expeditedProcessing || 14000;
};

// New helper functions for the updated pricing
export const getCACFee = (companyType: string) => {
  const pricing = businessStructurePricing[companyType];
  return pricing?.cacFee || 0;
};

export const getMarginAmount = (companyType: string) => {
  const pricing = businessStructurePricing[companyType];
  if (!pricing?.cacFee) return 0;
  return pricing.basePrice - pricing.cacFee;
};

export const getAllServices = () => {
  return {
    businessStructures: businessStructurePricing,
    additionalServices: additionalCACServices
  };
};
