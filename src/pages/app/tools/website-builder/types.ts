
// Template types
export type TemplateType = {
  id: string;
  name: string;
  description: string;
  type: 'ecommerce' | 'landing' | 'business' | 'restaurant' | 'healthcare' | 'realestate' | 'education' | 'portfolio';
  thumbnailUrl: string;
  isPremium: boolean;
  sections: string[];
};

// Website settings interface
export interface WebsiteSettings {
  siteName: string;
  tagline: string;
  domain: string;
  colors: {
    primary: string;
    secondary: string;
    text: string;
    background: string;
  };
  typography: {
    fontFamily: string;
    headingFont: string;
    fontSize: 'small' | 'medium' | 'large';
  };
  header: {
    logo: string;
    style: 'minimal' | 'centered' | 'split';
    links: LinkItem[];
  };
  footer: {
    text: string;
    columns: number;
    links: LinkItem[];
  };
  buttonStyle: 'rounded' | 'square' | 'pill';
  sections: {
    hero?: {
      heading: string;
      subheading: string;
      backgroundImage: string;
      buttonText: string;
      buttonUrl: string;
    };
    featuredProducts?: {
      heading: string;
      products: ProductItem[];
    };
    testimonials?: {
      heading: string;
      testimonials: TestimonialItem[];
    };
    cta?: {
      heading: string;
      subheading: string;
      buttonText: string;
      buttonUrl: string;
    };
    // Additional sections for different templates can be added here
  };
}

// Helper types
export type LinkItem = {
  text: string;
  url: string;
};

export type ProductItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
};

export type TestimonialItem = {
  id: string;
  name: string;
  content: string;
  avatar: string;
};
