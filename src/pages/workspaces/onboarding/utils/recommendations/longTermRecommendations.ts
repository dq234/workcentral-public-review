
import { ModuleRecommendation } from './types';
import { createCaseStudy } from './caseStudyTemplate';

// Generate long-term recommendations based on goals
export const getLongTermRecommendations = (
  goals: string[] = [],
  existingRecommendations: ModuleRecommendation[]
): ModuleRecommendation[] => {
  const recommendations: ModuleRecommendation[] = [];
  const existingIds = existingRecommendations.map(r => r.id);
  
  goals.forEach(goal => {
    let recommendation: ModuleRecommendation | null = null;
    
    switch (goal) {
      case "Business expansion":
        recommendation = {
          id: "expansion_toolkit",
          name: "Business Expansion Toolkit",
          description: "Market analysis, territory planning, and expansion strategy tools",
          selected: false,
          priority: "medium",
          category: "tools",
          timeline: "long-term",
          pricing: {
            monthly: 79.99
          },
          socialProof: {
            adoptionRate: 65,
            caseStudies: [
              createCaseStudy({
                businessName: "Urban Coffee Chain",
                industry: "Food & Beverage",
                challenge: "Difficulty planning and executing multi-location expansion",
                solution: "Used expansion toolkit to analyze markets and optimize rollout",
                results: "Successfully opened 7 new locations in 18 months with 90% success rate",
                roi: 220,
                services: ["expansion_toolkit", "business_setup"]
              })
            ]
          }
        };
        break;
      case "Team growth":
        recommendation = {
          id: "hr_platform",
          name: "HR & Recruitment Platform",
          description: "Hiring, onboarding, and employee management tools",
          selected: false,
          priority: "medium",
          category: "tools",
          timeline: "long-term",
          pricing: {
            monthly: 39.99,
            annual: 399
          },
          socialProof: {
            adoptionRate: 72,
            testimonials: [
              {
                quote: "We cut our hiring time in half and improved retention by 35% using this platform.",
                author: "Patricia Garcia",
                company: "Talent Solutions Inc",
                position: "HR Director",
                industry: "Professional Services"
              }
            ]
          }
        };
        break;
      case "Process automation":
        recommendation = {
          id: "workflow_automation",
          name: "Workflow Automation Platform",
          description: "No-code automation tools to streamline business processes",
          selected: false,
          priority: "medium",
          category: "tools",
          timeline: "long-term",
          pricing: {
            monthly: 49.99,
            annual: 499
          },
          socialProof: {
            adoptionRate: 68,
            successMetrics: [
              {
                metric: "Manual task reduction",
                value: "80% average",
                context: "Based on customer data"
              },
              {
                metric: "Error rate reduction",
                value: "95%",
                context: "For automated processes"
              }
            ]
          }
        };
        break;
      case "Digital transformation":
        recommendation = {
          id: "digital_transformation",
          name: "Digital Transformation Package",
          description: "Comprehensive digital strategy and implementation guidance",
          selected: false,
          priority: "low",
          category: "services",
          timeline: "long-term",
          pricing: {
            monthly: 249.99
          },
          socialProof: {
            adoptionRate: 58,
            caseStudies: [
              createCaseStudy({
                businessName: "Heritage Manufacturing",
                industry: "Manufacturing",
                challenge: "Legacy systems and processes limiting growth",
                solution: "Comprehensive digital transformation roadmap and execution",
                results: "Productivity increased 40%, operational costs reduced by 35%",
                roi: 180,
                services: ["digital_transformation", "workflow_automation"]
              })
            ]
          }
        };
        break;
    }
    
    // Only add if not already recommended and valid
    if (recommendation && !existingIds.includes(recommendation.id)) {
      recommendations.push(recommendation);
    }
  });
  
  return recommendations;
};
