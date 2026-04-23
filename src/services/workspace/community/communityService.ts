import { supabase } from '@/integrations/supabase/client';
import { inputSanitizer } from '@/utils/security/inputSanitizer';

// Use types that match the actual Supabase schema
export interface Community {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  avatar_url?: string | null;
  cover_image_url?: string | null;
  is_private: boolean;
  member_count: number;
  post_count: number;
  tags: string[];
  rules: any; // JSON type from Supabase
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  workspace_id?: string | null;
  tenant_id?: string | null;
}

export interface Post {
  id: string;
  community_id: string;
  author_id: string;
  workspace_id?: string | null;
  title: string;
  content?: string | null;
  post_type: 'text' | 'image' | 'link' | 'poll' | 'event_announcement' | 'job_posting' | 'question';
  metadata: any; // JSON type from Supabase
  tags: string[];
  status: 'active' | 'flagged' | 'hidden' | 'deleted';
  is_pinned: boolean;
  is_locked: boolean;
  view_count: number;
  like_count: number;
  comment_count: number;
  share_count: number;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  post_id: string;
  parent_id?: string | null;
  author_id: string;
  workspace_id?: string | null;
  content: string;
  status: 'active' | 'flagged' | 'hidden' | 'deleted';
  like_count: number;
  created_at: string;
  updated_at: string;
}

export interface Reaction {
  id: string;
  user_id: string;
  workspace_id?: string | null;
  target_type: 'post' | 'comment';
  target_id: string;
  reaction_type: 'like' | 'love' | 'insightful' | 'helpful' | 'celebrate' | 'support';
  created_at: string;
}

export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: string;
  joined_at: string;
  reputation_score: number;
  last_active: string;
}

// Types for creating new records
export interface CreateCommunityData {
  name: string;
  slug: string;
  description?: string;
  workspace_id?: string;
  tenant_id?: string;
  is_private?: boolean;
  tags?: string[];
  rules?: any;
  created_by?: string;
}

export interface CreatePostData {
  community_id: string;
  author_id: string;
  workspace_id?: string;
  title: string;
  content?: string;
  post_type?: 'text' | 'image' | 'link' | 'poll' | 'event_announcement' | 'job_posting' | 'question';
  metadata?: any;
  tags?: string[];
}

export interface CreateCommentData {
  post_id: string;
  author_id: string;
  workspace_id?: string;
  content: string;
  parent_id?: string;
}

export interface CreateReactionData {
  user_id: string;
  workspace_id?: string;
  target_type: 'post' | 'comment';
  target_id: string;
  reaction_type: 'like' | 'love' | 'insightful' | 'helpful' | 'celebrate' | 'support';
}

