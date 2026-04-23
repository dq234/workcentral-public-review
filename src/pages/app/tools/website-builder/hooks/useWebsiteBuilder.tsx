
import { useState, useCallback, useEffect } from 'react';
import { WebsiteTemplate } from '../types/templates';
import { WebsiteSettings } from '../types';
import { toast } from 'sonner';
import { useLandingPageDatabase } from './useLandingPageDatabase';
import { useABTest } from '@/hooks/useABTest';

// Default website settings
const defaultSettings: WebsiteSettings = {
  siteName: 'My Business',
  tagline: 'Your brand tagline goes here',
  domain: '',
  colors: {
    primary: '#3b82f6',
    secondary: '#10b981',
    text: '#1f2937',
    background: '#ffffff'
  },
  typography: {
    fontFamily: 'Inter',
    headingFont: 'Inter',
    fontSize: 'medium'
  },
  header: {
    logo: '',
    style: 'minimal',
    links: [
      { text: 'Home', url: '/' },
      { text: 'About', url: '/about' },
      { text: 'Products', url: '/products' },
      { text: 'Contact', url: '/contact' }
    ]
  },
  footer: {
    text: '© 2023 My Business. All rights reserved.',
    columns: 3,
    links: [
      { text: 'Privacy Policy', url: '/privacy' },
      { text: 'Terms of Service', url: '/terms' },
      { text: 'Contact Us', url: '/contact' }
    ]
  },
  buttonStyle: 'rounded',
  sections: {
    hero: {
      heading: 'Welcome to Our Store',
      subheading: 'Find the perfect products for your needs',
      backgroundImage: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1200&q=80',
      buttonText: 'Shop Now',
      buttonUrl: '/products'
    },
    featuredProducts: {
      heading: 'Featured Products',
      products: [
        { 
          id: '1', 
          name: 'Product 1', 
          description: 'Product description goes here', 
          price: 99.99,
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80' 
        },
        { 
          id: '2', 
          name: 'Product 2', 
          description: 'Product description goes here', 
          price: 149.99,
          image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=600&q=80' 
        },
        { 
          id: '3', 
          name: 'Product 3', 
          description: 'Product description goes here', 
          price: 199.99,
          image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80' 
        }
      ]
    },
    testimonials: {
      heading: 'What Our Customers Say',
      testimonials: [
        { 
          id: '1', 
          name: 'John Smith', 
          content: 'This is the best product I have ever used!', 
          avatar: '' 
        },
        { 
          id: '2', 
          name: 'Jane Doe', 
          content: 'Excellent customer service and fast shipping!', 
          avatar: '' 
        }
      ]
    },
    cta: {
      heading: 'Ready to get started?',
      subheading: 'Sign up for our newsletter to get the latest updates',
      buttonText: 'Sign Up',
      buttonUrl: '/signup'
    }
  }
};

