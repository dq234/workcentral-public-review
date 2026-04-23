import { 
  Users, 
  TrendingUp, 
  Mail, 
  BarChart3,
  DollarSign,
  Target,
  Briefcase
} from 'lucide-react';

// Tool definitions for subscription enforcement and feature gating
export const toolDefinitions = {
  crm: {
    name: "CRM",
    icon: Users,
    requiredPlan: "basic",
    features: ["contacts", "deals", "pipeline"],
    limits: {
      basic: { contacts: 1000, deals: 100 },
      standard: { contacts: 5000, deals: 500 },
      premium: { contacts: "unlimited", deals: "unlimited" }
    }
  },
  projects: {
    name: "Projects",
    icon: Briefcase,
    requiredPlan: "basic",
    features: ["project_management", "task_tracking", "team_collaboration"],
    limits: {
      basic: { projects: 10, tasks: 1000 },
      standard: { projects: 50, tasks: 5000 },
      premium: { projects: "unlimited", tasks: "unlimited" }
    }
  },
  analytics: {
    name: "Analytics",
    icon: BarChart3,
    requiredPlan: "standard",
    features: ["advanced_reports", "custom_dashboards", "data_export"],
    limits: {
      standard: { reports: 25, export_frequency: "monthly" },
      premium: { reports: "unlimited", export_frequency: "daily" }
    }
  },
  accounting: {
    name: "Accounting",
    icon: DollarSign,
    requiredPlan: "standard",
    features: ["invoicing", "expense_tracking", "financial_reports"],
    limits: {
      standard: { invoices: 500, transactions: 10000 },
      premium: { invoices: "unlimited", transactions: "unlimited" }
    }
  },
  hr: {
    name: "HR Management",
    icon: Users,
    requiredPlan: "standard",
    features: ["employee_management", "payroll", "performance_tracking"],
    limits: {
      standard: { employees: 50, payroll_runs: 12 },
      premium: { employees: "unlimited", payroll_runs: "unlimited" }
    }
  },
  marketing: {
    name: "Marketing",
    icon: Target,
    requiredPlan: "premium",
    features: ["campaign_management", "automation", "analytics"],
    limits: {
      premium: { campaigns: "unlimited", emails: "unlimited" }
    }
  },
  email: {
    name: "Email",
    icon: Mail,
    requiredPlan: "basic",
    features: ["email_campaigns", "templates", "basic_analytics"],
    limits: {
      basic: { emails: 1000, templates: 10 },
      standard: { emails: 10000, templates: 50 },
      premium: { emails: "unlimited", templates: "unlimited" }
    }
  }
};

export type ToolId = keyof typeof toolDefinitions;
export type PlanTier = 'basic' | 'standard' | 'premium';

export const planFeatures = {
  basic: [
    "CRM (1,000 contacts)",
    "Projects (10 projects)",
    "Email Marketing (1,000 emails/month)",
    "Basic Analytics",
    "File Storage (5GB)",
    "Basic Support"
  ],
  standard: [
    "Everything in Basic",
    "CRM (5,000 contacts)",
    "Projects (50 projects)",
    "Advanced Analytics",
    "Accounting & Invoicing",
    "HR Management (50 employees)",
    "File Storage (50GB)",
    "Priority Support"
  ],
  premium: [
    "Everything in Standard",
    "Unlimited CRM & Projects",
    "Marketing Automation",
    "Advanced HR Features",
    "Custom Integrations",
    "File Storage (500GB)",
    "White-label Options",
    "24/7 Premium Support"
  ]
};