import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  author_name: string;
  author_title: string | null;
  author_image: string | null;
  category_id: string | null;
  tags: string[];
  featured_image: string | null;
  meta_description: string | null;
  keywords: string[];
  read_time_minutes: number;
  status: string;
  seo_score: number | null;
  view_count: number;
  published_at: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  // joined
  category?: BlogCategory | null;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  sort_order: number;
}

// ── Public hooks ──

export function useBlogCategories() {
  return useQuery({
    queryKey: ['blog-categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_categories')
        .select('*')
        .order('sort_order');
      if (error) throw error;
      return (data ?? []) as BlogCategory[];
    },
  });
}

export function usePublishedPosts(options?: {
  categorySlug?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const { categorySlug, search, page = 1, pageSize = 9 } = options ?? {};

  return useQuery({
    queryKey: ['blog-posts', 'published', categorySlug, search, page],
    queryFn: async () => {
      let query = supabase
        .from('blog_posts')
        .select('*, blog_categories(*)', { count: 'exact' })
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (categorySlug) {
        // subfilter by category slug via join
        const { data: cat } = await supabase
          .from('blog_categories')
          .select('id')
          .eq('slug', categorySlug)
          .single();
        if (cat) query = query.eq('category_id', cat.id);
      }

      if (search) {
        query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);
      }

      const from = (page - 1) * pageSize;
      query = query.range(from, from + pageSize - 1);

      const { data, error, count } = await query;
      if (error) throw error;

      const posts = (data ?? []).map((p: any) => ({
        ...p,
        category: p.blog_categories ?? null,
      })) as BlogPost[];

      return { posts, total: count ?? 0, page, pageSize };
    },
  });
}

export function useBlogPost(slug: string) {
  return useQuery({
    queryKey: ['blog-post', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*, blog_categories(*)')
        .eq('slug', slug)
        .single();
      if (error) throw error;
      // increment view
      supabase.rpc('increment_blog_view' as any, { post_slug: slug }).then(() => {});
      return { ...data, category: (data as any).blog_categories ?? null } as BlogPost;
    },
    enabled: !!slug,
  });
}

// ── Admin hooks ──

export function useAllPosts() {
  return useQuery({
    queryKey: ['blog-posts', 'all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*, blog_categories(*)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []).map((p: any) => ({
        ...p,
        category: p.blog_categories ?? null,
      })) as BlogPost[];
    },
  });
}

export function useSaveBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (post: Partial<BlogPost> & { id?: string }) => {
      const { category, ...rest } = post as any;
      if (rest.id) {
        const { error } = await supabase.from('blog_posts').update(rest).eq('id', rest.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('blog_posts').insert(rest);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blog-posts'] });
      toast.success('Post saved');
    },
    onError: (e: any) => toast.error(e.message),
  });
}

export function useDeleteBlogPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('blog_posts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['blog-posts'] });
      toast.success('Post deleted');
    },
    onError: (e: any) => toast.error(e.message),
  });
}

// ── Newsletter ──

export function useNewsletterSubscribe() {
  return useMutation({
    mutationFn: async (email: string) => {
      const { error } = await supabase
        .from('newsletter_subscriptions')
        .upsert({ email, is_active: true }, { onConflict: 'email' });
      if (error) throw error;
    },
    onSuccess: () => toast.success('Subscribed! 🎉'),
    onError: (e: any) => toast.error(e.message),
  });
}
