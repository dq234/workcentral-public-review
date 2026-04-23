
import { supabase } from "@/integrations/supabase/client";
import type { Course, CourseCategory, CourseSection, Lesson, Enrollment, LessonType } from "@/types/lms";

export const lmsService = {
  // Courses
  async getCourses({ featured = false, limit = 10, categoryId = null }: { featured?: boolean, limit?: number, categoryId?: string | null } = {}) {
    let query = supabase
      .from('courses')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (featured) {
      query = query.eq('is_featured', true);
    }
    
    if (categoryId) {
      // Join with course_categories_mapping to filter by category
      query = supabase
        .from('courses')
        .select('*, course_categories_mapping!inner(*)')
        .eq('course_categories_mapping.category_id', categoryId)
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(limit);
    }
    
    const { data, error } = await query;
    
    if (error) {
      console.error('Error fetching courses:', error);
      throw error;
    }
    
    return data as Course[];
  },
  
  async getCourseById(courseId: string) {
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single();
    
    if (error) {
      console.error('Error fetching course:', error);
      throw error;
    }
    
    return data as Course;
  },
  
  async getCourseSections(courseId: string) {
    const { data, error } = await supabase
      .from('course_sections')
      .select('*')
      .eq('course_id', courseId)
      .order('position', { ascending: true });
    
    if (error) {
      console.error('Error fetching course sections:', error);
      throw error;
    }
    
    return data as CourseSection[];
  },
  
  async getLessons(sectionId: string) {
    const { data, error } = await supabase
      .from('lessons')
      .select('*')
      .eq('section_id', sectionId)
      .order('position', { ascending: true });
    
    if (error) {
      console.error('Error fetching lessons:', error);
      throw error;
    }
    
    return data as Lesson[];
  },
  
  async getAllLessons(limit = 100) {
    const { data, error } = await supabase
      .from('lessons')
      .select(`
        *,
        course_sections(
          id,
          title,
          course_id,
          courses(
            id,
            title
          )
        )
      `)
      .order('created_at', { ascending: false })
      .limit(limit);
    
    if (error) {
      console.error('Error fetching all lessons:', error);
      throw error;
    }
    
    return data;
  },
  
  async getLessonById(lessonId: string) {
    const { data, error } = await supabase
      .from('lessons')
      .select(`
        *,
        course_sections(
          id,
          title,
          course_id,
          courses(
            id,
            title
          )
        )
      `)
      .eq('id', lessonId)
      .single();
    
    if (error) {
      console.error('Error fetching lesson:', error);
      throw error;
    }
    
    return data;
  },
  
  async createLesson(lesson: Omit<Lesson, 'id' | 'created_at' | 'updated_at'>) {
    // Fix TypeScript issue by using type assertion
    const { data, error } = await supabase
      .from('lessons')
      .insert({
        ...lesson,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      } as any) // Use type assertion to bypass the TypeScript error
      .select()
      .single();
    
    if (error) {
      console.error('Error creating lesson:', error);
      throw error;
    }
    
    return data as Lesson;
  },
  
  async updateLesson(lessonId: string, updates: Partial<Omit<Lesson, 'id' | 'created_at' | 'updated_at'>>) {
    // Fix TypeScript issue by using type assertion
    const { data, error } = await supabase
      .from('lessons')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      } as any) // Use type assertion to bypass the TypeScript error
      .eq('id', lessonId)
      .select()
      .single();
    
    if (error) {
      console.error('Error updating lesson:', error);
      throw error;
    }
    
    return data as Lesson;
  },
  
  async deleteLesson(lessonId: string) {
    const { error } = await supabase
      .from('lessons')
      .delete()
      .eq('id', lessonId);
    
    if (error) {
      console.error('Error deleting lesson:', error);
      throw error;
    }
    
    return true;
  },
  
  // Categories
  async getCategories() {
    const { data, error } = await supabase
      .from('course_categories')
      .select('*')
      .order('name', { ascending: true });
    
    if (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
    
    return data as CourseCategory[];
  },
  
  // Enrollments
  async getUserEnrollments(userId: string) {
    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        courses(*)
      `)
      .eq('user_id', userId);
    
    if (error) {
      console.error('Error fetching user enrollments:', error);
      throw error;
    }
    
    return data as (Enrollment & { courses: Course })[];
  },
  
  async enrollInCourse(userId: string, courseId: string) {
    const { data, error } = await supabase
      .from('enrollments')
      .insert([
        {
          user_id: userId,
          course_id: courseId,
          status: 'active',
          progress_percentage: 0
        }
      ])
      .select()
      .single();
    
    if (error) {
      console.error('Error enrolling in course:', error);
      throw error;
    }
    
    return data as Enrollment;
  }
};
