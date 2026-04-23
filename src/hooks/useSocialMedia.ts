import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { SocialPost } from '@/pages/app/tools/marketing/types';

export interface DatabaseSocialPost {
  id: string;
  workspace_id: string;
  campaign_id: string | null;
  title: string | null;
  content: string;
  platforms: any;
  media_urls: any;
  hashtags: any;
  status: string;
  scheduled_at: string | null;
  published_at: string | null;
  engagement_metrics: any;
  platform_post_ids: any;
  settings: any;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export const useSocialMedia = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Convert database post to SocialPost interface
  const convertToSocialPost = (dbPost: DatabaseSocialPost): SocialPost => ({
    id: dbPost.id,
    content: dbPost.content,
    platforms: Array.isArray(dbPost.platforms) ? dbPost.platforms : [],
    status: dbPost.status as 'draft' | 'scheduled' | 'published',
    scheduledDate: dbPost.scheduled_at || undefined,
    publishedDate: dbPost.published_at || undefined,
    metrics: dbPost.engagement_metrics ? {
      likes: dbPost.engagement_metrics.likes || 0,
      comments: dbPost.engagement_metrics.comments || 0,
      shares: dbPost.engagement_metrics.shares || 0
    } : null,
    mediaUrls: Array.isArray(dbPost.media_urls) ? dbPost.media_urls : []
  });

  // Convert SocialPost to database format
  const convertFromSocialPost = (post: Omit<SocialPost, 'id'>, workspaceId: string) => ({
    workspace_id: workspaceId,
    content: post.content,
    platforms: post.platforms,
    status: post.status,
    scheduled_at: post.scheduledDate || null,
    published_at: post.publishedDate || null,
    media_urls: post.mediaUrls,
    engagement_metrics: post.metrics,
    created_by: user?.id
  });

  const fetchPosts = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('social_media_posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchError) throw fetchError;

      const convertedPosts = data?.map(convertToSocialPost) || [];
      setPosts(convertedPosts);
    } catch (err) {
      console.error('Error fetching social posts:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch posts');
    } finally {
      setIsLoading(false);
    }
  };

  const createPost = async (postData: Omit<SocialPost, 'id'>, workspaceId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const dbPost = convertFromSocialPost(postData, workspaceId);
      
      const { data, error: insertError } = await supabase
        .from('social_media_posts')
        .insert([dbPost])
        .select()
        .single();

      if (insertError) throw insertError;

      const newPost = convertToSocialPost(data);
      setPosts(prev => [newPost, ...prev]);
      return newPost;
    } catch (err) {
      console.error('Error creating social post:', err);
      throw err;
    }
  };

  const updatePost = async (postId: string, updates: Partial<SocialPost>) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const dbUpdates: any = {};
      
      if (updates.content !== undefined) dbUpdates.content = updates.content;
      if (updates.platforms !== undefined) dbUpdates.platforms = updates.platforms;
      if (updates.status !== undefined) dbUpdates.status = updates.status;
      if (updates.scheduledDate !== undefined) dbUpdates.scheduled_at = updates.scheduledDate;
      if (updates.publishedDate !== undefined) dbUpdates.published_at = updates.publishedDate;
      if (updates.mediaUrls !== undefined) dbUpdates.media_urls = updates.mediaUrls;
      if (updates.metrics !== undefined) dbUpdates.engagement_metrics = updates.metrics;

      const { data, error: updateError } = await supabase
        .from('social_media_posts')
        .update(dbUpdates)
        .eq('id', postId)
        .select()
        .single();

      if (updateError) throw updateError;

      const updatedPost = convertToSocialPost(data);
      setPosts(prev => prev.map(post => post.id === postId ? updatedPost : post));
      return updatedPost;
    } catch (err) {
      console.error('Error updating social post:', err);
      throw err;
    }
  };

  const deletePost = async (postId: string) => {
    if (!user) throw new Error('User not authenticated');

    try {
      const { error: deleteError } = await supabase
        .from('social_media_posts')
        .delete()
        .eq('id', postId);

      if (deleteError) throw deleteError;

      setPosts(prev => prev.filter(post => post.id !== postId));
    } catch (err) {
      console.error('Error deleting social post:', err);
      throw err;
    }
  };

  const publishPost = async (postId: string) => {
    return updatePost(postId, {
      status: 'published',
      publishedDate: new Date().toISOString()
    });
  };

  useEffect(() => {
    if (user) {
      fetchPosts();
    }
  }, [user]);

  return {
    posts,
    isLoading,
    error,
    createPost,
    updatePost,
    deletePost,
    publishPost,
    refreshPosts: fetchPosts
  };
};