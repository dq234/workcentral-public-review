export interface MultiPosition {
  id: string;
  title: string;
  department: string;
  seniority: string;
  employmentType: string;
  location: string;
  remotePolicy: string;
  requiredSkills: string[];
  experienceYears: string;
  education: string;
  certifications: string;
  salaryRange: string;
  currency: string;
  benefits: string[];
  equityOffered: string;
  urgency: string;
  startDate: string;
  hiringProcess: string[];
  interviewStages: string;
  teamSize: string;
  reportingStructure: string;
  additionalRequirements: string;
}

export interface MultiPositionCompanyInfo {
  name: string;
  industry: string;
  size: string;
  website: string;
  location: string;
  description: string;
  workEnvironment: string;
  remotePolicy: string;
  companyValues: string[];
}

export interface MultiPositionContactInfo {
  name: string;
  email: string;
  phone: string;
  title: string;
}

export interface MultiPositionFormData {
  companyInfo: MultiPositionCompanyInfo;
  contactInfo: MultiPositionContactInfo;
  positions: MultiPosition[];
  hiringChallenges: string[];
  candidatePreferences: string[];
  successMetrics: string[];
  timeline: string;
  budget: string;
  specialInstructions: string;
}