import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/hooks/useWorkspace';
import { toast } from 'sonner';

export interface LandingPage {
  id: string;
  name: string;
  slug: string;
  template_id: string;
  configuration: any;
  is_published: boolean;
  custom_domain?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string[];
  created_at: string;
  updated_at: string;
}

export interface LandingPageLead {
  id: string;
  page_id: string;
  email: string;
  name?: string;
  phone?: string;
  data: any;
  source: string;
  created_at: string;
}

export interface LandingPageAnalytics {
  page_id: string;
  event_type: string;
  visitor_count: number;
  conversion_rate: number;
  date: string;
}

export const useLandingPageDatabase = () => {
  const { user } = useAuth();
  const { activeWorkspace } = useWorkspace();
  const [pages, setPages] = useState<LandingPage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // For now, use localStorage until the database tables are properly integrated
  const STORAGE_KEY = 'landing-pages';

  // Fetch user's landing pages
  const fetchPages = async () => {
    if (!user || !activeWorkspace?.id) return;
    
    setIsLoading(true);
    try {
      // Use localStorage for now
      const storedPages = localStorage.getItem(`${STORAGE_KEY}-${activeWorkspace.id}`);
      const pages = storedPages ? JSON.parse(storedPages) : [];
      setPages(pages);
    } catch (error) {
      console.error('Error fetching landing pages:', error);
      toast.error('Failed to load landing pages');
    } finally {
      setIsLoading(false);
    }
  };

  // Save landing page
  const savePage = async (pageData: Partial<LandingPage>): Promise<string | null> => {
    if (!user || !activeWorkspace?.id) return null;

    try {
      const pageId = pageData.id || `page-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const now = new Date().toISOString();
      
      const newPage: LandingPage = {
        id: pageId,
        name: pageData.name || 'Untitled Page',
        slug: pageData.slug || 'untitled-page',
        template_id: pageData.template_id || '',
        configuration: pageData.configuration || {},
        is_published: pageData.is_published || false,
        custom_domain: pageData.custom_domain,
        seo_title: pageData.seo_title,
        seo_description: pageData.seo_description,
        seo_keywords: pageData.seo_keywords || [],
        created_at: pageData.created_at || now,
        updated_at: now
      };

      // Update localStorage
      const storedPages = localStorage.getItem(`${STORAGE_KEY}-${activeWorkspace.id}`);
      const existingPages: LandingPage[] = storedPages ? JSON.parse(storedPages) : [];
      
      const pageIndex = existingPages.findIndex(p => p.id === pageId);
      if (pageIndex >= 0) {
        existingPages[pageIndex] = newPage;
      } else {
        existingPages.unshift(newPage);
      }
      
      localStorage.setItem(`${STORAGE_KEY}-${activeWorkspace.id}`, JSON.stringify(existingPages));
      
      toast.success('Landing page saved successfully');
      await fetchPages(); // Refresh the list
      return pageId;
    } catch (error) {
      console.error('Error saving landing page:', error);
      toast.error('Failed to save landing page');
      return null;
    }
  };

  // Delete landing page
  const deletePage = async (pageId: string) => {
    if (!activeWorkspace?.id) return;
    
    try {
      const storedPages = localStorage.getItem(`${STORAGE_KEY}-${activeWorkspace.id}`);
      const existingPages: LandingPage[] = storedPages ? JSON.parse(storedPages) : [];
      
      const filteredPages = existingPages.filter(p => p.id !== pageId);
      localStorage.setItem(`${STORAGE_KEY}-${activeWorkspace.id}`, JSON.stringify(filteredPages));
      
      toast.success('Landing page deleted');
      await fetchPages(); // Refresh the list
    } catch (error) {
      console.error('Error deleting landing page:', error);
      toast.error('Failed to delete landing page');
    }
  };

  // Publish/unpublish page
  const togglePublish = async (pageId: string, isPublished: boolean) => {
    if (!activeWorkspace?.id) return;
    
    try {
      const storedPages = localStorage.getItem(`${STORAGE_KEY}-${activeWorkspace.id}`);
      const existingPages: LandingPage[] = storedPages ? JSON.parse(storedPages) : [];
      
      const pageIndex = existingPages.findIndex(p => p.id === pageId);
      if (pageIndex >= 0) {
        existingPages[pageIndex].is_published = isPublished;
        existingPages[pageIndex].updated_at = new Date().toISOString();
        localStorage.setItem(`${STORAGE_KEY}-${activeWorkspace.id}`, JSON.stringify(existingPages));
      }
      
      toast.success(isPublished ? 'Page published' : 'Page unpublished');
      await fetchPages();
    } catch (error) {
      console.error('Error updating publish status:', error);
      toast.error('Failed to update page');
    }
  };

  // Track analytics event
  const trackEvent = async (pageId: string, eventType: string, eventData?: any) => {
    try {
      // For now, just log to console - in production this would send to analytics
      console.log('Landing page event:', { pageId, eventType, eventData });
      
      // Store basic analytics in localStorage
      const analyticsKey = `analytics-${pageId}`;
      const existingAnalytics = JSON.parse(localStorage.getItem(analyticsKey) || '[]');
      existingAnalytics.push({
        event_type: eventType,
        event_data: eventData || {},
        timestamp: new Date().toISOString(),
        visitor_id: sessionStorage.getItem('visitor_id') || 'anonymous'
      });
      localStorage.setItem(analyticsKey, JSON.stringify(existingAnalytics));
    } catch (error) {
      console.error('Error tracking event:', error);
    }
  };

  // Capture lead
  const captureLead = async (pageId: string, leadData: {
    email: string;
    name?: string;
    phone?: string;
    source?: string;
    additional_data?: any;
  }) => {
    try {
      const lead: LandingPageLead = {
        id: `lead-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        page_id: pageId,
        email: leadData.email,
        name: leadData.name,
        phone: leadData.phone,
        data: leadData.additional_data || {},
        source: leadData.source || 'landing_page',
        created_at: new Date().toISOString()
      };

      // Store lead in localStorage
      const leadsKey = `leads-${pageId}`;
      const existingLeads = JSON.parse(localStorage.getItem(leadsKey) || '[]');
      existingLeads.unshift(lead);
      localStorage.setItem(leadsKey, JSON.stringify(existingLeads));
      
      // Track conversion event
      await trackEvent(pageId, 'conversion', { email: leadData.email });
      
      toast.success('Lead captured successfully');
      return true;
    } catch (error) {
      console.error('Error capturing lead:', error);
      toast.error('Failed to capture lead');
      return false;
    }
  };

  // Get page analytics
  const getAnalytics = async (pageId: string, days: number = 30) => {
    try {
      const analyticsKey = `analytics-${pageId}`;
      const rawAnalytics = JSON.parse(localStorage.getItem(analyticsKey) || '[]');
      
      // Process analytics data to group by day
      const dailyAnalytics: Record<string, { visitor_count: number; conversion_rate: number }> = {};
      const leads = await getLeads(pageId);
      
      rawAnalytics.forEach((event: any) => {
        const date = new Date(event.timestamp).toISOString().split('T')[0];
        if (!dailyAnalytics[date]) {
          dailyAnalytics[date] = { visitor_count: 0, conversion_rate: 0 };
        }
        if (event.event_type === 'page_view') {
          dailyAnalytics[date].visitor_count += 1;
        }
      });
      
      // Calculate conversion rates
      Object.keys(dailyAnalytics).forEach(date => {
        const dailyLeads = leads.filter(lead => 
          new Date(lead.created_at).toISOString().split('T')[0] === date
        ).length;
        const visitors = dailyAnalytics[date].visitor_count;
        dailyAnalytics[date].conversion_rate = visitors > 0 ? (dailyLeads / visitors) * 100 : 0;
      });
      
      return Object.entries(dailyAnalytics).map(([date, data]) => ({
        page_id: pageId,
        date,
        visitor_count: data.visitor_count,
        conversion_rate: data.conversion_rate,
        event_type: 'daily_summary'
      }));
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return [];
    }
  };

  // Get page leads
  const getLeads = async (pageId: string) => {
    try {
      const leadsKey = `leads-${pageId}`;
      const leads = JSON.parse(localStorage.getItem(leadsKey) || '[]');
      return leads;
    } catch (error) {
      console.error('Error fetching leads:', error);
      return [];
    }
  };

  useEffect(() => {
    fetchPages();
  }, [user, activeWorkspace]);

  return {
    pages,
    isLoading,
    fetchPages,
    savePage,
    deletePage,
    togglePublish,
    trackEvent,
    captureLead,
    getAnalytics,
    getLeads
  };
};