
// Module priority types
export type ModulePriority = "high" | "medium" | "low";

// Basic recommendation interface
export interface ModuleRecommendation {
  id: string;
  name: string;
  description: string;
  selected: boolean;
  priority: ModulePriority;
  category: string;
  timeline: string;
  implementationStage?: string;
  implementationMonth?: number;
  pricing?: {
    monthly: number;
    annual?: number;
  };
  features?: string[];
  roi?: {
    value: number;
    timeframe: string;
    description?: string;
  };
  // Social proof data
  socialProof?: SocialProof;
  // AI insights
  aiInsights?: Array<AIInsight>;
  // Additional fields for extended functionality
  bundle?: string;
  bundleDiscount?: number;
  aiScore?: number;
  competitiveInsight?: string;
  competitiveStance?: string;
  seasonalRelevance?: boolean;
  beforeAfter?: Array<BeforeAfterComparison>;
}

// AI insight interface
export interface AIInsight {
  type: string;
  message: string;
  score?: number;
  topUser?: string;
  adoptionRate?: number;
}

// Social proof interfaces
export interface SocialProof {
  adoptionRate?: number;
  testimonials?: Array<Testimonial>;
  successMetrics?: Array<SocialProofMetric>;
  caseStudies?: Array<CaseStudy>;
}

export interface Testimonial {
  quote: string;
  author: string;
  position?: string;
  company?: string;
  industry?: string;
}

export interface SocialProofMetric {
  metric: string;
  value: string;
  context?: string;
}

export interface CaseStudy {
  businessName: string;
  industry: string;
  description: string;
  challenge?: string;
  solution?: string;
  results: string;
  roi?: number;
  services: string[];
}

// Before and after comparison interface
export interface BeforeAfterComparison {
  metric: string;
  before: string;
  after: string;
  improvementPercentage?: number;
}

// Business type definitions
export type BusinessType = 
  | "startup" 
  | "growth" 
  | "established" 
  | "tech-startup" 
  | "professional-service" 
  | "consulting" 
  | "retail" 
  | "creative" 
  | "hospitality" 
  | "manufacturing" 
  | "healthcare" 
  | "finance" 
  | "education";

// Service bundle interface
export interface ServiceBundle {
  id: string;
  name: string;
  description: string;
  services: string[];
  discount: number;
}

// Business size factors type
export interface BusinessSizeFactors {
  [size: string]: number;
}
