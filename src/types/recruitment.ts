// Centralized recruitment types for the entire application
export interface RecruitmentSurveyData {
  // Company Information
  companyName: string;
  industry: string;
  companySize: string;
  companyStage: string;
  website: string;
  
  // Contact Information
  contactName: string;
  email: string;
  phone: string;
  jobTitle: string;
  
  // Position Details
  positionTitle: string;
  department: string;
  seniority: string;
  employmentType: string;
  location: string;
  remotePolicy: string;
  
  // Requirements
  requiredSkills: string[];
  experienceYears: string;
  education: string;
  certifications: string;
  
  // Compensation & Benefits
  salaryRange: string;
  currency: string;
  benefitsOffered: string[];
  equityOffered: string;
  benefits: string;
  equity: string;
  
  // Hiring Process
  urgency: string;
  startDate: string;
  hiringProcess: string[];
  interviewStages: string;
  
  // Company Culture
  workEnvironment: string;
  companyValues: string[];
  teamSize: string;
  reportingStructure: string;
  
  // Challenges & Goals
  hiringChallenges: string[];
  candidatePreferences: string[];
  successMetrics: string[];
  
  // Additional Information
  additionalRequirements: string;
  specialConsiderations: string;
}

// Individual step component props
export interface RecruitmentStepProps {
  formData: RecruitmentSurveyData;
  updateFormData: (updates: Partial<RecruitmentSurveyData>) => void;
  errors: Record<string, string>;
}

// Extended props for specific steps that need additional data
export interface CompanyInfoStepProps extends RecruitmentStepProps {
  industries: string[];
  searchIndustries: (query: string) => string[];
}

export interface PositionDetailsStepProps extends RecruitmentStepProps {
  skills: Array<{ value: string; label: string; category: string }>;
  searchSkills: (query: string) => Array<{ value: string; label: string; category: string }>;
}

export interface CompensationStepProps extends RecruitmentStepProps {
  currencies: Array<{ code: string; symbol: string; name: string }>;
  salaryRanges: Array<{ value: string; label: string }>;
}

// Main survey component props
export interface RecruitmentSurveyProps {
  onComplete?: (data: RecruitmentSurveyData) => void;
}

// Form validation types
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export type RecruitmentStepValidatorFunction = (data: RecruitmentSurveyData) => ValidationResult;

// Utility types for recruitment data processing
export type RecruitmentFormField = keyof RecruitmentSurveyData;
export type RecruitmentArrayField = {
  [K in keyof RecruitmentSurveyData]: RecruitmentSurveyData[K] extends Array<any> ? K : never;
}[keyof RecruitmentSurveyData];