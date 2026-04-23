
import { ModuleRecommendation } from './types';
import { createCaseStudy } from './caseStudyTemplate';

// Get industry-specific recommendations
export const getIndustryRecommendations = (industry: string): Partial<ModuleRecommendation>[] => {
  switch (industry) {
    case "Healthcare":
      return [
        {
          id: "compliance_tools",
          name: "Healthcare Compliance Tools",
          description: "HIPAA-compliant document management and patient data handling",
          priority: "high",
          category: "tools",
          socialProof: {
            adoptionRate: 85,
            testimonials: [
              {
                quote: "These compliance tools saved us from potential legal issues and made our patient data management seamless.",
                author: "Dr. Sarah Johnson",
                company: "HealthFirst Clinic",
                position: "Medical Director",
                industry: "Healthcare"
              }
            ],
            successMetrics: [
              {
                metric: "Compliance audit success rate",
                value: "98%",
                context: "Average improvement after implementation"
              }
            ]
          }
        },
        {
          id: "telemedicine_setup",
          name: "Telemedicine Setup",
          description: "Secure video consultation and patient management platform",
          priority: "medium",
          category: "tools",
          socialProof: {
            adoptionRate: 72,
            caseStudies: [
              createCaseStudy({
                businessName: "City Medical Group",
                industry: "Healthcare",
                challenge: "Struggling to serve patients during the pandemic",
                solution: "Implemented telemedicine platform within 2 weeks",
                results: "Maintained 85% of consultation volume during lockdown",
                roi: 320,
                services: ["telemedicine_setup", "digital_tools"]
              })
            ]
          }
        }
      ];
    case "Finance":
      return [
        {
          id: "secure_docs",
          name: "Secure Document Exchange",
          description: "Encrypted document sharing and e-signature platform",
          priority: "high",
          category: "tools",
          socialProof: {
            adoptionRate: 91,
            testimonials: [
              {
                quote: "Our clients feel much more secure knowing their financial documents are protected with enterprise-grade encryption.",
                author: "Michael Chen",
                company: "Global Financial Advisors",
                position: "CTO",
                industry: "Finance"
              }
            ]
          }
        },
        {
          id: "financial_analytics",
          name: "Financial Analytics",
          description: "Business intelligence tools tailored for financial services",
          priority: "medium",
          category: "tools",
          socialProof: {
            adoptionRate: 68,
            successMetrics: [
              {
                metric: "Decision-making speed",
                value: "3x faster",
                context: "Based on survey of 200 financial firms"
              }
            ]
          }
        }
      ];
    case "Technology":
      return [
        {
          id: "dev_tools",
          name: "Developer Tools Suite",
          description: "Project management and collaboration tools for tech teams",
          priority: "high",
          category: "tools",
          socialProof: {
            adoptionRate: 94,
            caseStudies: [
              createCaseStudy({
                businessName: "CodeNinja Startup",
                industry: "Technology",
                challenge: "Struggling with distributed team collaboration",
                solution: "Implemented developer tools suite with integrated CI/CD",
                results: "Reduced deployment issues by 78% and improved team productivity",
                roi: 450,
                services: ["dev_tools", "project_management"]
              })
            ]
          }
        },
        {
          id: "api_management",
          name: "API Management Platform",
          description: "Track and manage API usage and performance",
          priority: "medium",
          category: "tools",
          socialProof: {
            adoptionRate: 76,
            testimonials: [
              {
                quote: "This API management solution helped us understand usage patterns and optimize our service delivery.",
                author: "Alicia Martinez",
                company: "TechSphere Solutions",
                position: "Lead Developer",
                industry: "Technology"
              }
            ]
          }
        }
      ];
    case "Retail":
      return [
        {
          id: "inventory_system",
          name: "Inventory Management",
          description: "Track stock levels and automate reordering",
          priority: "high",
          category: "tools",
          socialProof: {
            adoptionRate: 89,
            testimonials: [
              {
                quote: "We reduced stockouts by 60% and carrying costs by 25% after implementing this inventory system.",
                author: "James Wilson",
                company: "Urban Trends Boutique",
                position: "Operations Manager",
                industry: "Retail"
              }
            ],
            successMetrics: [
              {
                metric: "Inventory accuracy",
                value: "98%",
                context: "Average among retail customers"
              }
            ]
          }
        },
        {
          id: "ecommerce_platform",
          name: "E-commerce Platform",
          description: "Fully integrated online store and payment processing",
          priority: "medium",
          category: "tools",
          socialProof: {
            adoptionRate: 82,
            caseStudies: [
              createCaseStudy({
                businessName: "Fashion Forward",
                industry: "Retail",
                challenge: "Limited to physical store sales during lockdown",
                solution: "Launched e-commerce platform in under 30 days",
                results: "Generated 165% of previous in-store revenue through online sales",
                roi: 380,
                services: ["ecommerce_platform", "marketing_tools"]
              })
            ]
          }
        }
      ];
    default:
      return [];
  }
};
