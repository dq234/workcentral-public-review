import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface ContentItem {
  id: string;
  workspace_id: string;
  title: string;
  content?: string;
  content_type: 'blog' | 'video' | 'email' | 'graphic' | 'social' | 'newsletter' | 'infographic' | 'podcast' | 'webinar';
  status: 'draft' | 'in_progress' | 'review' | 'approved' | 'published' | 'archived';
  assigned_to?: string;
  due_date?: string;
  published_at?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  ai_generated?: boolean;
  performance_metrics?: Record<string, any>;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface ContentPerformance {
  id: string;
  workspace_id: string;
  content_id?: string;
  platform: string;
  views: number;
  likes: number;
  shares: number;
  comments: number;
  click_through_rate: number;
  engagement_rate: number;
  conversion_rate: number;
  reach: number;
  impressions: number;
  ai_performance_score?: number;
  optimization_suggestions?: string[];
  date_recorded: string;
  created_at: string;
}

export interface GenerateContentRequest {
  prompt: string;
  contentType: string;
  targetAudience: string;
  tone: string;
}

export const useContentManagement = (workspaceId?: string) => {
  const { user } = useAuth();
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [performance, setPerformance] = useState<ContentPerformance[]>([]);
  const [metrics, setMetrics] = useState({
    totalViews: 0,
    totalLikes: 0,
    totalShares: 0,
    totalComments: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Convert database item to ContentItem interface
  const convertToContentItem = (dbItem: any): ContentItem => ({
    id: dbItem.id,
    workspace_id: dbItem.workspace_id,
    title: dbItem.title,
    content: dbItem.content,
    content_type: dbItem.content_type,
    status: dbItem.status,
    assigned_to: dbItem.assigned_to,
    due_date: dbItem.due_date,
    published_at: dbItem.published_at,
    tags: dbItem.tags || [],
    metadata: dbItem.metadata,
    ai_generated: dbItem.ai_generated,
    performance_metrics: dbItem.performance_metrics,
    created_by: dbItem.created_by,
    created_at: dbItem.created_at,
    updated_at: dbItem.updated_at
  });

  // Fetch content items
  const fetchContent = async () => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('content-management-api/content', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      setContentItems(data || []);
    } catch (err) {
      console.error('Error fetching content:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch content');
    }
  };

  // Create content item
  const createContent = async (contentData: Omit<ContentItem, 'id' | 'workspace_id' | 'created_at' | 'updated_at'>) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('content-management-api/content', {
        method: 'POST',
        body: { 
          ...contentData, 
          workspace_id: workspaceId,
          created_by: user?.id 
        }
      });

      if (error) throw error;
      
      setContentItems(prev => [data, ...prev]);
      return data;
    } catch (err) {
      console.error('Error creating content:', err);
      throw err;
    }
  };

  // Update content item
  const updateContent = async (contentId: string, updates: Partial<ContentItem>) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase
        .from('content_items')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', contentId)
        .eq('workspace_id', workspaceId)
        .select()
        .single();

      if (error) throw error;
      
      setContentItems(prev => prev.map(item => 
        item.id === contentId ? convertToContentItem(data) : item
      ));
      return data;
    } catch (err) {
      console.error('Error updating content:', err);
      throw err;
    }
  };

  // Delete content item
  const deleteContent = async (contentId: string) => {
    if (!workspaceId) return;

    try {
      const { error } = await supabase
        .from('content_items')
        .delete()
        .eq('id', contentId)
        .eq('workspace_id', workspaceId);

      if (error) throw error;
      
      setContentItems(prev => prev.filter(item => item.id !== contentId));
    } catch (err) {
      console.error('Error deleting content:', err);
      throw err;
    }
  };

  // Generate AI content
  const generateContent = async (request: GenerateContentRequest) => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('content-management-api/content-generate', {
        method: 'POST',
        body: { ...request, workspace_id: workspaceId }
      });

      if (error) throw error;
      
      // Update content items with new AI-generated content
      if (data.item) {
        setContentItems(prev => [data.item as ContentItem, ...prev]);
      }
      
      return data;
    } catch (err) {
      console.error('Error generating content:', err);
      throw err;
    }
  };

  // Fetch content performance
  const fetchPerformance = async () => {
    if (!workspaceId) return;

    try {
      const { data, error } = await supabase.functions.invoke('content-management-api/performance', {
        method: 'GET',
        body: { workspace_id: workspaceId }
      });

      if (error) throw error;
      
      setPerformance(data.performance || []);
      setMetrics(data.metrics || {
        totalViews: 0,
        totalLikes: 0,
        totalShares: 0,
        totalComments: 0
      });
    } catch (err) {
      console.error('Error fetching performance:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch performance');
    }
  };

  // Get optimization suggestions
  const getOptimizationSuggestions = async (contentId: string): Promise<string | null> => {
    if (!workspaceId) return null;

    try {
      const { data, error } = await supabase.functions.invoke('content-management-api/optimize', {
        method: 'POST',
        body: { workspace_id: workspaceId, contentId }
      });

      if (error) throw error;
      return data.suggestions;
    } catch (err) {
      console.error('Error getting optimization suggestions:', err);
      throw err;
    }
  };

  // Track content performance
  const trackPerformance = async (
    contentId: string,
    platform: string,
    metrics: {
      views?: number;
      likes?: number;
      shares?: number;
      comments?: number;
      click_through_rate?: number;
      engagement_rate?: number;
      conversion_rate?: number;
      reach?: number;
      impressions?: number;
    }
  ) => {
    if (!workspaceId) return;

    try {
      const { error } = await supabase
        .from('content_performance')
        .upsert({
          workspace_id: workspaceId,
          content_id: contentId,
          platform,
          ...metrics,
          date_recorded: new Date().toISOString().split('T')[0]
        });

      if (error) throw error;
      await fetchPerformance(); // Refresh performance data
    } catch (err) {
      console.error('Error tracking performance:', err);
      throw err;
    }
  };

  // Schedule content
  const scheduleContent = async (contentId: string, scheduledDate: string, platforms: string[]) => {
    try {
      const updates = {
        status: 'approved' as const,
        metadata: {
          scheduled_for: scheduledDate,
          platforms: platforms,
          scheduled_at: new Date().toISOString()
        }
      };

      await updateContent(contentId, updates);
      
      // Here you would typically integrate with social media scheduling APIs
      // For now, we'll just update the content status
      
    } catch (err) {
      console.error('Error scheduling content:', err);
      throw err;
    }
  };

  // Get content by status
  const getContentByStatus = (status: ContentItem['status']) => {
    return contentItems.filter(item => item.status === status);
  };

  // Get content by type
  const getContentByType = (type: ContentItem['content_type']) => {
    return contentItems.filter(item => item.content_type === type);
  };

  // Get overdue content
  const getOverdueContent = () => {
    const now = new Date();
    return contentItems.filter(item => 
      item.due_date && 
      new Date(item.due_date) < now && 
      item.status !== 'published' && 
      item.status !== 'archived'
    );
  };

  // Initialize data on mount
  useEffect(() => {
    if (workspaceId && user) {
      const initializeData = async () => {
        setIsLoading(true);
        setError(null);
        
        try {
          await Promise.all([
            fetchContent(),
            fetchPerformance()
          ]);
        } finally {
          setIsLoading(false);
        }
      };

      initializeData();
    }
  }, [workspaceId, user]);

  return {
    // State
    contentItems,
    performance,
    metrics,
    isLoading,
    error,

    // Content management functions
    createContent,
    updateContent,
    deleteContent,
    fetchContent,

    // AI functions
    generateContent,
    generateAIContent: generateContent,
    getOptimizationSuggestions,

    // Performance functions
    fetchPerformance,
    trackPerformance,

    // Scheduling functions
    scheduleContent,

    // Utility functions
    getContentByStatus,
    getContentByType,
    getOverdueContent,

    // Refresh function
    refresh: async () => {
      if (workspaceId && user) {
        await Promise.all([
          fetchContent(),
          fetchPerformance()
        ]);
      }
    }
  };
};