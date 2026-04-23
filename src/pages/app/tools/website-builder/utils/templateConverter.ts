import { WebsiteTemplate } from '../types/templates';
import { TemplateType } from '../types';

// Convert new WebsiteTemplate to legacy TemplateType for backward compatibility
export const convertWebsiteTemplateToLegacy = (template: WebsiteTemplate): TemplateType => {
  // Map category to type
  const typeMapping: Record<string, TemplateType['type']> = {
    'business': 'business',
    'portfolio': 'portfolio',
    'ecommerce': 'ecommerce',
    'blog': 'portfolio',
    'landing': 'landing',
    'restaurant': 'restaurant',
    'agency': 'business'
  };

  return {
    id: template.id,
    name: template.name,
    description: template.description,
    type: typeMapping[template.category] || 'business',
    thumbnailUrl: template.thumbnail,
    isPremium: template.isPremium,
    sections: template.layout.sections.map(section => section.type)
  };
};

// Convert legacy TemplateType to new WebsiteTemplate structure
export const convertLegacyToWebsiteTemplate = (template: TemplateType): WebsiteTemplate => {
  return {
    id: template.id,
    name: template.name,
    description: template.description,
    category: template.type === 'landing' ? 'landing' : 
              template.type === 'ecommerce' ? 'ecommerce' :
              template.type === 'restaurant' ? 'restaurant' :
              template.type === 'portfolio' ? 'portfolio' : 'business',
    preview: template.thumbnailUrl,
    thumbnail: template.thumbnailUrl,
    isPremium: template.isPremium,
    tags: [template.type, 'template'],
    layout: {
      header: {
        id: 'header-1',
        type: 'header',
        name: 'Navigation Header',
        content: {
          title: 'Your Company',
          items: [
            { text: 'Home', url: '#home' },
            { text: 'About', url: '#about' },
            { text: 'Contact', url: '#contact' }
          ]
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          textColor: 'hsl(var(--foreground))',
          padding: '1rem 0'
        }
      },
      hero: {
        id: 'hero-1',
        type: 'hero',
        name: 'Hero Section',
        content: {
          title: 'Welcome',
          subtitle: 'Subtitle here',
          description: 'Description here'
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          padding: '4rem 0',
          alignment: 'center'
        }
      },
      sections: template.sections.map((sectionType, index) => ({
        id: `section-${index}`,
        type: sectionType as any,
        name: `${sectionType.charAt(0).toUpperCase() + sectionType.slice(1)} Section`,
        content: {
          title: `${sectionType.charAt(0).toUpperCase() + sectionType.slice(1)}`
        },
        styles: {
          backgroundColor: 'hsl(var(--background))',
          padding: '4rem 0'
        }
      })),
      footer: {
        id: 'footer-1',
        type: 'footer',
        name: 'Footer Section',
        content: {
          title: 'Your Company',
          description: 'Description here'
        },
        styles: {
          backgroundColor: 'hsl(var(--muted))',
          padding: '2rem 0'
        }
      }
    },
    colors: {
      primary: 'hsl(222, 84%, 55%)',
      secondary: 'hsl(210, 40%, 95%)',
      accent: 'hsl(142, 76%, 36%)',
      background: 'hsl(0, 0%, 100%)',
      text: 'hsl(222, 84%, 5%)'
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter'
    }
  };
};