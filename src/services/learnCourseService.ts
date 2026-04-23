/**
 * LearnCourseService - Uses ONLY learn_* tables for LMS data
 * This replaces the legacy courseService that uses courses table and mock data
 */

import { supabase } from '@/integrations/supabase/client';
import { LearnCourse, LearnModule, LearnEnrollment, learnService } from './learnService';

export interface LearnCourseWithStats extends LearnCourse {
  enrollment_count: number;
  average_rating: number | null;
  instructor_name: string;
  instructor_avatar_url?: string;
}

export interface LearnCoursesFilters {
  category?: string;
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  price_range?: 'free' | 'paid' | 'premium';
  search?: string;
  sort_by?: 'newest' | 'popular' | 'price_low' | 'price_high' | 'rating' | 'featured';
  featured?: boolean;
  limit?: number;
  offset?: number;
}

export const learnCourseService = {
  /**
   * Get all published courses with REAL statistics from learn_* tables
   */
  async getCourses(filters: LearnCoursesFilters = {}): Promise<LearnCourseWithStats[]> {
    let query = supabase
      .from('learn_courses')
      .select('*')
      .eq('is_published', true);

    // Apply search filter
    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    // Apply category filter
    if (filters.category) {
      query = query.eq('category', filters.category);
    }

    // Apply level filter
    if (filters.level) {
      query = query.eq('level', filters.level);
    }

    // Apply featured filter
    if (filters.featured) {
      query = query.eq('featured', true);
    }

    // Apply price range filter - use actual price column
    if (filters.price_range === 'free') {
      query = query.eq('price', 0);
    } else if (filters.price_range === 'paid') {
      query = query.gt('price', 0).lt('price', 50000); // Up to 50k NGN
    } else if (filters.price_range === 'premium') {
      query = query.gte('price', 50000);
    }

    // Apply sorting
    switch (filters.sort_by) {
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      case 'price_low':
        query = query.order('price', { ascending: true });
        break;
      case 'price_high':
        query = query.order('price', { ascending: false });
        break;
      case 'popular':
        query = query.order('total_enrollments', { ascending: false });
        break;
      case 'rating':
        query = query.order('rating', { ascending: false });
        break;
      case 'featured':
      default:
        query = query.order('featured', { ascending: false }).order('created_at', { ascending: false });
    }

    // Apply pagination
    if (filters.limit) {
      query = query.limit(filters.limit);
    }
    if (filters.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching learn courses:', error);
      throw error;
    }

    if (!data || data.length === 0) {
      return [];
    }

    // Get real enrollment counts from learn_enrollments
    const courseIds = data.map(c => c.id);
    const { data: enrollmentCounts } = await supabase
      .from('learn_enrollments')
      .select('course_id')
      .in('course_id', courseIds);

    // Count enrollments per course
    const enrollmentCountMap: Record<string, number> = {};
    enrollmentCounts?.forEach(e => {
      enrollmentCountMap[e.course_id] = (enrollmentCountMap[e.course_id] || 0) + 1;
    });

    // Transform data with REAL statistics
    const coursesWithStats: LearnCourseWithStats[] = data.map(course => ({
      ...course,
      enrollment_count: enrollmentCountMap[course.id] || course.total_enrollments || 0,
      average_rating: course.rating || null, // Use actual rating from DB, null if none
      instructor_name: course.instructor_name || 'WorkCentral Faculty',
      instructor_avatar_url: course.instructor_avatar_url
    })) as LearnCourseWithStats[];

    return coursesWithStats;
  },

  /**
   * Get featured courses
   */
  async getFeaturedCourses(limit = 6): Promise<LearnCourseWithStats[]> {
    return this.getCourses({ featured: true, limit });
  },

  /**
   * Get course by ID with full details
   */
  async getCourseById(courseId: string): Promise<LearnCourse | null> {
    return learnService.getCourseById(courseId);
  },

  /**
   * Get course by slug with full details
   */
  async getCourseBySlug(slug: string): Promise<LearnCourse | null> {
    return learnService.getCourseBySlug(slug);
  },

  /**
   * Get all unique categories from published courses
   */
  async getCategories(): Promise<{ name: string; slug: string; count: number }[]> {
    const { data, error } = await supabase
      .from('learn_courses')
      .select('category')
      .eq('is_published', true)
      .not('category', 'is', null);

    if (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }

    // Count courses per category
    const categoryCount: Record<string, number> = {};
    data?.forEach(c => {
      if (c.category) {
        categoryCount[c.category] = (categoryCount[c.category] || 0) + 1;
      }
    });

    // Transform to array with slug
    return Object.entries(categoryCount)
      .map(([name, count]) => ({
        name,
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        count
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  /**
   * Get course statistics (REAL data only)
   */
  async getCourseStats(): Promise<{
    total_courses: number;
    total_students: number;
    total_categories: number;
  }> {
    const [coursesResult, enrollmentsResult, categoriesResult] = await Promise.all([
      supabase.from('learn_courses').select('id', { count: 'exact', head: true }).eq('is_published', true),
      supabase.from('learn_enrollments').select('id', { count: 'exact', head: true }),
      this.getCategories()
    ]);

    return {
      total_courses: coursesResult.count || 0,
      total_students: enrollmentsResult.count || 0,
      total_categories: categoriesResult.length
    };
  },

  /**
   * Check if user is enrolled in a course
   */
  async isEnrolled(courseId: string): Promise<boolean> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;

    const { data } = await supabase
      .from('learn_enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .single();

    return !!data;
  },

  /**
   * Enroll in a free course (server-side validation)
   */
  async enrollFreeCourse(courseId: string): Promise<LearnEnrollment> {
    return learnService.enrollFreeCourse(courseId);
  },

  /**
   * Initialize payment for paid course
   */
  async initializePayment(courseId: string, provider: 'paystack' | 'flutterwave') {
    return learnService.initializePayment(courseId, provider);
  },

  /**
   * Verify payment after return from provider
   */
  async verifyPayment(reference: string, provider: 'paystack' | 'flutterwave') {
    return learnService.verifyPayment(reference, provider);
  }
};
