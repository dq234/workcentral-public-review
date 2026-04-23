import { getCurrentLocale, getLocaleInfo } from '@/lib/i18n';

// Regional compliance frameworks and requirements
export const COMPLIANCE_FRAMEWORKS = {
  // United States
  US: {
    region: 'United States',
    frameworks: [
      {
        name: 'SOX (Sarbanes-Oxley)',
        description: 'Financial reporting and corporate governance',
        applicability: 'Public companies',
        requirements: ['Financial controls', 'Audit requirements', 'Executive certifications'],
        penalties: 'Up to $25M + 20 years imprisonment',
        implementation: 'Mandatory for public companies, recommended for others'
      },
      {
        name: 'CCPA (California Consumer Privacy Act)',
        description: 'Consumer data privacy rights',
        applicability: 'Businesses serving California residents',
        requirements: ['Privacy notices', 'Data deletion rights', 'Opt-out mechanisms'],
        penalties: 'Up to $7,500 per violation',
        implementation: 'Required for CA businesses with >$25M revenue or 50K+ consumers'
      },
      {
        name: 'HIPAA',
        description: 'Health information privacy protection',
        applicability: 'Healthcare entities and business associates',
        requirements: ['Data encryption', 'Access controls', 'Breach notifications'],
        penalties: 'Up to $1.5M per incident',
        implementation: 'Required for healthcare-related services'
      },
      {
        name: 'PCI DSS',
        description: 'Payment card industry security standards',
        applicability: 'Any business processing card payments',
        requirements: ['Secure networks', 'Cardholder data protection', 'Regular security testing'],
        penalties: 'Fines from $5K-$100K per month',
        implementation: 'Mandatory for all payment processors'
      }
    ],
    businessRegistration: {
      requirements: ['EIN (Employer Identification Number)', 'State registration', 'Local permits'],
      timeframe: '1-4 weeks',
      costs: '$50-$500 depending on state and business type'
    },
    taxation: {
      federal: { rate: '21%', type: 'Corporate income tax' },
      state: { rate: '0-13.3%', type: 'Varies by state' },
      local: { rate: '0-4%', type: 'Local taxes' },
      salesTax: '0-11%',
      filingRequirements: 'Quarterly federal, annual state (varies)'
    },
    employmentLaw: {
      minimumWage: '$7.25/hour (federal), higher in many states',
      overtime: 'Time and a half after 40 hours/week',
      benefits: 'Health insurance (50+ employees), unemployment insurance',
      discrimination: 'EEOC compliance required'
    }
  },

  // European Union
  EU: {
    region: 'European Union',
    frameworks: [
      {
        name: 'GDPR (General Data Protection Regulation)',
        description: 'Comprehensive data protection regulation',
        applicability: 'All businesses processing EU resident data',
        requirements: ['Consent mechanisms', 'Data portability', 'Privacy by design', 'DPO appointment'],
        penalties: 'Up to 4% of global revenue or €20M',
        implementation: 'Mandatory for all EU data processing'
      },
      {
        name: 'PSD2 (Payment Services Directive)',
        description: 'Payment services and consumer protection',
        applicability: 'Payment service providers',
        requirements: ['Strong customer authentication', 'Open banking APIs', 'Consumer protection'],
        penalties: 'Up to €5M or 10% of annual turnover',
        implementation: 'Required for financial services'
      },
      {
        name: 'MiFID II',
        description: 'Markets in Financial Instruments Directive',
        applicability: 'Investment firms and trading venues',
        requirements: ['Best execution', 'Transparency', 'Investor protection'],
        penalties: 'Administrative sanctions and criminal penalties',
        implementation: 'Mandatory for investment services'
      },
      {
        name: 'Digital Services Act (DSA)',
        description: 'Digital platform governance and content moderation',
        applicability: 'Digital service providers',
        requirements: ['Content moderation', 'Transparency reporting', 'Risk assessments'],
        penalties: 'Up to 6% of global turnover',
        implementation: 'Phased implementation 2022-2024'
      }
    ],
    businessRegistration: {
      requirements: ['VAT registration', 'Company registration in member state', 'Data protection registration'],
      timeframe: '2-6 weeks depending on country',
      costs: '€100-€2000 depending on country and structure'
    },
    taxation: {
      corporate: { rate: '19-31.4%', type: 'Corporate income tax (varies by country)' },
      vat: { rate: '17-27%', type: 'Value Added Tax' },
      digital: { rate: '3-7%', type: 'Digital Services Tax (some countries)' },
      filingRequirements: 'Annual corporate, quarterly/monthly VAT'
    },
    employmentLaw: {
      workingTime: '48 hours/week maximum (EU directive)',
      vacation: 'Minimum 4 weeks paid annual leave',
      benefits: 'Social security, health insurance (varies by country)',
      termination: 'Notice periods and severance (varies by country)'
    }
  },

  // United Kingdom (Post-Brexit)
  UK: {
    region: 'United Kingdom',
    frameworks: [
      {
        name: 'UK GDPR',
        description: 'UK version of GDPR post-Brexit',
        applicability: 'All businesses processing UK resident data',
        requirements: ['Consent mechanisms', 'Data portability', 'Privacy by design', 'UK representative'],
        penalties: 'Up to 4% of global revenue or £17.5M',
        implementation: 'Mandatory for all UK data processing'
      },
      {
        name: 'Financial Services and Markets Act',
        description: 'Financial services regulation',
        applicability: 'Financial service providers',
        requirements: ['FCA authorization', 'Consumer protection', 'Market conduct rules'],
        penalties: 'Unlimited fines and criminal sanctions',
        implementation: 'Required for financial services'
      },
      {
        name: 'Companies Act 2006',
        description: 'Corporate governance and reporting',
        applicability: 'All UK companies',
        requirements: ['Annual returns', 'Director duties', 'Shareholder rights'],
        penalties: 'Fines and potential disqualification',
        implementation: 'Mandatory for all UK companies'
      }
    ],
    businessRegistration: {
      requirements: ['Companies House registration', 'VAT registration (if applicable)', 'PAYE setup'],
      timeframe: '24 hours - 2 weeks',
      costs: '£12-£40 for company registration, additional costs for professional services'
    },
    taxation: {
      corporate: { rate: '19-25%', type: 'Corporation Tax' },
      vat: { rate: '20%', type: 'Value Added Tax' },
      dividend: { rate: '8.75-39.35%', type: 'Dividend tax' },
      filingRequirements: 'Annual corporation tax, quarterly/monthly VAT'
    },
    employmentLaw: {
      minimumWage: '£10.42/hour (2023 rates)',
      workingTime: '48 hours/week average',
      vacation: '5.6 weeks (28 days) minimum',
      benefits: 'Auto-enrollment pension, statutory sick pay'
    }
  },

  // Asia-Pacific - Singapore
  APAC_SG: {
    region: 'Singapore',
    frameworks: [
      {
        name: 'PDPA (Personal Data Protection Act)',
        description: 'Personal data protection framework',
        applicability: 'Organizations collecting/using personal data in Singapore',
        requirements: ['Consent management', 'Data protection policies', 'Breach notifications'],
        penalties: 'Up to S$1M per breach',
        implementation: 'Mandatory for data processing organizations'
      },
      {
        name: 'MAS Regulations',
        description: 'Monetary Authority of Singapore financial regulations',
        applicability: 'Financial institutions and fintech companies',
        requirements: ['Capital requirements', 'Risk management', 'Technology risk management'],
        penalties: 'Fines up to S$1M and license revocation',
        implementation: 'Required for financial services'
      },
      {
        name: 'Cybersecurity Act',
        description: 'National cybersecurity framework',
        applicability: 'Critical information infrastructure operators',
        requirements: ['Cybersecurity measures', 'Incident reporting', 'Audits'],
        penalties: 'Fines up to S$1M',
        implementation: 'Mandatory for critical infrastructure'
      }
    ],
    businessRegistration: {
      requirements: ['ACRA registration', 'GST registration (if applicable)', 'Work permits for foreign employees'],
      timeframe: '1-3 business days',
      costs: 'S$300-S$2000 depending on structure'
    },
    taxation: {
      corporate: { rate: '17%', type: 'Corporate Income Tax' },
      gst: { rate: '8%', type: 'Goods and Services Tax' },
      withholding: { rate: '0-20%', type: 'Various withholding taxes' },
      filingRequirements: 'Annual corporate tax, quarterly GST'
    },
    employmentLaw: {
      workingHours: '44 hours/week normal',
      overtime: 'Time and a half after normal hours',
      benefits: 'CPF contributions (20% employer + 20% employee)',
      foreignWorkers: 'Work permit/employment pass required'
    }
  },

  // China
  APAC_CN: {
    region: 'China',
    frameworks: [
      {
        name: 'Cybersecurity Law',
        description: 'Comprehensive cybersecurity and data protection',
        applicability: 'All network operators in China',
        requirements: ['Data localization', 'Security assessments', 'Government reporting'],
        penalties: 'Fines up to ¥1M and business suspension',
        implementation: 'Mandatory for all network operations'
      },
      {
        name: 'Personal Information Protection Law (PIPL)',
        description: 'Personal data protection regulation',
        applicability: 'Organizations processing personal information',
        requirements: ['Consent mechanisms', 'Cross-border transfer restrictions', 'Data localization'],
        penalties: 'Fines up to ¥50M or 5% of annual revenue',
        implementation: 'Mandatory since November 2021'
      },
      {
        name: 'Data Security Law',
        description: 'Data classification and protection requirements',
        applicability: 'All data processing activities in China',
        requirements: ['Data classification', 'Risk assessments', 'Cross-border restrictions'],
        penalties: 'Fines up to ¥10M',
        implementation: 'Mandatory since September 2021'
      }
    ],
    businessRegistration: {
      requirements: ['SAIC registration', 'Foreign investment approval (if applicable)', 'Tax registration'],
      timeframe: '2-8 weeks depending on business type',
      costs: '¥1000-¥50000 depending on structure and location'
    },
    taxation: {
      corporate: { rate: '25%', type: 'Enterprise Income Tax' },
      vat: { rate: '3-13%', type: 'Value Added Tax' },
      withholding: { rate: '10-20%', type: 'Various withholding taxes' },
      filingRequirements: 'Annual enterprise income tax, monthly/quarterly VAT'
    },
    employmentLaw: {
      workingHours: '8 hours/day, 44 hours/week standard',
      overtime: 'Strictly regulated, compensation required',
      benefits: 'Social insurance mandatory (pension, medical, unemployment, etc.)',
      foreignWorkers: 'Work permit required'
    }
  },

  // Middle East & Africa - UAE
  MEA_AE: {
    region: 'United Arab Emirates',
    frameworks: [
      {
        name: 'UAE Data Protection Law',
        description: 'Federal data protection regulation',
        applicability: 'Organizations processing personal data in UAE',
        requirements: ['Data protection policies', 'Consent management', 'Cross-border transfer controls'],
        penalties: 'Fines up to AED 3M',
        implementation: 'Mandatory since January 2022'
      },
      {
        name: 'UAE Central Bank Regulations',
        description: 'Banking and financial services regulations',
        applicability: 'Financial institutions and fintech companies',
        requirements: ['Capital adequacy', 'Risk management', 'Consumer protection'],
        penalties: 'Fines and license suspension/revocation',
        implementation: 'Required for financial services'
      }
    ],
    businessRegistration: {
      requirements: ['Trade license', 'Establishment card', 'Immigration permits'],
      timeframe: '1-4 weeks depending on emirate and activity',
      costs: 'AED 10000-50000 depending on license type and location'
    },
    taxation: {
      corporate: { rate: '9%', type: 'Corporate Tax (introduced 2023)' },
      vat: { rate: '5%', type: 'Value Added Tax' },
      excise: { rate: 'Various', type: 'Excise tax on specific products' },
      filingRequirements: 'Annual corporate tax, quarterly VAT'
    },
    employmentLaw: {
      workingHours: '8 hours/day, 48 hours/week',
      overtime: 'Time and a half compensation',
      benefits: 'End of service gratuity, health insurance',
      foreignWorkers: 'Visa and work permit required'
    }
  }
} as const;

