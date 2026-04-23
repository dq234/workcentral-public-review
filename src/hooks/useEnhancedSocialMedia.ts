import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

export interface SocialMediaAccount {
  id: string;
  workspace_id: string;
  platform: 'facebook' | 'instagram' | 'twitter' | 'linkedin' | 'youtube' | 'tiktok' | 'pinterest';
  account_name: string;
  account_handle: string;
  account_id: string;
  is_active: boolean;
  permissions: string[];
  account_metrics: any;
  last_sync_at: string | null;
  created_at: string;
}

export interface SocialMediaTemplate {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  template_type: 'post' | 'story' | 'reel' | 'carousel' | 'video';
  platforms: string[];
  content_structure: any;
  default_hashtags: string[];
  default_mentions: string[];
  usage_count: number;
  is_public: boolean;
  created_at: string;
  created_by: string;
}

export interface Influencer {
  id: string;
  workspace_id: string;
  name: string;
  email: string | null;
  platforms: any;
  follower_counts: any;
  engagement_rates: any;
  niche_categories: string[];
  location: string | null;
  contact_status: 'not_contacted' | 'contacted' | 'negotiating' | 'signed' | 'declined';
  collaboration_history: any[];
  rates: any;
  notes: string | null;
  created_at: string;
}

export interface SocialMention {
  id: string;
  workspace_id: string;
  keyword_id: string | null;
  platform: string;
  mention_id: string;
  author_handle: string;
  author_name: string | null;
  content: string;
  url: string | null;
  sentiment_score: number | null;
  engagement_metrics: any;
  mention_type: 'mention' | 'hashtag' | 'direct' | null;
  is_verified_author: boolean;
  mentioned_at: string;
  created_at: string;
}

export interface HashtagAnalytics {
  id: string;
  workspace_id: string;
  hashtag: string;
  platform: string;
  usage_count: number;
  reach_estimate: number;
  engagement_rate: number;
  trending_score: number;
  related_hashtags: string[];
  sentiment_score: number;
  last_updated: string;
  created_at: string;
}

export interface CalendarEvent {
  id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  event_type: 'post' | 'campaign' | 'milestone' | 'trend' | 'holiday';
  platforms: string[];
  scheduled_date: string;
  scheduled_time: string | null;
  status: 'planned' | 'in_progress' | 'completed' | 'cancelled';
  post_ids: string[];
  campaign_id: string | null;
  assigned_to: string | null;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  created_at: string;
}

export const useEnhancedSocialMedia = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Social Media Accounts
  const [accounts, setAccounts] = useState<SocialMediaAccount[]>([]);

  const fetchAccounts = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const { data, error } = await supabase.functions.invoke('social-media-api', {
        body: null,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (error) throw error;
      setAccounts(data || []);
    } catch (err) {
      console.error('Error fetching social accounts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch accounts');
    } finally {
      setIsLoading(false);
    }
  };

  const createAccount = async (accountData: Omit<SocialMediaAccount, 'id' | 'workspace_id' | 'created_at'>) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { data, error } = await supabase.functions.invoke('social-media-api', {
        body: accountData,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (error) throw error;
      
      setAccounts(prev => [data, ...prev]);
      return data;
    } catch (err) {
      console.error('Error creating social account:', err);
      throw err;
    }
  };

  // Templates
  const [templates, setTemplates] = useState<SocialMediaTemplate[]>([]);

  const fetchTemplates = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const response = await fetch('/functions/v1/social-media-api/templates', {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) throw new Error('Failed to fetch templates');
      
      const data = await response.json();
      setTemplates(data || []);
    } catch (err) {
      console.error('Error fetching templates:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch templates');
    } finally {
      setIsLoading(false);
    }
  };

  const createTemplate = async (templateData: Omit<SocialMediaTemplate, 'id' | 'workspace_id' | 'created_at' | 'created_by' | 'usage_count'>) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const response = await fetch('/functions/v1/social-media-api/templates', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(templateData)
      });

      if (!response.ok) throw new Error('Failed to create template');
      
      const data = await response.json();
      setTemplates(prev => [data, ...prev]);
      return data;
    } catch (err) {
      console.error('Error creating template:', err);
      throw err;
    }
  };

  // Social Listening
  const [mentions, setMentions] = useState<SocialMention[]>([]);

  const fetchMentions = async (filters?: { keyword_id?: string; sentiment?: string }) => {
    if (!user) return;

    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (filters?.keyword_id) params.append('keyword_id', filters.keyword_id);
      if (filters?.sentiment) params.append('sentiment', filters.sentiment);

      const response = await fetch(`/functions/v1/social-media-api/listening/mentions?${params}`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) throw new Error('Failed to fetch mentions');
      
      const data = await response.json();
      setMentions(data || []);
    } catch (err) {
      console.error('Error fetching mentions:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch mentions');
    } finally {
      setIsLoading(false);
    }
  };

  // Hashtag Analytics
  const [hashtagAnalytics, setHashtagAnalytics] = useState<HashtagAnalytics[]>([]);

  const fetchHashtagAnalytics = async (platform?: string) => {
    if (!user) return;

    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (platform) params.append('platform', platform);

      const response = await fetch(`/functions/v1/social-media-api/hashtags/analytics?${params}`, {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) throw new Error('Failed to fetch hashtag analytics');
      
      const data = await response.json();
      setHashtagAnalytics(data || []);
    } catch (err) {
      console.error('Error fetching hashtag analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch hashtag analytics');
    } finally {
      setIsLoading(false);
    }
  };

  // Publishing
  const publishPost = async (postId: string, platforms: string[]) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const response = await fetch('/functions/v1/social-media-automation/publish', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ postId, platforms })
      });

      if (!response.ok) throw new Error('Failed to publish post');
      
      return await response.json();
    } catch (err) {
      console.error('Error publishing post:', err);
      throw err;
    }
  };

  // Analytics Dashboard
  const [dashboardData, setDashboardData] = useState<any>(null);

  const fetchDashboard = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const response = await fetch('/functions/v1/social-media-api/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) throw new Error('Failed to fetch dashboard');
      
      const data = await response.json();
      setDashboardData(data);
    } catch (err) {
      console.error('Error fetching dashboard:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAccounts();
      fetchTemplates();
      fetchMentions();
      fetchHashtagAnalytics();
      fetchDashboard();
    }
  }, [user]);

  return {
    // State
    accounts,
    templates,
    mentions,
    hashtagAnalytics,
    dashboardData,
    isLoading,
    error,

    // Social Media Accounts
    fetchAccounts,
    createAccount,

    // Templates
    fetchTemplates,
    createTemplate,

    // Social Listening
    fetchMentions,

    // Hashtag Analytics
    fetchHashtagAnalytics,

    // Publishing
    publishPost,

    // Dashboard
    fetchDashboard,

    // Utilities
    clearError: () => setError(null)
  };
};