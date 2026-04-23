
import { CaseStudy } from './types';
import { createCaseStudy } from './caseStudyTemplate';

// Generate similar business data for contextual recommendations
export const generateSimilarBusinessData = (industry: string, size: string) => {
  // Mock data generation based on industry and size
  const contextInfo = {
    title: `Similar ${industry} Businesses (${size} employees)`,
    description: `Based on data from similar ${industry} businesses of your size, here are the most commonly adopted services.`
  };
  
  // Generate recommended modules based on industry
  const recommendedModules = generateRecommendedModules(industry);
  
  // Generate case studies based on industry
  const caseStudies = generateCaseStudies(industry, size);
  
  return {
    contextInfo,
    recommendedModules,
    caseStudies
  };
};

// Helper function to generate recommended modules based on industry
const generateRecommendedModules = (industry: string): string[] => {
  // Base recommendations for all industries
  const baseRecommendations = ["virtual_office", "business_setup"];
  
  // Industry-specific recommendations
  switch (industry.toLowerCase()) {
    case "technology":
      return [...baseRecommendations, "project_management", "cloud_hosting"];
    case "retail":
      return [...baseRecommendations, "inventory_system", "crm"];
    case "professional services":
      return [...baseRecommendations, "crm", "workflow_automation"];
    case "healthcare":
      return [...baseRecommendations, "compliance_tools", "secure_docs"];
    case "finance":
      return [...baseRecommendations, "financial_analytics", "compliance_tools"];
    case "education":
      return [...baseRecommendations, "e_learning_platform", "team_communication"];
    default:
      return [...baseRecommendations, "crm"];
  }
};

// Helper function to generate case studies
const generateCaseStudies = (industry: string, size: string): CaseStudy[] => {
  // Generate industry-specific case studies
  const industryCaseStudy = createCaseStudy({
    businessName: `${industry} Growth Solutions`,
    industry: industry,
    challenge: "inefficient operations and team coordination",
    solution: "implementing our integrated workspace solutions",
    results: `Improved efficiency by 40% and reduced operational costs by 30% within 6 months`,
    services: generateRecommendedModules(industry),
  });
  
  // General business case study as fallback
  const generalCaseStudy = createCaseStudy({
    businessName: "Business Optimization Inc.",
    industry: "Multi-industry",
    challenge: "fragmented tools and inefficient processes",
    solution: "our unified business platform",
    results: "25% increase in productivity and 20% cost reduction",
    services: ["virtual_office", "team_communication", "project_management"],
  });
  
  return [industryCaseStudy, generalCaseStudy];
};