export type ComplianceRegion = keyof typeof COMPLIANCE_FRAMEWORKS;

// Compliance service for regional requirements
export class RegionalComplianceService {
  static getComplianceForRegion(region: ComplianceRegion) {
    return COMPLIANCE_FRAMEWORKS[region];
  }

  static getComplianceForLocale(locale?: string): typeof COMPLIANCE_FRAMEWORKS[ComplianceRegion] {
    const currentLocale = locale || getCurrentLocale();
    
    // Map locales to compliance regions
    const localeToRegion: Record<string, ComplianceRegion> = {
      'en-US': 'US',
      'en-GB': 'UK',
      'en-CA': 'US', // Similar framework
      'fr-FR': 'EU',
      'de-DE': 'EU',
      'es-ES': 'EU',
      'it-IT': 'EU',
      'nl-NL': 'EU',
      'pl-PL': 'EU',
      'cs-CZ': 'EU',
      'sv-SE': 'EU',
      'no-NO': 'EU',
      'da-DK': 'EU',
      'zh-CN': 'APAC_CN',
      'zh-HK': 'APAC_SG', // Use Singapore as proxy for HK
      'zh-TW': 'APAC_SG',
      'ja-JP': 'APAC_SG',
      'ko-KR': 'APAC_SG',
      'en-SG': 'APAC_SG',
      'en-AU': 'APAC_SG',
      'ar-AE': 'MEA_AE',
      'en-AE': 'MEA_AE',
      'ar-SA': 'MEA_AE',
    };

    const region = localeToRegion[currentLocale] || 'US'; // Default to US
    return COMPLIANCE_FRAMEWORKS[region];
  }

