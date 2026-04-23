// Dynamic skills based on role/department type
export const SKILLS_BY_DEPARTMENT = {
  'Technology': [
    'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'AWS', 'Docker', 
    'Kubernetes', 'Git', 'SQL', 'NoSQL', 'REST APIs', 'GraphQL', 
    'Microservices', 'DevOps', 'CI/CD', 'Agile', 'Scrum', 'Machine Learning',
    'Data Structures', 'Algorithms', 'System Design', 'Cloud Computing',
    'TypeScript', 'Vue.js', 'Angular', 'MongoDB', 'PostgreSQL', 'Redis'
  ],
  'Sales': [
    'Sales Strategy', 'Lead Generation', 'CRM', 'Negotiation', 'Communication',
    'Prospecting', 'Pipeline Management', 'Closing Techniques', 'Account Management',
    'Relationship Building', 'B2B Sales', 'B2C Sales', 'Sales Analytics',
    'Cold Calling', 'Email Marketing', 'Social Selling', 'Presentation Skills',
    'Salesforce', 'HubSpot', 'Sales Forecasting', 'Territory Management'
  ],
  'Marketing': [
    'Digital Marketing', 'Content Marketing', 'SEO', 'SEM', 'Social Media Marketing',
    'Email Marketing', 'Marketing Analytics', 'Brand Management', 'Campaign Management',
    'Lead Generation', 'Marketing Automation', 'Google Analytics', 'PPC',
    'Influencer Marketing', 'Video Marketing', 'Copywriting', 'Design Thinking',
    'A/B Testing', 'Conversion Optimization', 'Marketing Strategy', 'Product Marketing'
  ],
  'Finance': [
    'Financial Analysis', 'Budgeting', 'Forecasting', 'Financial Modeling',
    'Accounting', 'GAAP', 'IFRS', 'Tax Planning', 'Audit', 'Risk Management',
    'Investment Analysis', 'Portfolio Management', 'Excel', 'SQL', 'Python',
    'Financial Reporting', 'Compliance', 'Treasury Management', 'FP&A',
    'Valuation', 'Capital Markets', 'Derivatives', 'Credit Analysis'
  ],
  'Human Resources': [
    'Recruitment', 'Talent Acquisition', 'Employee Relations', 'Performance Management',
    'Compensation & Benefits', 'HR Analytics', 'Organizational Development',
    'Training & Development', 'Workforce Planning', 'Employment Law',
    'HRIS', 'Payroll', 'Onboarding', 'Employee Engagement', 'Diversity & Inclusion',
    'Change Management', 'Conflict Resolution', 'Policy Development',
    'Succession Planning', 'Leadership Development'
  ],
  'Operations': [
    'Process Improvement', 'Supply Chain Management', 'Project Management',
    'Quality Assurance', 'Lean Manufacturing', 'Six Sigma', 'Logistics',
    'Inventory Management', 'Vendor Management', 'Cost Optimization',
    'Risk Management', 'Data Analysis', 'Process Automation', 'KPI Management',
    'Workflow Optimization', 'Resource Planning', 'Performance Metrics',
    'Compliance', 'Strategic Planning', 'Change Management'
  ],
  'Customer Service': [
    'Customer Support', 'Communication', 'Problem Solving', 'Empathy',
    'CRM', 'Ticketing Systems', 'Live Chat', 'Phone Support', 'Email Support',
    'Customer Success', 'Conflict Resolution', 'Product Knowledge',
    'Technical Support', 'Escalation Management', 'Customer Retention',
    'Service Analytics', 'Process Improvement', 'Training', 'Quality Assurance',
    'Multilingual Support'
  ],
  'Design': [
    'UI Design', 'UX Design', 'Graphic Design', 'Visual Design', 'Prototyping',
    'Wireframing', 'User Research', 'Design Systems', 'Adobe Creative Suite',
    'Figma', 'Sketch', 'InVision', 'User Testing', 'Information Architecture',
    'Interaction Design', 'Brand Design', 'Typography', 'Color Theory',
    'Design Thinking', 'Accessibility', 'Responsive Design', 'Animation'
  ],
  'Legal': [
    'Contract Law', 'Corporate Law', 'Employment Law', 'Intellectual Property',
    'Compliance', 'Risk Management', 'Legal Research', 'Legal Writing',
    'Negotiation', 'Litigation', 'Regulatory Affairs', 'Contract Negotiation',
    'Due Diligence', 'Data Privacy', 'Securities Law', 'Tax Law',
    'International Law', 'Real Estate Law', 'Mergers & Acquisitions', 'Ethics'
  ],
  'Healthcare': [
    'Clinical Skills', 'Patient Care', 'Medical Knowledge', 'Healthcare Regulations',
    'EMR Systems', 'Healthcare Analytics', 'Quality Improvement', 'Patient Safety',
    'Medical Research', 'Healthcare Administration', 'Telemedicine', 'HIPAA',
    'Clinical Documentation', 'Healthcare Technology', 'Care Coordination',
    'Medical Coding', 'Healthcare Finance', 'Population Health', 'Evidence-Based Practice',
    'Healthcare Quality'
  ],
  'Education': [
    'Curriculum Development', 'Instructional Design', 'Classroom Management',
    'Educational Technology', 'Student Assessment', 'Learning Management Systems',
    'Pedagogy', 'Educational Research', 'Special Education', 'Student Counseling',
    'Academic Administration', 'Grant Writing', 'Educational Psychology',
    'Distance Learning', 'Professional Development', 'Educational Leadership',
    'Data Analysis', 'Parent Communication', 'Differentiated Instruction', 'STEM Education'
  ],
  'Manufacturing': [
    'Manufacturing Processes', 'Quality Control', 'Lean Manufacturing', 'Six Sigma',
    'Production Planning', 'Supply Chain', 'Safety Protocols', 'Equipment Maintenance',
    'Automation', 'CAD/CAM', 'ISO Standards', 'Continuous Improvement',
    'Inventory Management', 'Cost Control', 'Process Engineering', 'Materials Management',
    'Production Scheduling', 'Workplace Safety', 'Technical Documentation', 'Team Leadership'
  ]
};

