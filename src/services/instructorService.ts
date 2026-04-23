import { supabase } from '@/integrations/supabase/client';

export interface InstructorProfile {
  id: string;
  user_id: string;
  bio?: string;
  expertise: any; // Will be parsed from JSONB
  experience_years: number;
  education: any; // Will be parsed from JSONB
  certifications: any; // Will be parsed from JSONB
  social_links: any;
  website_url?: string;
  hourly_rate?: number;
  availability: any;
  rating: number;
  total_students: number;
  total_courses: number;
  total_revenue: number;
  is_verified: boolean;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CourseAnalytics {
  id: string;
  course_id: string;
  date: string;
  enrollments: number;
  completions: number;
  revenue: number;
  views: number;
  engagement_rate: number;
}

export interface CourseFormData {
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  price: number;
  category_id?: string;
  tags: string[];
  prerequisites: string[];
  learning_objectives: string[];
  thumbnail_file?: File;
}

export interface CourseSection {
  id?: string;
  title: string;
  description?: string;
  position: number;
  lessons: LessonFormData[];
}

export interface LessonFormData {
  id?: string;
  title: string;
  description?: string;
  content?: string;
  lesson_type: 'video' | 'text' | 'quiz' | 'assignment' | 'resource';
  duration?: number;
  position: number;
  is_free: boolean;
  media_file?: File;
}

export const instructorService = {
  // Get or create instructor profile
  async getInstructorProfile(): Promise<{ data: InstructorProfile | null; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('instructor_profiles')
      .select('*')
      .eq('user_id', user.user.id)
      .single();

    return { data, error };
  },

  // Create or update instructor profile
  async upsertInstructorProfile(profileData: Partial<InstructorProfile>): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('instructor_profiles')
      .upsert({
        user_id: user.user.id,
        ...profileData,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      })
      .select()
      .single();

    return { data, error };
  },

  // Create a new course
  async createCourse(courseData: CourseFormData): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    // Upload thumbnail if provided
    let thumbnail_url = null;
    if (courseData.thumbnail_file) {
      const { data: uploadData, error: uploadError } = await this.uploadCourseMedia(
        courseData.thumbnail_file,
        'image'
      );
      if (uploadError) {
        return { data: null, error: uploadError };
      }
      thumbnail_url = uploadData?.public_url;
    }

    const { data, error } = await supabase
      .from('courses')
      .insert({
        instructor_id: user.user.id,
        title: courseData.title,
        description: courseData.description,
        difficulty: courseData.difficulty,
        price: courseData.price,
        thumbnail_url,
        tags: courseData.tags,
        prerequisites: courseData.prerequisites,
        learning_objectives: courseData.learning_objectives,
        status: 'draft'
      })
      .select()
      .single();