  static getRequiredFrameworks(region: ComplianceRegion, businessType: 'general' | 'financial' | 'healthcare' | 'tech' = 'general') {
    const compliance = this.getComplianceForRegion(region);
    
    return compliance.frameworks.filter(framework => {
      switch (businessType) {
        case 'financial':
          return framework.name.includes('PSD2') || 
                 framework.name.includes('MiFID') || 
                 framework.name.includes('MAS') ||
                 framework.name.includes('Central Bank') ||
                 framework.applicability.toLowerCase().includes('financial');
        
        case 'healthcare':
          return framework.name.includes('HIPAA') ||
                 framework.applicability.toLowerCase().includes('health');
        
        case 'tech':
          return framework.name.includes('GDPR') || 
                 framework.name.includes('CCPA') ||
                 framework.name.includes('PDPA') ||
                 framework.name.includes('Data') ||
                 framework.name.includes('Cybersecurity');
        
        default:
          // Return all frameworks for general businesses
          return true;
      }
    });
  }

  static getBusinessRegistrationRequirements(region: ComplianceRegion) {
    const compliance = this.getComplianceForRegion(region);
    return compliance.businessRegistration;
  }

  static getTaxationInfo(region: ComplianceRegion) {
    const compliance = this.getComplianceForRegion(region);
    return compliance.taxation;
  }