export const ROLE_KEYWORDS_TO_DEPARTMENTS = {
  'developer': 'Technology',
  'engineer': 'Technology',
  'programmer': 'Technology',
  'software': 'Technology',
  'frontend': 'Technology',
  'backend': 'Technology',
  'fullstack': 'Technology',
  'devops': 'Technology',
  'data scientist': 'Technology',
  'analyst': 'Technology',
  'sales': 'Sales',
  'account manager': 'Sales',
  'business development': 'Sales',
  'sales representative': 'Sales',
  'marketing': 'Marketing',
  'brand': 'Marketing',
  'digital marketing': 'Marketing',
  'content': 'Marketing',
  'seo': 'Marketing',
  'finance': 'Finance',
  'financial': 'Finance',
  'accounting': 'Finance',
  'accountant': 'Finance',
  'controller': 'Finance',
  'hr': 'Human Resources',
  'human resources': 'Human Resources',
  'recruiter': 'Human Resources',
  'talent': 'Human Resources',
  'operations': 'Operations',
  'project manager': 'Operations',
  'product manager': 'Operations',
  'customer service': 'Customer Service',
  'customer support': 'Customer Service',
  'support': 'Customer Service',
  'designer': 'Design',
  'ux': 'Design',
  'ui': 'Design',
  'graphic': 'Design',
  'legal': 'Legal',
  'lawyer': 'Legal',
  'attorney': 'Legal',
  'counsel': 'Legal',
  'nurse': 'Healthcare',
  'doctor': 'Healthcare',
  'physician': 'Healthcare',
  'medical': 'Healthcare',
  'teacher': 'Education',
  'professor': 'Education',
  'instructor': 'Education',
  'educator': 'Education',
  'manufacturing': 'Manufacturing',
  'production': 'Manufacturing',
  'quality': 'Manufacturing'
};

export const getRelevantSkills = (positionTitle: string, department: string): string[] => {
  const normalizedTitle = positionTitle.toLowerCase();
  
  // First try to match by department
  if (department && SKILLS_BY_DEPARTMENT[department as keyof typeof SKILLS_BY_DEPARTMENT]) {
    return SKILLS_BY_DEPARTMENT[department as keyof typeof SKILLS_BY_DEPARTMENT];
  }
  
  // Then try to detect department from position title
  for (const [keyword, dept] of Object.entries(ROLE_KEYWORDS_TO_DEPARTMENTS)) {
    if (normalizedTitle.includes(keyword)) {
      return SKILLS_BY_DEPARTMENT[dept as keyof typeof SKILLS_BY_DEPARTMENT] || [];
    }
  }
  
  // Default to a general skill set
  return [
    'Communication', 'Leadership', 'Problem Solving', 'Teamwork', 'Project Management',
    'Strategic Thinking', 'Analytical Skills', 'Time Management', 'Adaptability',
    'Critical Thinking', 'Decision Making', 'Customer Focus', 'Innovation',
    'Collaboration', 'Results-Oriented', 'Attention to Detail', 'Organization',
    'Creativity', 'Negotiation', 'Presentation Skills'
  ];
};

export const searchSkills = (skills: string[], query: string): string[] => {
  if (!query) return skills;
  
  const normalizedQuery = query.toLowerCase();
  return skills.filter(skill => 
    skill.toLowerCase().includes(normalizedQuery)
  );
};