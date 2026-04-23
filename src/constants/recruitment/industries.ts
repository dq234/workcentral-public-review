export const EXPANDED_INDUSTRIES = [
  // Technology & Software
  'Software Development',
  'Information Technology',
  'Cybersecurity',
  'Data Science & Analytics',
  'Artificial Intelligence',
  'Cloud Computing',
  'Mobile Technology',
  'Gaming',
  'E-commerce Technology',
  'FinTech',
  'EdTech',
  'HealthTech',
  'AgriTech',
  'PropTech',
  'SaaS',
  
  // Finance & Banking
  'Banking',
  'Investment Banking',
  'Insurance',
  'Wealth Management',
  'Financial Services',
  'Cryptocurrency',
  'Accounting',
  'Auditing',
  'Tax Services',
  'Credit & Lending',
  
  // Healthcare & Life Sciences
  'Healthcare',
  'Pharmaceuticals',
  'Biotechnology',
  'Medical Devices',
  'Telemedicine',
  'Clinical Research',
  'Mental Health',
  'Dental Care',
  'Veterinary Services',
  'Medical Equipment',
  
  // Manufacturing & Industrial
  'Manufacturing',
  'Automotive',
  'Aerospace',
  'Defense',
  'Chemical',
  'Textiles',
  'Food Processing',
  'Electronics Manufacturing',
  'Heavy Machinery',
  'Industrial Equipment',
  
  // Retail & Consumer
  'Retail',
  'E-commerce',
  'Fashion',
  'Luxury Goods',
  'Consumer Electronics',
  'Sports & Recreation',
  'Beauty & Cosmetics',
  'Jewelry',
  'Home & Garden',
  'Furniture',
  
  // Energy & Environment
  'Oil & Gas',
  'Renewable Energy',
  'Solar Energy',
  'Wind Energy',
  'Nuclear Energy',
  'Environmental Services',
  'Waste Management',
  'Water Treatment',
  'Mining',
  'Utilities',
  
  // Media & Entertainment
  'Media',
  'Broadcasting',
  'Publishing',
  'Film & Television',
  'Music',
  'Entertainment',
  'Advertising',
  'Public Relations',
  'Digital Marketing',
  'Creative Services',
  
  // Professional Services
  'Consulting',
  'Legal Services',
  'Human Resources',
  'Recruitment',
  'Management Consulting',
  'IT Consulting',
  'Financial Consulting',
  'Marketing Services',
  'Business Services',
  'Research Services',
  
  // Transportation & Logistics
  'Transportation',
  'Logistics',
  'Supply Chain',
  'Shipping',
  'Airlines',
  'Railways',
  'Trucking',
  'Warehousing',
  'Delivery Services',
  'Fleet Management',
  
  // Real Estate & Construction
  'Real Estate',
  'Construction',
  'Architecture',
  'Civil Engineering',
  'Property Management',
  'Commercial Real Estate',
  'Residential Real Estate',
  'Real Estate Investment',
  'Urban Planning',
  'Interior Design',
  
  // Education & Training
  'Education',
  'Higher Education',
  'K-12 Education',
  'Online Learning',
  'Corporate Training',
  'Vocational Training',
  'Language Learning',
  'Educational Technology',
  'Research Institutions',
  'Libraries',
  
  // Food & Hospitality
  'Food & Beverage',
  'Restaurants',
  'Hotels',
  'Travel & Tourism',
  'Event Management',
  'Catering',
  'Food Production',
  'Hospitality',
  'Recreation',
  'Cruise Lines',
  
  // Agriculture & Food
  'Agriculture',
  'Farming',
  'Livestock',
  'Food Safety',
  'Organic Farming',
  'Fisheries',
  'Forestry',
  'Agricultural Technology',
  'Food Distribution',
  'Crop Production',
  
  // Government & Non-Profit
  'Government',
  'Public Administration',
  'Non-Profit',
  'NGO',
  'International Organizations',
  'Social Services',
  'Public Safety',
  'Emergency Services',
  'Military',
  'Diplomatic Services',
  
  // Telecommunications
  'Telecommunications',
  'Internet Services',
  'Network Infrastructure',
  'Wireless Technology',
  'Satellite Communications',
  'Cable & Broadcasting',
  'VoIP Services',
  '5G Technology',
  'IoT',
  'Communications Equipment',
  
  // Sports & Fitness
  'Sports',
  'Fitness',
  'Athletic Equipment',
  'Sports Management',
  'Gym & Health Clubs',
  'Professional Sports',
  'Sports Marketing',
  'Outdoor Recreation',
  'Wellness',
  'Nutrition',
  
  // Other
  'Other'
];

export const searchIndustries = (query: string): string[] => {
  if (!query) return EXPANDED_INDUSTRIES;
  
  const normalizedQuery = query.toLowerCase();
  return EXPANDED_INDUSTRIES.filter(industry => 
    industry.toLowerCase().includes(normalizedQuery)
  );
};
