export interface WebsiteTemplate {
  id: string;
  name: string;
  description: string;
  category: 'business' | 'portfolio' | 'ecommerce' | 'blog' | 'landing' | 'restaurant' | 'agency';
  preview: string;
  thumbnail: string;
  isPremium: boolean;
  tags: string[];
  layout: {
    header: TemplateSection;
    hero: TemplateSection;
    sections: TemplateSection[];
    footer: TemplateSection;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
}

export interface TemplateSection {
  id: string;
  type: 'header' | 'hero' | 'about' | 'services' | 'portfolio' | 'testimonials' | 'contact' | 'footer' | 'features' | 'pricing' | 'team' | 'cta';
  name: string;
  content: {
    title?: string;
    subtitle?: string;
    description?: string;
    image?: string;
    buttons?: {
      text: string;
      variant: 'primary' | 'secondary' | 'outline';
      action: string;
    }[];
    items?: any[];
    layout?: 'grid' | 'flex' | 'stack';
    columns?: number;
  };
  styles: {
    backgroundColor?: string;
    textColor?: string;
    padding?: string;
    margin?: string;
    alignment?: 'left' | 'center' | 'right';
  };
}

export interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  templates: WebsiteTemplate[];
}

export const TEMPLATE_CATEGORIES: TemplateCategory[] = [
  {
    id: 'business',
    name: 'Business',
    description: 'Professional websites for companies and corporations',
    icon: 'Building2',
    templates: []
  },
  {
    id: 'portfolio',
    name: 'Portfolio',
    description: 'Showcase your work and creative projects',
    icon: 'User',
    templates: []
  },
  {
    id: 'ecommerce',
    name: 'E-commerce',
    description: 'Online stores and product showcases',
    icon: 'ShoppingBag',
    templates: []
  },
  {
    id: 'blog',
    name: 'Blog',
    description: 'Content-focused websites for writers and bloggers',
    icon: 'FileText',
    templates: []
  },
  {
    id: 'landing',
    name: 'Landing Page',
    description: 'Single-page websites for campaigns and products',
    icon: 'Zap',
    templates: []
  },
  {
    id: 'restaurant',
    name: 'Restaurant',
    description: 'Websites for restaurants and food businesses',
    icon: 'Utensils',
    templates: []
  },
  {
    id: 'agency',
    name: 'Agency',
    description: 'Creative agencies and service providers',
    icon: 'Briefcase',
    templates: []
  }
];