class CommunityService {
  async getCommunities(workspaceId?: string): Promise<Community[]> {
    let query = supabase.from('communities').select('*').order('created_at', { ascending: false });
    
    if (workspaceId) {
      query = query.eq('workspace_id', workspaceId);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  }

  async getCommunity(id: string): Promise<Community | null> {
    const { data, error } = await supabase
      .from('communities')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    
    if (error) throw error;
    return data;
  }

  async createCommunity(community: CreateCommunityData): Promise<Community> {
    // Input sanitization and validation
    const sanitizedName = inputSanitizer.sanitizeString(community.name, 100);
    const sanitizedSlug = inputSanitizer.sanitizeString(community.slug, 100);
    const sanitizedDescription = community.description ? 
      inputSanitizer.sanitizeHtml(community.description) : null;

    // Validate required fields
    if (!sanitizedName.trim() || !sanitizedSlug.trim()) {
      throw new Error('Community name and slug are required');
    }

    // Validate slug format (only alphanumeric and hyphens)
    if (!/^[a-zA-Z0-9-]+$/.test(sanitizedSlug)) {
      throw new Error('Community slug can only contain letters, numbers, and hyphens');
    }

    const sanitizedCommunity = {
      ...community,
      name: sanitizedName,
      slug: sanitizedSlug,
      description: sanitizedDescription,
      tags: community.tags?.map(tag => inputSanitizer.sanitizeString(tag, 50)) || []
    };

    const { data, error } = await supabase
      .from('communities')
      .insert(sanitizedCommunity)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async joinCommunity(communityId: string, userId: string): Promise<CommunityMember> {
    const { data, error } = await supabase
      .from('community_members')
      .insert({
        community_id: communityId,
        user_id: userId,
        role: 'member'
      })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async leaveCommunity(communityId: string, userId: string): Promise<void> {
    const { error } = await supabase
      .from('community_members')
      .delete()
      .eq('community_id', communityId)
      .eq('user_id', userId);
    
    if (error) throw error;
  }

  async getPosts(communityId?: string, limit: number = 20, offset: number = 0): Promise<Post[]> {
    let query = supabase
      .from('posts')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (communityId) {
      query = query.eq('community_id', communityId);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    return data || [];
  }

  async createPost(post: CreatePostData): Promise<Post> {
    // Input sanitization and validation
    const sanitizedTitle = inputSanitizer.sanitizeString(post.title, 200);
    const sanitizedContent = post.content ? inputSanitizer.sanitizeHtml(post.content) : '';
    
    // Validate required fields
    if (!sanitizedTitle.trim()) {
      throw new Error('Post title cannot be empty');
    }

    // Sanitize tags
    const sanitizedTags = post.tags?.map(tag => 
      inputSanitizer.sanitizeString(tag, 50)
    ).filter(tag => tag.length > 0) || [];

    const sanitizedPost = {
      ...post,
      title: sanitizedTitle,
      content: sanitizedContent,
      tags: sanitizedTags
    };

    const { data, error } = await supabase
      .from('posts')
      .insert(sanitizedPost)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updatePost(id: string, updates: Partial<Post>): Promise<Post> {
    const { data, error } = await supabase
      .from('posts')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deletePost(id: string): Promise<void> {
    const { error } = await supabase
      .from('posts')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  async getComments(postId: string): Promise<Comment[]> {
    const { data, error } = await supabase
      .from('comments')
      .select('*')
      .eq('post_id', postId)
      .eq('status', 'active')
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data || [];
  }

  async createComment(comment: CreateCommentData): Promise<Comment> {
    // Input sanitization and validation
    const sanitizedContent = inputSanitizer.sanitizeHtml(comment.content);
    
    // Validate content is not empty after sanitization
    if (!sanitizedContent.trim()) {
      throw new Error('Comment content cannot be empty');
    }

    // Validate content length
    if (sanitizedContent.length > 2000) {
      throw new Error('Comment is too long');
    }

    const sanitizedComment = {
      ...comment,
      content: sanitizedContent
    };

    const { data, error } = await supabase
      .from('comments')
      .insert(sanitizedComment)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async updateComment(id: string, updates: Partial<Comment>): Promise<Comment> {
    const { data, error } = await supabase
      .from('comments')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }

  async deleteComment(id: string): Promise<void> {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
  }

  async getReactions(targetType: 'post' | 'comment', targetId: string): Promise<Reaction[]> {
    const { data, error } = await supabase
      .from('reactions')
      .select('*')
      .eq('target_type', targetType)
      .eq('target_id', targetId);
    
    if (error) throw error;
    return (data || []) as Reaction[];
  }

  async addReaction(reaction: CreateReactionData): Promise<Reaction> {
    const { data, error } = await supabase
      .from('reactions')
      .insert(reaction)
      .select()
      .single();
    
    if (error) throw error;
    return data as Reaction;
  }

  async removeReaction(
    targetType: 'post' | 'comment', 
    targetId: string, 
    userId: string, 
    reactionType: 'like' | 'love' | 'insightful' | 'helpful' | 'celebrate' | 'support'
  ): Promise<void> {
    const { error } = await supabase
      .from('reactions')
      .delete()
      .eq('target_type', targetType)
      .eq('target_id', targetId)
      .eq('user_id', userId)
      .eq('reaction_type', reactionType);
    
    if (error) throw error;
  }

  async searchPosts(query: string, communityId?: string): Promise<Post[]> {
    let searchQuery = supabase
      .from('posts')
      .select('*')
      .eq('status', 'active')
      .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
      .order('created_at', { ascending: false });
    
    if (communityId) {
      searchQuery = searchQuery.eq('community_id', communityId);
    }
    
    const { data, error } = await searchQuery;
    
    if (error) throw error;
    return data || [];
  }
}

export const communityService = new CommunityService();