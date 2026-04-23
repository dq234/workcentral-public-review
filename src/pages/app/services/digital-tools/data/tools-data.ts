import React from 'react';
import { Mail, Globe, Users, ClipboardList, BarChart3, Calculator, UserCheck, DollarSign, FileText, Shield, Calendar, MessageSquare, Database } from 'lucide-react';

// Extended digital tools data with competitive pricing (60-70% lower than competitors)
export const extendedDigitalTools = [
  {
    name: "Email Management System",
    id: "email",
    description: "Professional email marketing and automation platform",
    price: 1200.00, // NGN - 60% less than competitors
    icon: React.createElement(Mail),
    features: ['Email campaigns', 'Contact management', 'Delivery tracking', 'Templates'],
    popular: true,
    competitorPrice: 3000,
    savings: "60% savings vs competitors"
  },
  {
    name: "Website Builder",
    id: "website", 
    description: "Drag & drop website builder with professional templates",
    price: 1500.00, // NGN - 50% less than competitors
    icon: React.createElement(Globe),
    features: ['Drag & drop builder', 'SSL certificate', 'Mobile responsive', '50+ templates'],
    popular: true,
    competitorPrice: 3000,
    savings: "50% savings vs competitors"
  },
  {
    name: "Customer Relationship Management",
    id: "crm",
    description: "Complete CRM solution for managing customers and sales",
    price: 2000.00, // NGN - 60% less than competitors
    icon: React.createElement(Users),
    features: ['Contact management', 'Lead tracking', 'Sales pipeline', 'Reports'],
    popular: true,
    competitorPrice: 5000,
    savings: "60% savings vs competitors"
  },
  {
    name: "Accounting & Finance",
    id: "accounting",
    description: "Professional accounting software for businesses",
    price: 1800.00, // NGN - 60% less than competitors
    icon: React.createElement(Calculator),
    features: ['Invoice management', 'Expense tracking', 'Reports', 'Tax management'],
    popular: true,
    competitorPrice: 4500,
    savings: "60% savings vs competitors"
  },
  {
    name: "Marketing Automation",
    id: "marketingTools",
    description: "Social media and marketing automation platform", 
    price: 2500.00, // NGN - 58% less than competitors
    icon: React.createElement(BarChart3),
    features: ['Social media scheduling', 'Analytics', 'Content calendar', 'Lead forms'],
    popular: true,
    competitorPrice: 6000,
    savings: "58% savings vs competitors"
  },
  {
    name: "Project Management",
    id: "projectManagement",
    description: "Organize tasks, track progress, and collaborate with your team",
    price: 1800.00, // NGN - 55% less than competitors
    icon: React.createElement(ClipboardList),
    features: ['Task management', 'Team collaboration', 'Time tracking', 'Reports'],
    popular: true,
    competitorPrice: 4000,
    savings: "55% savings vs competitors"
  },
  {
    name: "HR Management System",
    id: "hrManagement",
    description: "Manage employee records, benefits, attendance, and performance reviews",
    price: 2200.00, // NGN - 63% less than competitors
    icon: React.createElement(UserCheck),
    features: ['Employee database', 'Attendance tracking', 'Payroll', 'Leave management'],
    popular: false,
    competitorPrice: 6000,
    savings: "63% savings vs competitors"
  },
  {
    name: "Sales Management",
    id: "salesForce",
    description: "Comprehensive sales management and lead conversion tools",
    price: 2200.00, // NGN - 60% less than competitors
    icon: React.createElement(DollarSign),
    features: ['Sales pipeline', 'Lead scoring', 'Performance analytics', 'Quotation management'],
    popular: true,
    competitorPrice: 5500,
    savings: "60% savings vs competitors"
  },
  {
    name: "Document Management System",
    id: "documentManagement",
    description: "AI-powered document processing, storage, and management solution",
    price: 1500.00, // NGN - 47% less than competitors
    icon: React.createElement(FileText),
    features: ['Document storage', 'AI analysis', 'Version control', 'Secure access'],
    popular: true,
    competitorPrice: 2800,
    savings: "47% savings vs competitors"
  },
  {
    name: "Security & Compliance",
    id: "securityCompliance",
    description: "Comprehensive security monitoring and compliance management",
    price: 2800.00, // NGN - 38% less than competitors
    icon: React.createElement(Shield),
    features: ['Security monitoring', 'Compliance tracking', 'Risk assessment', 'Audit trails'],
    popular: false,
    competitorPrice: 4500,
    savings: "38% savings vs competitors"
  },
  {
    name: "Meeting Scheduler",
    id: "meetingScheduler",
    description: "Smart scheduling and calendar management with AI optimization",
    price: 800.00, // NGN - 47% less than competitors
    icon: React.createElement(Calendar),
    features: ['AI scheduling', 'Calendar sync', 'Meeting rooms', 'Time zone handling'],
    popular: false,
    competitorPrice: 1500,
    savings: "47% savings vs competitors"
  },
  {
    name: "Team Communication",
    id: "teamCommunication",
    description: "Enterprise messaging and collaboration platform",
    price: 1200.00, // NGN - 45% less than competitors
    icon: React.createElement(MessageSquare),
    features: ['Team messaging', 'File sharing', 'Video calls', 'Channel organization'],
    popular: false,
    competitorPrice: 2200,
    savings: "45% savings vs competitors"
  },
  {
    name: "Data Analytics",
    id: "dataAnalytics",
    description: "Advanced business intelligence and data visualization tools",
    price: 3000.00, // NGN - 45% less than competitors
    icon: React.createElement(Database),
    features: ['Data visualization', 'Business intelligence', 'Predictive analytics', 'Custom dashboards'],
    popular: false,
    competitorPrice: 5500,
    savings: "45% savings vs competitors"
  },
];

// Category definitions
export const toolCategories = [
  { id: 'all', label: 'All Tools' },
  { id: 'communication', label: 'Communication' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'finance', label: 'Finance' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'security', label: 'Security' },
];

// Tools grouped by category
export const categorizedTools = {
  'communication': ['email', 'website', 'teamCommunication', 'meetingScheduler'],
  'marketing': ['marketingTools', 'salesForce', 'dataAnalytics'],
  'finance': ['accounting'],
  'productivity': ['crm', 'projectManagement', 'hrManagement', 'documentManagement'],
  'security': ['securityCompliance'],
};