    return { data, error };
  },

  // Get instructor's courses
  async getInstructorCourses(): Promise<{ data: any[] | null; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        course_sections (
          id,
          title,
          position,
          lessons (
            id,
            title,
            lesson_type,
            duration,
            position
          )
        )
      `)
      .eq('instructor_id', user.user.id)
      .order('created_at', { ascending: false });

    return { data, error };
  },

  // Update course
  async updateCourse(courseId: string, courseData: Partial<CourseFormData>): Promise<{ data: any; error: any }> {
    const { data, error } = await supabase
      .from('courses')
      .update({
        ...courseData,
        updated_at: new Date().toISOString()
      })
      .eq('id', courseId)
      .select()
      .single();

    return { data, error };
  },

  // Create course section
  async createCourseSection(courseId: string, sectionData: CourseSection): Promise<{ data: any; error: any }> {
    const { data, error } = await supabase
      .from('course_sections')
      .insert({
        course_id: courseId,
        title: sectionData.title,
        description: sectionData.description,
        position: sectionData.position
      })
      .select()
      .single();

    return { data, error };
  },

  // Create lesson
  async createLesson(sectionId: string, lessonData: LessonFormData): Promise<{ data: any; error: any }> {
    // Upload media if provided
    let media_url = null;
    if (lessonData.media_file) {
      const { data: uploadData, error: uploadError } = await this.uploadCourseMedia(
        lessonData.media_file,
        lessonData.lesson_type === 'video' ? 'video' : 'document'
      );
      if (uploadError) {
        return { data: null, error: uploadError };
      }
      media_url = uploadData?.public_url;
    }

    const { data, error } = await supabase
      .from('lessons')
      .insert({
        section_id: sectionId,
        title: lessonData.title,
        description: lessonData.description,
        content: lessonData.content,
        lesson_type: lessonData.lesson_type,
        media_url,
        duration: lessonData.duration,
        position: lessonData.position,
        is_free: lessonData.is_free
      })
      .select()
      .single();

    return { data, error };
  },

  // Upload course media
  async uploadCourseMedia(file: File, type: string): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const fileExt = file.name.split('.').pop();
    const fileName = `${user.user.id}/${Date.now()}.${fileExt}`;

    // Upload to storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('course-media')
      .upload(fileName, file);

    if (uploadError) {
      return { data: null, error: uploadError };
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from('course-media')
      .getPublicUrl(fileName);

    // Record in course_media table
    const { data: mediaData, error: mediaError } = await supabase
      .from('course_media')
      .insert({
        instructor_id: user.user.id,
        file_name: file.name,
        file_type: type,
        file_size: file.size,
        storage_path: fileName,
        public_url: urlData.publicUrl,
        processing_status: 'completed'
      })
      .select()
      .single();

    if (mediaError) {
      return { data: null, error: mediaError };
    }

    return { data: { ...mediaData, public_url: urlData.publicUrl }, error: null };
  },

  // Get course analytics
  async getCourseAnalytics(courseId?: string, dateRange?: { start: string; end: string }): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    let query = supabase
      .from('course_analytics')
      .select(`
        *,
        courses (
          id,
          title,
          instructor_id
        )
      `)
      .eq('courses.instructor_id', user.user.id);

    if (courseId) {
      query = query.eq('course_id', courseId);
    }

    if (dateRange) {
      query = query
        .gte('date', dateRange.start)
        .lte('date', dateRange.end);
    }

    const { data, error } = await query.order('date', { ascending: false });

    return { data, error };
  },

  // Get instructor earnings
  async getInstructorEarnings(dateRange?: { start: string; end: string }): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    let query = supabase
      .from('instructor_earnings')
      .select(`
        *,
        courses (
          id,
          title
        )
      `)
      .eq('instructor_id', user.user.id);

    if (dateRange) {
      query = query
        .gte('created_at', dateRange.start)
        .lte('created_at', dateRange.end);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    return { data, error };
  },

  // Get instructor dashboard stats
  async getInstructorStats(): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    try {
      // Get courses count and total revenue
      const { data: courses } = await supabase
        .from('courses')
        .select('id, total_revenue, total_sales')
        .eq('instructor_id', user.user.id);

      // Get total students (unique enrollments)
      const { data: enrollments } = await supabase
        .from('enrollments')
        .select('user_id')
        .in('course_id', courses?.map(c => c.id) || []);

      // Get recent earnings
      const { data: earnings } = await supabase
        .from('instructor_earnings')
        .select('net_earnings, created_at')
        .eq('instructor_id', user.user.id)
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      const stats = {
        totalCourses: courses?.length || 0,
        totalRevenue: courses?.reduce((sum, c) => sum + (c.total_revenue || 0), 0) || 0,
        totalSales: courses?.reduce((sum, c) => sum + (c.total_sales || 0), 0) || 0,
        totalStudents: new Set(enrollments?.map(e => e.user_id)).size || 0,
        monthlyEarnings: earnings?.reduce((sum, e) => sum + e.net_earnings, 0) || 0
      };

      return { data: stats, error: null };
    } catch (error) {
      return { data: null, error };
    }
  },

  // Publish course
  async publishCourse(courseId: string): Promise<{ data: any; error: any }> {
    const { data, error } = await supabase
      .from('courses')
      .update({
        status: 'published',
        published_at: new Date().toISOString()
      })
      .eq('id', courseId)
      .select()
      .single();

    return { data, error };
  }
};