
export type SolutionPage = {
  id: string;
  title: string;
  slug: string;
  description: string;
  content?: Record<string, any>;
  meta_description?: string;
  meta_keywords?: string[];
  features: string[];
  benefits: string[];
  hero_image?: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type Testimonial = {
  id: string;
  author_name: string;
  author_title?: string;
  author_company?: string;
  author_image?: string;
  content: string;
  rating: number;
  is_featured: boolean;
  created_at: string;
};

export type PricingPlan = {
  id: string;
  name: string;
  description?: string;
  price_monthly?: number;
  price_yearly?: number;
  features: string[];
  is_popular: boolean;
  is_enterprise: boolean;
  created_at: string;
  updated_at: string;
};