export const useWebsiteBuilder = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<WebsiteTemplate | null>(null);
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>(defaultSettings);
  const [activeElement, setActiveElement] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [currentPageId, setCurrentPageId] = useState<string | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  
  // Database integration
  const { 
    pages, 
    savePage, 
    deletePage, 
    togglePublish, 
    trackEvent, 
    captureLead,
    getAnalytics,
    getLeads
  } = useLandingPageDatabase();
  
  // A/B Testing integration
  const { variant: abTestVariant, trackConversion } = useABTest('landing-page-builder');

  const updateWebsiteSettings = useCallback((newSettings: Partial<WebsiteSettings>) => {
    setWebsiteSettings(prevSettings => ({
      ...prevSettings,
      ...newSettings
    }));
  }, []);

  const togglePreviewMode = useCallback(() => {
    setPreviewMode(prev => !prev);
    if (!previewMode) {
      setActiveElement(null);
    }
  }, [previewMode]);

  const saveWebsite = useCallback(async (pageData?: {
    name?: string;
    slug?: string;
    seo_title?: string;
    seo_description?: string;
    seo_keywords?: string[];
  }) => {
    if (!selectedTemplate) {
      toast.error('Please select a template first');
      return;
    }

    const landingPageData = {
      id: currentPageId || undefined,
      name: pageData?.name || websiteSettings.siteName,
      slug: pageData?.slug || websiteSettings.siteName.toLowerCase().replace(/\s+/g, '-'),
      template_id: selectedTemplate.id,
      configuration: {
        template: selectedTemplate,
        settings: websiteSettings,
        abTestVariant: abTestVariant
      },
      is_published: isPublished,
      seo_title: pageData?.seo_title || websiteSettings.siteName,
      seo_description: pageData?.seo_description || websiteSettings.tagline,
      seo_keywords: pageData?.seo_keywords || []
    };

    const savedPageId = await savePage(landingPageData);
    if (savedPageId) {
      setCurrentPageId(savedPageId);
      // Track save event
      await trackEvent(savedPageId, 'page_saved');
    }
  }, [selectedTemplate, websiteSettings, currentPageId, isPublished, savePage, trackEvent, abTestVariant]);

  const publishWebsite = useCallback(async () => {
    if (!currentPageId) {
      toast.error('Please save the website first');
      return;
    }
    
    await togglePublish(currentPageId, !isPublished);
    setIsPublished(!isPublished);
    
    // Track publish event
    await trackEvent(currentPageId, isPublished ? 'page_unpublished' : 'page_published');
  }, [currentPageId, isPublished, togglePublish, trackEvent]);

  const loadWebsite = useCallback((pageId: string) => {
    const page = pages.find(p => p.id === pageId);
    if (page && page.configuration) {
      setCurrentPageId(page.id);
      setIsPublished(page.is_published);
      
      if (page.configuration.template) {
        setSelectedTemplate(page.configuration.template);
      }
      if (page.configuration.settings) {
        setWebsiteSettings(page.configuration.settings);
      }
      
      toast.success('Website loaded successfully');
    }
  }, [pages]);

  const duplicateWebsite = useCallback(async (pageId: string) => {
    const page = pages.find(p => p.id === pageId);
    if (page) {
      const duplicatedData = {
        ...page,
        name: `${page.name} (Copy)`,
        slug: `${page.slug}-copy-${Date.now()}`,
        is_published: false
      };
      delete duplicatedData.id;
      
      await savePage(duplicatedData);
      toast.success('Website duplicated successfully');
    }
  }, [pages, savePage]);

  const captureFormLead = useCallback(async (formData: {
    email: string;
    name?: string;
    phone?: string;
    source?: string;
    additional_data?: any;
  }) => {
    if (!currentPageId) {
      toast.error('No active page to capture lead');
      return false;
    }
    
    const success = await captureLead(currentPageId, formData);
    if (success && abTestVariant?.id) {
      // Track conversion for A/B testing
      trackConversion(abTestVariant.id);
    }
    return success;
  }, [currentPageId, captureLead, trackConversion]);

  // Load initial page if available
  useEffect(() => {
    if (pages.length > 0 && !currentPageId) {
      const lastPage = pages[0]; // Most recent page
      loadWebsite(lastPage.id);
    }
  }, [pages, currentPageId, loadWebsite]);

  return {
    // Original interface
    selectedTemplate,
    setSelectedTemplate,
    websiteSettings,
    updateWebsiteSettings,
    activeElement,
    setActiveElement,
    previewMode,
    togglePreviewMode,
    saveWebsite,
    
    // Enhanced features
    pages,
    currentPageId,
    isPublished,
    publishWebsite,
    loadWebsite,
    duplicateWebsite,
    captureFormLead,
    getAnalytics,
    getLeads,
    trackEvent,
    abTestVariant,
    
    // Database actions
    deletePage: (pageId: string) => deletePage(pageId)
  };
};
