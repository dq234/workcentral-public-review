import { LocationInfo } from "@/config/locations";

export interface CorporateProfile {
  company: CompanyInfo;
  services: ServiceOffering[];
  locations: LocationInfo[];
  metrics: TractionMetrics;
  clients: ClientInfo[];
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  founded: number;
  mission: string;
  vision: string;
  description: string;
}

export interface ServiceOffering {
  id: string;
  name: string;
  category: 'workspace' | 'business_setup' | 'digital_tools' | 'professional_services';
  description: string;
  features: string[];
  pricing?: {
    min: number;
    max: number;
    currency: string;
    period: string;
  };
}

export interface TractionMetrics {
  activeClients: number;
  customerSatisfaction: number;
  aiAccuracy: number;
  annualRevenue: string;
  yearsInBusiness: number;
  locations: number;
  platformUptime: number;
}

export interface ClientInfo {
  id: string;
  name: string;
  logo?: string;
  industry?: string;
  featured?: boolean;
}

export interface CaseStudy {
  id: string;
  clientName: string;
  clientLogo?: string;
  industry: string;
  companySize: string;
  challenge: string;
  solution: string;
  results: string;
  metrics: Record<string, string>;
  testimonial?: {
    quote: string;
    author: string;
    title: string;
  };
  isFeatured: boolean;
}
