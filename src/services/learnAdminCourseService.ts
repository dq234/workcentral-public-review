/**
 * LearnAdminCourseService - CRUD for instructor-owned learn_courses
 * Uses RLS policy: "Instructors can manage own courses" (auth.uid() = instructor_id)
 */

import { supabase } from '@/integrations/supabase/client';

export interface LearnCourseCreate {
  title: string;
  slug?: string;
  short_description?: string;
  description?: string;
  category?: string;
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  price?: number;
  currency?: string;
  cover_image_url?: string;
  featured?: boolean;
}

export interface LearnCourseUpdate extends Partial<LearnCourseCreate> {
  is_published?: boolean;
}

export interface LearnAdminCourse {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  category: string | null;
  level: string | null;
  price: number | null;
  currency: string | null;
  cover_image_url: string | null;
  is_published: boolean | null;
  featured: boolean | null;
  instructor_id: string | null;
  instructor_name: string | null;
  total_enrollments: number | null;
  rating: number | null;
  created_at: string | null;
  updated_at: string | null;
}

/**
 * Generate a URL-safe slug from title with uniqueness fallback
 */
const generateSlug = (title: string): string => {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
  
  // Add timestamp suffix for uniqueness
  const timestamp = Date.now().toString(36);
  return `${baseSlug}-${timestamp}`;
};

export const learnAdminCourseService = {
  /**
   * List all courses owned by the current instructor
   */
  async listMyCourses(): Promise<LearnAdminCourse[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('learn_courses')
      .select('*')
      .eq('instructor_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching instructor courses:', error);
      throw error;
    }

    return (data || []) as LearnAdminCourse[];
  },

  /**
   * Create a new course (instructor_id auto-set to current user)
   */
  async createCourse(payload: LearnCourseCreate): Promise<LearnAdminCourse> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // Generate slug if not provided
    const slug = payload.slug || generateSlug(payload.title);

    // Get instructor name from profile (first_name + last_name)
    const { data: profile } = await supabase
      .from('profiles')
      .select('first_name, last_name')
      .eq('id', user.id)
      .single();

    const instructorName = profile 
      ? [profile.first_name, profile.last_name].filter(Boolean).join(' ') || 'Instructor'
      : 'Instructor';

    const { data, error } = await supabase
      .from('learn_courses')
      .insert({
        title: payload.title,
        slug,
        short_description: payload.short_description || null,
        description: payload.description || null,
        category: payload.category || null,
        level: payload.level || 'beginner',
        price: payload.price ?? 0,
        currency: payload.currency || 'NGN',
        cover_image_url: payload.cover_image_url || null,
        featured: payload.featured ?? false,
        is_published: false, // Always start as draft
        instructor_id: user.id,
        instructor_name: instructorName,
        total_enrollments: 0,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating course:', error);
      throw error;
    }

    return data as LearnAdminCourse;
  },

  /**
   * Update an existing course (RLS ensures ownership)
   */
  async updateCourse(courseId: string, patch: LearnCourseUpdate): Promise<LearnAdminCourse> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    // If slug is being updated, regenerate it safely
    const updates: Record<string, any> = { ...patch };
    if (patch.title && !patch.slug) {
      updates.slug = generateSlug(patch.title);
    }

    const { data, error } = await supabase
      .from('learn_courses')
      .update(updates)
      .eq('id', courseId)
      .eq('instructor_id', user.id) // Extra safety (RLS enforces this anyway)
      .select()
      .single();

    if (error) {
      console.error('Error updating course:', error);
      throw error;
    }

    return data as LearnAdminCourse;
  },

  /**
   * Set course published status
   */
  async setPublished(courseId: string, isPublished: boolean): Promise<LearnAdminCourse> {
    return this.updateCourse(courseId, { is_published: isPublished });
  },

  /**
   * Set course featured status
   */
  async setFeatured(courseId: string, isFeatured: boolean): Promise<LearnAdminCourse> {
    return this.updateCourse(courseId, { featured: isFeatured });
  },

  /**
   * Delete a course (soft-delete recommended for production)
   */
  async deleteCourse(courseId: string): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { error } = await supabase
      .from('learn_courses')
      .delete()
      .eq('id', courseId)
      .eq('instructor_id', user.id);

    if (error) {
      console.error('Error deleting course:', error);
      throw error;
    }
  },

  /**
   * Get a single course by ID (for editing)
   */
  async getCourseById(courseId: string): Promise<LearnAdminCourse | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data, error } = await supabase
      .from('learn_courses')
      .select('*')
      .eq('id', courseId)
      .eq('instructor_id', user.id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      console.error('Error fetching course:', error);
      throw error;
    }

    return data as LearnAdminCourse;
  },
};