  static getEmploymentLawInfo(region: ComplianceRegion) {
    const compliance = this.getComplianceForRegion(region);
    return compliance.employmentLaw;
  }

  static generateComplianceChecklist(
    region: ComplianceRegion, 
    businessType: 'general' | 'financial' | 'healthcare' | 'tech' = 'general'
  ) {
    const frameworks = this.getRequiredFrameworks(region, businessType);
    const registration = this.getBusinessRegistrationRequirements(region);
    const taxation = this.getTaxationInfo(region);
    const employment = this.getEmploymentLawInfo(region);

    return {
      region,
      businessType,
      frameworks: frameworks.map(f => ({
        name: f.name,
        priority: f.penalties.includes('criminal') || f.penalties.includes('imprisonment') ? 'critical' : 'high',
        description: f.description,
        requirements: f.requirements,
        implementation: f.implementation
      })),
      businessSetup: {
        registration: registration.requirements,
        timeframe: registration.timeframe,
        estimatedCosts: registration.costs
      },
      ongoing: {
        taxation: {
          rates: Object.entries(taxation).filter(([key]) => key !== 'filingRequirements'),
          filingSchedule: taxation.filingRequirements
        },
        employment: employment,
        compliance: frameworks.map(f => f.name).join(', ')
      }
    };
  }
}

export default RegionalComplianceService;