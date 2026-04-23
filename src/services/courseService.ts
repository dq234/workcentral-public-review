import { supabase } from '@/integrations/supabase/client';
import { Course, CourseCategory, CourseDifficulty } from '@/types/lms';

export interface CourseWithStats {
  id: string;
  title: string;
  description?: string;
  instructor_id?: string;
  thumbnail_url?: string;
  difficulty: CourseDifficulty;
  duration?: number;
  price: number;
  is_featured: boolean;
  status: string;
  tags?: string[];
  prerequisites?: string[];
  learning_objectives?: any;
  created_at: string;
  updated_at: string;
  published_at?: string;
  enrollment_count?: number;
  average_rating?: number;
  instructor_name?: string;
  category_name?: string;
}

export interface CoursesFilters {
  category?: string;
  difficulty?: CourseDifficulty;
  price_range?: 'free' | 'paid' | 'premium';
  search?: string;
  sort_by?: 'newest' | 'popular' | 'price_low' | 'price_high' | 'rating';
}

export const courseService = {
  async getCourses(filters: CoursesFilters = {}) {
    let query = supabase
      .from('courses')
      .select('*')
      .eq('status', 'published');

    // Apply filters
    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%, description.ilike.%${filters.search}%`);
    }

    if (filters.difficulty) {
      query = query.eq('difficulty', filters.difficulty);
    }

    if (filters.price_range === 'free') {
      query = query.eq('price', 0);
    } else if (filters.price_range === 'paid') {
      query = query.gt('price', 0).lt('price', 300);
    } else if (filters.price_range === 'premium') {
      query = query.gte('price', 300);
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
      default:
        query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }

    // Transform data to include computed fields
    const coursesWithStats: CourseWithStats[] = data?.map(course => ({
      ...course,
      instructor_name: 'Expert Instructor',
      enrollment_count: Math.floor(Math.random() * 500) + 50, // Mock data
      average_rating: 4 + Math.random() // Mock rating between 4-5
    })) || [];

    return coursesWithStats;
  },

  async getCoursesByCategory(categorySlug: string) {
    // For now, return all courses since we don't have proper category relationships
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('status', 'published');

    if (error) {
      console.error('Error fetching courses by category:', error);
      throw error;
    }

    return data || [];
  },

  async getFeaturedCourses() {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('is_featured', true)
      .eq('status', 'published')
      .limit(6);

    if (error) {
      console.error('Error fetching featured courses:', error);
      throw error;
    }

    return data || [];
  },

  async getCategories() {
    const { data, error } = await supabase
      .from('course_categories')
      .select('*')
      .order('name');

    if (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }

    return data || [];
  },

  async getCategoriesWithCounts() {
    const { data, error } = await supabase
      .from('course_categories')
      .select(`
        *,
        courses(count)
      `);

    if (error) {
      console.error('Error fetching categories with counts:', error);
      throw error;
    }

    return data?.map(category => ({
      ...category,
      course_count: category.courses?.length || 0
    })) || [];
  },

  async getCourseStats() {
    const { data: courses, error: coursesError } = await supabase
      .from('courses')
      .select('id, price')
      .eq('status', 'published');

    const { data: enrollments, error: enrollmentsError } = await supabase
      .from('enrollments')
      .select('id');

    if (coursesError || enrollmentsError) {
      console.error('Error fetching course stats');
      return {
        total_courses: 0,
        total_students: 0,
        total_categories: 0
      };
    }

    const { data: categories } = await supabase
      .from('course_categories')
      .select('id');

    return {
      total_courses: courses?.length || 0,
      total_students: enrollments?.length || 0,
      total_categories: categories?.length || 0
    };
  }
};