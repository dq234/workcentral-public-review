
import { ModuleRecommendation } from './types';
import { createCaseStudy } from './caseStudyTemplate';

// Match immediate needs to recommended solutions
export const matchNeedsToRecommendations = (
  immediateNeeds: string[] = [],
  budget: string = "",
  timeline: string = ""
): ModuleRecommendation[] => {
  const recommendations: ModuleRecommendation[] = [];
  
  const isLowBudget = budget === "Under $100" || budget === "$100-$500";
  const isUrgent = timeline === "Immediately (within days)" || timeline === "Soon (within weeks)";
  
  // Map needs to recommendations
  immediateNeeds.forEach(need => {
    switch (need) {
      case "Office space costs":
        recommendations.push({
          id: "virtual_office",
          name: "Virtual Office",
          description: "Professional business address and mail handling services",
          selected: true,
          priority: "high",
          category: "infrastructure",
          timeline: isUrgent ? "immediate" : "short-term",
          implementationStage: "essential",
          implementationMonth: 1,
          pricing: {
            monthly: isLowBudget ? 49 : 99
          },
          socialProof: {
            adoptionRate: 76,
            testimonials: [
              {
                quote: "Virtual office reduced our overhead by 70% while maintaining our professional appearance.",
                author: "Emma Rodriguez",
                company: "Digital Marketing Solutions",
                position: "Founder",
                industry: "Marketing"
              }
            ]
          }
        });
        break;
      case "Team coordination":
        recommendations.push({
          id: "project_management",
          name: "Team Collaboration Platform",
          description: "Integrated project management, chat, and file sharing",
          selected: true,
          priority: "high",
          category: "tools",
          timeline: "immediate",
          implementationStage: "essential",
          implementationMonth: 1,
          pricing: {
            monthly: isLowBudget ? 9.99 : 24.99,
            annual: isLowBudget ? 99 : 249
          },
          socialProof: {
            adoptionRate: 92,
            caseStudies: [
              createCaseStudy({
                businessName: "Agile Innovations",
                industry: "Consulting",
                challenge: "Team scattered across multiple locations and time zones",
                solution: "Adopted unified collaboration platform",
                results: "Increased productivity by 32% and reduced meeting time by 40%",
                roi: 275,
                services: ["project_management", "digital_tools"]
              })
            ]
          }
        });
        break;
      case "Business registration":
        recommendations.push({
          id: "business_setup",
          name: "Business Registration Package",
          description: "Complete business formation and compliance service",
          selected: true,
          priority: "high",
          category: "services",
          timeline: "immediate",
          implementationStage: "essential",
          implementationMonth: 1,
          pricing: {
            monthly: 0, // One-time fee
          },
          socialProof: {
            adoptionRate: 89,
            testimonials: [
              {
                quote: "This saved me countless hours of research and paperwork. Worth every penny.",
                author: "David Thompson",
                company: "Elite Financial Advisors",
                position: "CEO",
                industry: "Finance"
              }
            ],
            successMetrics: [
              {
                metric: "Registration time",
                value: "75% faster",
                context: "Compared to self-filing"
              }
            ]
          }
        });
        break;
      case "Document management":
        recommendations.push({
          id: "document_management",
          name: "Document Management System",
          description: "Secure storage, e-signatures, and document workflows",
          selected: true,
          priority: "medium",
          category: "tools",
          timeline: "short-term",
          implementationStage: "next-phase",
          implementationMonth: 2,
          pricing: {
            monthly: isLowBudget ? 14.99 : 29.99,
            annual: isLowBudget ? 149 : 299
          },
          socialProof: {
            adoptionRate: 81,
            caseStudies: [
              createCaseStudy({
                businessName: "Legal Partners LLC",
                industry: "Legal",
                challenge: "Document version control issues and security concerns",
                solution: "Implemented cloud-based document management system",
                results: "Reduced document search time by 85% and eliminated security incidents",
                roi: 200,
                services: ["document_management", "secure_docs"]
              })
            ]
          }
        });
        break;
      case "Customer acquisition":
        recommendations.push({
          id: "crm",
          name: "Customer Relationship Management",
          description: "Track leads, manage customer interactions, and boost sales",
          selected: true,
          priority: "high",
          category: "tools",
          timeline: "immediate",
          implementationStage: "essential",
          implementationMonth: 1,
          pricing: {
            monthly: isLowBudget ? 19.99 : 49.99,
            annual: isLowBudget ? 199 : 499
          },
          socialProof: {
            adoptionRate: 87,
            testimonials: [
              {
                quote: "Our sales cycle shortened by 40% after implementing this CRM system.",
                author: "Jennifer Lee",
                company: "Innovative Solutions",
                position: "Sales Director",
                industry: "Technology"
              }
            ],
            successMetrics: [
              {
                metric: "Lead conversion rate",
                value: "28% increase",
                context: "Average among similar businesses"
              }
            ]
          }
        });
        break;
      case "Marketing and visibility":
        recommendations.push({
          id: "marketing_tools",
          name: "Digital Marketing Suite",
          description: "Email marketing, social media, and campaign management",
          selected: true,
          priority: "medium",
          category: "tools",
          timeline: "short-term",
          implementationStage: "next-phase",
          implementationMonth: 2,
          pricing: {
            monthly: isLowBudget ? 24.99 : 59.99,
            annual: isLowBudget ? 249 : 599
          },
          socialProof: {
            adoptionRate: 84,
            caseStudies: [
              createCaseStudy({
                businessName: "Fresh Start Bakery",
                industry: "Food & Beverage",
                challenge: "Limited local visibility and customer reach",
                solution: "Implemented digital marketing suite with targeted campaigns",
                results: "Expanded customer base by 215% and increased monthly revenue by 180%",
                roi: 320,
                services: ["marketing_tools", "social_media"]
              })
            ]
          }
        });
        break;
      case "Financial management":
        recommendations.push({
          id: "accounting",
          name: "Financial Management System",
          description: "Accounting, invoicing, and financial reporting tools",
          selected: true,
          priority: "medium",
          category: "tools",
          timeline: "short-term",
          implementationStage: "next-phase",
          implementationMonth: 2,
          pricing: {
            monthly: isLowBudget ? 19.99 : 39.99,
            annual: isLowBudget ? 199 : 399
          },
          socialProof: {
            adoptionRate: 78,
            testimonials: [
              {
                quote: "This system finally gave me clear visibility into our cash flow and profitability by project.",
                author: "Robert Mitchell",
                company: "Precision Contractors",
                position: "Owner",
                industry: "Construction"
              }
            ],
            successMetrics: [
              {
                metric: "Financial decision time",
                value: "65% faster",
                context: "Based on user surveys"
              }
            ]
          }
        });
        break;
    }
  });
  
  return recommendations;
};
