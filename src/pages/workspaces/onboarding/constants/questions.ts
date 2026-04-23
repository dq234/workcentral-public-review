
export type QuestionType = "select" | "text" | "multiselect" | "radio" | "slider";

export interface Question {
  id: string;
  question: string;
  type: QuestionType;
  options?: string[];
  dependsOn?: {
    questionId: string;
    value: string | string[];
  };
  placeholder?: string;
  description?: string;
  required?: boolean;
  category?: "immediate" | "longterm" | "budget" | "context" | "implementation";
}

export const questions: Question[] = [
  {
    id: "industry",
    question: "What industry is your business in?",
    type: "select",
    options: [
      "Technology",
      "Healthcare",
      "Finance",
      "Retail",
      "Manufacturing",
      "Education",
      "Government",
      "Nonprofit",
      "Professional Services",
      "Real Estate",
      "Hospitality",
      "Media",
      "Transportation",
      "Energy",
      "Agriculture",
      "Construction",
      "Other"
    ],
    category: "context",
    required: true,
  },
  {
    id: "size",
    question: "How many employees do you have?",
    type: "select",
    options: ["1-10", "11-50", "51-200", "201-1000", "1000+"],
    category: "context",
    required: true,
  },
  {
    id: "business_stage",
    question: "What stage is your business currently in?",
    type: "select",
    options: [
      "Pre-launch/Idea stage", 
      "Startup (1-2 years)", 
      "Growth phase", 
      "Established business", 
      "Enterprise"
    ],
    category: "context",
    required: true,
  },
  {
    id: "immediate_needs",
    question: "What are your immediate business pain points?",
    type: "multiselect",
    options: [
      "Customer acquisition",
      "Team coordination",
      "Office space costs",
      "Document management",
      "Business registration",
      "Remote work setup",
      "Financial management",
      "Client communications",
      "Marketing and visibility",
      "Other"
    ],
    category: "immediate",
    description: "Select all that apply to your current situation",
    required: true,
  },
  {
    id: "other_immediate_needs",
    question: "Could you describe your other immediate needs?",
    type: "text",
    placeholder: "Please provide more details about your immediate needs...",
    category: "immediate",
    dependsOn: {
      questionId: "immediate_needs",
      value: "Other"
    },
  },
  {
    id: "longterm_goals",
    question: "What are your long-term business goals (next 1-2 years)?",
    type: "multiselect",
    options: [
      "Business expansion",
      "Increase revenue",
      "Team growth",
      "Process automation",
      "Digital transformation",
      "Market expansion",
      "Product/service diversification",
      "Operational efficiency",
      "Other"
    ],
    category: "longterm",
    description: "Select all that apply to your growth plans",
    required: true,
  },
  {
    id: "budget_range",
    question: "What's your monthly budget for business services?",
    type: "select",
    options: [
      "Under $100",
      "$100-$500",
      "$500-$1,000",
      "$1,000-$5,000",
      "Over $5,000"
    ],
    category: "budget",
    required: true,
  },
  {
    id: "implementation_timeline",
    question: "How quickly do you need these solutions implemented?",
    type: "select",
    options: [
      "Immediately (within days)",
      "Soon (within weeks)",
      "Medium-term (1-3 months)",
      "Long-term (3+ months)",
      "No specific timeline"
    ],
    category: "budget",
  },
  {
    id: "implementation_approach",
    question: "What's your preferred implementation approach?",
    type: "radio",
    options: [
      "All at once - implement everything together",
      "Staged approach - core services first, then add more",
      "Minimal start - begin with essentials, evaluate before adding more"
    ],
    category: "implementation",
    description: "This helps us tailor our service recommendations to your capacity"
  },
  {
    id: "implementation_capacity",
    question: "What is your capacity for implementing new technologies?",
    type: "select",
    options: [
      "Limited - we need to move slowly and carefully",
      "Moderate - we can handle a few systems at once",
      "High - we have a team that can manage multiple implementations",
      "Uncertain - we'd appreciate guidance on this"
    ],
    category: "implementation",
  },
  {
    id: "priority_factor",
    question: "What's the most important factor for you when selecting services?",
    type: "radio",
    options: [
      "Cost effectiveness",
      "Speed of implementation",
      "Quality/reliability",
      "Ease of use",
      "Integration capabilities",
      "Support and training"
    ],
    category: "context",
  },
  {
    id: "tech_comfort",
    question: "How would you rate your team's technical proficiency?",
    type: "slider",
    options: ["Beginner", "Intermediate", "Advanced"],
    category: "context",
  },
  {
    id: "bundle_preference",
    question: "Would you prefer integrated service bundles or individual solutions?",
    type: "radio",
    options: [
      "Integrated bundles (cost-effective)",
      "Individual solutions (more flexibility)",
      "Mix of both"
    ],
    category: "context",
    description: "Bundles offer discounts but less customization"
  }
];

// Helper function to get relevant questions based on previous answers
export const getNextQuestions = (
  currentAnswers: Record<string, string | string[]>
): Question[] => {
  return questions.filter(question => {
    // If question has a dependency, check if it should be shown
    if (question.dependsOn) {
      const dependentAnswer = currentAnswers[question.dependsOn.questionId];
      
      // For multiselect answers (arrays)
      if (Array.isArray(dependentAnswer) && Array.isArray(question.dependsOn.value)) {
        return question.dependsOn.value.some(value => dependentAnswer.includes(value));
      } else if (Array.isArray(dependentAnswer)) {
        return dependentAnswer.includes(question.dependsOn.value as string);
      }
      
      // For single-select answers
      return dependentAnswer === question.dependsOn.value;
    }
    
    // If no dependency, always include
    return true;
  });
};
