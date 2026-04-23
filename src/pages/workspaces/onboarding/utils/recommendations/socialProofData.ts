import { ModuleRecommendation, SocialProof, Testimonial, CaseStudy, SocialProofMetric } from './types';
import { createCaseStudy } from './caseStudyTemplate';

// Utility function to generate a random number within a range
const getRandomNumber = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

// Sample testimonials that can be assigned to modules
const testimonialLibrary: Testimonial[] = [
  {
    quote: "Our team collaboration has never been better since we started using this service.",
    author: "Jane Doe",
    position: "Project Manager",
    company: "Tech Solutions Inc.",
    industry: "Technology"
  },
  {
    quote: "The streamlined workflow has significantly improved our productivity.",
    author: "John Smith",
    position: "CEO",
    company: "Global Corp",
    industry: "Finance"
  },
  {
    quote: "I highly recommend this service to any business looking to enhance their operational efficiency.",
    author: "Alice Johnson",
    position: "Marketing Director",
    company: "Creative Agency",
    industry: "Marketing"
  },
  {
    quote: "This service has transformed the way we manage our projects and communicate with our team.",
    author: "Bob Williams",
    position: "Team Lead",
    company: "Software Innovations",
    industry: "Technology"
  },
  {
    quote: "The support team is incredibly responsive and helpful, making the entire experience seamless.",
    author: "Emily Brown",
    position: "Operations Manager",
    company: "Retail Dynamics",
    industry: "Retail"
  }
];

// Sample case studies that can be assigned to modules
const caseStudyLibrary: CaseStudy[] = [
  createCaseStudy({
    businessName: "TechNova Solutions",
    industry: "Technology",
    challenge: "managing remote team collaboration",
    solution: "implementing our unified workspace tools",
    results: "50% increase in project delivery speed",
    roi: 215,
    services: ["project_management", "team_communication", "virtual_office"]
  }),
  
  createCaseStudy({
    businessName: "Retail Innovators",
    industry: "Retail",
    challenge: "inventory management and customer tracking",
    solution: "our integrated retail management system",
    results: "32% reduction in overstocking costs and 28% increase in repeat customers",
    roi: 187,
    services: ["inventory_system", "crm", "marketing_tools"]
  }),
  
  createCaseStudy({
    businessName: "HealthFirst Providers",
    industry: "Healthcare",
    challenge: "HIPAA compliance and secure document management",
    solution: "our healthcare-specific compliance tools",
    results: "100% compliance rate and 45% reduction in administrative work",
    roi: 210,
    services: ["compliance_tools", "secure_docs", "virtual_office"]
  }),
  
  createCaseStudy({
    businessName: "Finance Forward",
    industry: "Finance",
    challenge: "streamlining financial reporting and compliance",
    solution: "our integrated financial analytics platform",
    results: "40% reduction in reporting errors and 30% faster audit times",
    roi: 195,
    services: ["financial_analytics", "compliance_tools", "accounting"]
  }),
  
  createCaseStudy({
    businessName: "EduGlobal Academy",
    industry: "Education",
    challenge: "enhancing student engagement and remote learning capabilities",
    solution: "our interactive e-learning platform",
    results: "60% increase in student participation and 50% improvement in test scores",
    roi: 220,
    services: ["e_learning_platform", "team_communication", "project_management"]
  })
];

// Sample success metrics that can be assigned to modules
const successMetricLibrary: SocialProofMetric[] = [
  {
    metric: "Customer Satisfaction",
    value: "95%",
    context: "Average satisfaction score from customer surveys"
  },
  {
    metric: "Efficiency Improvement",
    value: "40%",
    context: "Reduction in task completion time"
  },
  {
    metric: "Cost Savings",
    value: "30%",
    context: "Decrease in operational expenses"
  },
  {
    metric: "Revenue Growth",
    value: "25%",
    context: "Increase in quarterly sales revenue"
  },
  {
    metric: "Employee Engagement",
    value: "50%",
    context: "Improvement in employee satisfaction ratings"
  }
];

// Function to enrich a module recommendation with social proof data
export const enrichWithSocialProof = (module: ModuleRecommendation): ModuleRecommendation => {
  const hasTestimonials = Math.random() > 0.3; // 70% chance of having testimonials
  const hasCaseStudies = Math.random() > 0.5; // 50% chance of having case studies
  const hasSuccessMetrics = Math.random() > 0.4; // 60% chance of having success metrics
  
  const testimonials = hasTestimonials
    ? Array.from({ length: getRandomNumber(1, 2) }, () => {
        return testimonialLibrary[getRandomNumber(0, testimonialLibrary.length - 1)];
      })
    : [];
  
  const caseStudies = hasCaseStudies
    ? Array.from({ length: getRandomNumber(0, 1) }, () => {
        return caseStudyLibrary[getRandomNumber(0, caseStudyLibrary.length - 1)];
      })
    : [];
  
  const successMetrics = hasSuccessMetrics
    ? Array.from({ length: getRandomNumber(1, 2) }, () => {
        return successMetricLibrary[getRandomNumber(0, successMetricLibrary.length - 1)];
      })
    : [];
  
  const socialProof: SocialProof = {
    adoptionRate: getRandomNumber(60, 95),
    testimonials: testimonials,
    caseStudies: caseStudies,
    successMetrics: successMetrics
  };
  
  return {
    ...module,
    socialProof: socialProof
  };
};
