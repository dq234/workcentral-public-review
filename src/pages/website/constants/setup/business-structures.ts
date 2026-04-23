
// Business structure options by country with updated CAC pricing

export interface BusinessStructure {
  id: string;
  name: string;
  description: string;
  requirements: string[];
  timeframe: string;
  legalProtection: 'none' | 'limited' | 'full';
  taxImplications: string;
  minCapital?: string;
  maxShareholders?: number;
  governance: string;
}

export const countryBusinessStructures: Record<string, BusinessStructure[]> = {
  "NG": [
    {
      id: "business-name",
      name: "Business Name Registration",
      description: "Individual business name registration for sole proprietorship",
      requirements: [
        "Valid ID (National ID, Driver's License, or International Passport)",
        "Passport photograph",
        "Proof of address",
        "Age declaration (if applicable)"
      ],
      timeframe: "1-3 business days",
      legalProtection: "none",
      taxImplications: "Personal income tax applies",
      governance: "Owner has full control and responsibility",
    },
    {
      id: "limited-company",
      name: "Private Limited Company",
      description: "Private limited liability company registration",
      requirements: [
        "Memorandum and Articles of Association",
        "Form CAC 1.1 (Application form)",
        "Evidence of payment of registration fees",
        "Statement of share capital and return of allotment",
        "Particulars of directors",
        "Consent of directors"
      ],
      timeframe: "7-14 business days",
      legalProtection: "full",
      taxImplications: "Corporate tax at 30% (small companies: 20%)",
      minCapital: "₦100,000",
      maxShareholders: 50,
      governance: "Board of directors and shareholders"
    },
    {
      id: "public-company",
      name: "Public Limited Company",
      description: "Public limited liability company registration",
      requirements: [
        "Memorandum and Articles of Association",
        "Form CAC 1.1 (Application form)",
        "Evidence of payment of registration fees",
        "Statement of share capital and return of allotment",
        "Particulars of directors (minimum 3)",
        "Company secretary appointment",
        "Prospectus (if issuing shares to public)"
      ],
      timeframe: "14-21 business days",
      legalProtection: "full",
      taxImplications: "Corporate tax at 30%",
      minCapital: "₦2,000,000",
      governance: "Board of directors, shareholders, and company secretary"
    },
    {
      id: "incorporated-trustees",
      name: "Incorporated Trustees",
      description: "Incorporated trustees for non-profit organizations",
      requirements: [
        "Constitution of the organization",
        "List of trustees (minimum 2)",
        "Evidence of aims and objectives",
        "Form IT 1 (Application form)",
        "Evidence of payment of fees",
        "Consent of trustees"
      ],
      timeframe: "7-14 business days",
      legalProtection: "limited",
      taxImplications: "Exempt from tax (if purely charitable)",
      governance: "Board of trustees"
    },
    {
      id: "limited-partnership",
      name: "Limited Partnership",
      description: "Limited partnership registration",
      requirements: [
        "Partnership agreement",
        "Form LP 1 (Application form)",
        "Evidence of payment of fees",
        "Particulars of general and limited partners",
        "Statement of contribution"
      ],
      timeframe: "5-10 business days",
      legalProtection: "limited",
      taxImplications: "Partnership tax applies",
      governance: "General partners manage, limited partners invest"
    },
    {
      id: "limited-liability-partnership",
      name: "Limited Liability Partnership",
      description: "Limited liability partnership registration",
      requirements: [
        "LLP agreement",
        "Form LLP 1 (Application form)",
        "Evidence of payment of fees",
        "Particulars of partners",
        "Statement of contribution"
      ],
      timeframe: "5-10 business days",
      legalProtection: "limited",
      taxImplications: "Partnership tax with limited liability protection",
      governance: "Partners have equal management rights unless agreed otherwise"
    }
  ]
};

// Helper functions
export const getBusinessStructureById = (countryCode: string, structureId: string) => {
  const structures = countryBusinessStructures[countryCode] || [];
  return structures.find(structure => structure.id === structureId);
};

export const getAvailableStructures = (countryCode: string = "NG") => {
  return countryBusinessStructures[countryCode] || [];
};
