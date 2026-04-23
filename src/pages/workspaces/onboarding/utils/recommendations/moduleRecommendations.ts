import { ModuleRecommendation } from './types';
import { createCaseStudy } from './caseStudyTemplate';

// Mock function to simulate AI recommendations based on industry and size
export const getAIRecommendations = (industry: string, size: string): ModuleRecommendation[] => {
  const recommendations: ModuleRecommendation[] = [];

  // Example recommendations based on industry and size
  if (industry === "Technology") {
    recommendations.push({
      id: "cloud_hosting",
      name: "Cloud Hosting",
      description: "Scalable cloud hosting for your applications",
      selected: true,
      priority: "high",
      category: "infrastructure",
      timeline: "immediate",
      implementationStage: "essential",
      implementationMonth: 1,
      pricing: {
        monthly: 49.99,
        annual: 499.99
      },
      features: ["Scalability", "99.9% Uptime", "24/7 Support"],
      roi: {
        value: 300,
        timeframe: "1 year"
      },
      socialProof: {
        adoptionRate: 95,
        testimonials: [
          {
            quote: "Cloud hosting has transformed our business.",
            author: "John Doe",
            company: "Tech Solutions Inc.",
            position: "CEO",
            industry: "Technology"
          }
        ]
      },
      aiInsights: [
        {
          type: "Cost Savings",
          message: "Reduce infrastructure costs by 40%"
        }
      ]
    });
  }

  if (size === "Small Business") {
    recommendations.push({
      id: "email_marketing",
      name: "Email Marketing Tool",
      description: "Reach your customers with targeted email campaigns",
      selected: true,
      priority: "medium",
      category: "marketing",
      timeline: "short-term",
      implementationStage: "next-phase",
      implementationMonth: 2,
      pricing: {
        monthly: 29.99,
        annual: 299.99
      },
      features: ["Segmentation", "Automation", "Analytics"],
      roi: {
        value: 200,
        timeframe: "6 months"
      },
      socialProof: {
        adoptionRate: 80,
        testimonials: [
          {
            quote: "Email marketing has helped us grow our customer base.",
            author: "Jane Smith",
            company: "Marketing Pro Ltd.",
            position: "Marketing Manager",
            industry: "Marketing"
          }
        ]
      },
      aiInsights: [
        {
          type: "Customer Engagement",
          message: "Increase customer engagement by 25%"
        }
      ]
    });
  }

  return recommendations;
};

// Mock function to simulate recommendations based on launch readiness assessment
export const getLaunchReadinessRecommendations = (
  answers: Record<string, string | string[]>
): ModuleRecommendation[] => {
  const recommendations: ModuleRecommendation[] = [];

  // Extract relevant answers
  const industry = answers["industry"] as string;
  const companySize = answers["companySize"] as string;
  const immediateNeeds = answers["immediateNeeds"] as string[];

  // Business setup recommendation
  const companySetupRecommendation: Omit<ModuleRecommendation, "priority"> = {
    id: "company_setup",
    name: "Company Setup Service",
    description: "Get your company legally registered and compliant",
    selected: true,
    category: "legal",
    timeline: "immediate",
    implementationStage: "essential",
    implementationMonth: 1,
    pricing: {
      monthly: 199.99,
      annual: 1999.99
    },
    features: ["Legal Compliance", "Tax Registration", "Business Licensing"],
    roi: {
      value: 500,
      timeframe: "1 year"
    },
    socialProof: {
      adoptionRate: 90,
      testimonials: [
        {
          quote: "Company setup service made the process seamless.",
          author: "Alice Johnson",
          company: "Legal Solutions LLC",
          position: "Legal Advisor",
          industry: "Legal"
        }
      ]
    },
    aiInsights: [
      {
        type: "Compliance",
        message: "Ensure 100% legal compliance"
      }
    ]
  };

  recommendations.push({
    ...companySetupRecommendation,
    priority: "high" as "high" | "medium" | "low"
  });

  // Example recommendations based on answers
  if (industry === "Technology" && companySize === "Small Business") {
    recommendations.push({
      id: "crm_software",
      name: "CRM Software",
      description: "Manage customer relationships and sales pipeline",
      selected: true,
      priority: "high",
      category: "sales",
      timeline: "immediate",
      implementationStage: "essential",
      implementationMonth: 1,
      pricing: {
        monthly: 79.99,
        annual: 799.99
      },
      features: ["Lead Management", "Sales Automation", "Reporting"],
      roi: {
        value: 400,
        timeframe: "1 year"
      },
      socialProof: {
        adoptionRate: 85,
        testimonials: [
          {
            quote: "CRM software has boosted our sales by 30%.",
            author: "Bob Williams",
            company: "Sales Pro Inc.",
            position: "Sales Director",
            industry: "Sales"
          }
        ]
      },
      aiInsights: [
        {
          type: "Sales Growth",
          message: "Increase sales by 30%"
        }
      ]
    });
  }

  if (immediateNeeds?.includes("Customer acquisition")) {
    recommendations.push({
      id: "marketing_automation",
      name: "Marketing Automation Tool",
      description: "Automate marketing tasks and engage customers",
      selected: true,
      priority: "medium",
      category: "marketing",
      timeline: "short-term",
      implementationStage: "next-phase",
      implementationMonth: 2,
      pricing: {
        monthly: 59.99,
        annual: 599.99
      },
      features: ["Email Marketing", "Social Media Management", "Analytics"],
      roi: {
        value: 250,
        timeframe: "6 months"
      },
      socialProof: {
        adoptionRate: 75,
        testimonials: [
          {
            quote: "Marketing automation has saved us time and improved results.",
            author: "Cathy Brown",
            company: "Marketing Solutions Ltd.",
            position: "Marketing Specialist",
            industry: "Marketing"
          }
        ]
      },
      aiInsights: [
        {
          type: "Efficiency",
          message: "Automate 80% of marketing tasks"
        }
      ]
    });
  }

  return recommendations;
};
