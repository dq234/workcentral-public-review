import { supabase } from '@/integrations/supabase/client';

export interface LearnCourse {
  id: string;
  slug: string;
  title: string;
  description?: string;
  short_description?: string;
  category?: string;
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  is_published: boolean;
  cover_image_url?: string;
  preview_video_url?: string;
  price: number;
  currency: string;
  duration_hours?: number;
  learning_outcomes?: string[];
  requirements?: string[];
  instructor_id?: string;
  instructor_name?: string;
  instructor_bio?: string;
  instructor_avatar_url?: string;
  rating: number;
  total_reviews: number;
  total_enrollments: number;
  featured: boolean;
  tags?: string[];
  created_at: string;
  updated_at: string;
  modules?: LearnModule[];
}

export interface LearnModule {
  id: string;
  course_id?: string;
  title: string;
  description?: string;
  position: number;
  lessons?: LearnLesson[];
}

export interface LearnLesson {
  id: string;
  module_id: string;
  title: string;
  description?: string;
  content_type: 'video' | 'article' | 'quiz' | 'assignment' | 'download';
  content_url?: string;
  content_html?: string;
  duration_minutes: number;
  position: number;
  is_preview: boolean;
  resources?: any[];
}

export interface LearnEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'active' | 'completed' | 'cancelled' | 'expired';
  progress_percentage: number;
  started_at: string;
  completed_at?: string;
  expires_at?: string;
  course?: LearnCourse;
}

export interface LearnProgress {
  id: string;
  enrollment_id: string;
  lesson_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  progress_pct: number;
  time_spent_seconds: number;
  last_seen_at: string;
  completed_at?: string;
}

export interface LearnCertificate {
  id: string;
  user_id: string;
  course_id: string;
  enrollment_id?: string;
  certificate_number: string;
  recipient_name: string;
  course_title: string;
  issued_at: string;
  expires_at?: string;
  pdf_url?: string;
  verification_url?: string;
}

class LearnService {
  // Courses
  async getCourses(params?: {
    category?: string;
    level?: string;
    search?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<LearnCourse[]> {
    let query = supabase
      .from('learn_courses')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false });

    if (params?.category) {
      query = query.eq('category', params.category);
    }
    if (params?.level) {
      query = query.eq('level', params.level);
    }
    if (params?.featured) {
      query = query.eq('featured', true);
    }
    if (params?.search) {
      query = query.or(`title.ilike.%${params.search}%,description.ilike.%${params.search}%`);
    }
    if (params?.limit) {
      query = query.limit(params.limit);
    }
    if (params?.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 10) - 1);
    }

    const { data, error } = await query;
    if (error) throw error;
    return (data || []) as LearnCourse[];
  }

  async getCourseBySlug(slug: string): Promise<LearnCourse | null> {
    const { data, error } = await supabase
      .from('learn_courses')
      .select(`
        *,
        modules:learn_course_modules (
          id,
          title,
          description,
          position,
          lessons:learn_lessons (
            id,
            title,
            description,
            content_type,
            duration_minutes,
            position,
            is_preview
          )
        )
      `)
      .eq('slug', slug)
      .eq('is_published', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    // Sort modules and lessons by position
    if (data?.modules) {
      data.modules.sort((a: any, b: any) => a.position - b.position);
      data.modules.forEach((module: any) => {
        if (module.lessons) {
          module.lessons.sort((a: any, b: any) => a.position - b.position);
        }
      });
    }

    return data as LearnCourse;
  }

  async getCourseById(id: string): Promise<LearnCourse | null> {
    const { data, error } = await supabase
      .from('learn_courses')
      .select(`
        *,
        modules:learn_course_modules (
          id,
          title,
          description,
          position,
          lessons:learn_lessons (*)
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as LearnCourse;
  }

  // Enrollments
  async getMyEnrollments(): Promise<LearnEnrollment[]> {
    const { data, error } = await supabase
      .from('learn_enrollments')
      .select(`
        *,
        course:learn_courses (*)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []) as LearnEnrollment[];
  }

  async getEnrollment(courseId: string): Promise<LearnEnrollment | null> {
    const { data, error } = await supabase
      .from('learn_enrollments')
      .select('*')
      .eq('course_id', courseId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as LearnEnrollment;
  }

  async enrollFreeCourse(courseId: string): Promise<LearnEnrollment> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Must be logged in to enroll');

    const { data, error } = await supabase
      .from('learn_enrollments')
      .insert({
        user_id: user.id,
        course_id: courseId,
        status: 'active',
        started_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;
    return data as LearnEnrollment;
  }

  // Progress
  async getLessonProgress(enrollmentId: string, lessonId: string): Promise<LearnProgress | null> {
    const { data, error } = await supabase
      .from('learn_progress')
      .select('*')
      .eq('enrollment_id', enrollmentId)
      .eq('lesson_id', lessonId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as LearnProgress;
  }

  async updateLessonProgress(
    enrollmentId: string,
    lessonId: string,
    status: 'in_progress' | 'completed',
    progressPct?: number
  ): Promise<LearnProgress> {
    const updateData: any = {
      status,
      last_seen_at: new Date().toISOString()
    };

    if (progressPct !== undefined) {
      updateData.progress_pct = progressPct;
    }

    if (status === 'completed') {
      updateData.progress_pct = 100;
      updateData.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('learn_progress')
      .upsert({
        enrollment_id: enrollmentId,
        lesson_id: lessonId,
        ...updateData
      }, {
        onConflict: 'enrollment_id,lesson_id'
      })
      .select()
      .single();

    if (error) throw error;

    // Update overall enrollment progress
    await this.recalculateEnrollmentProgress(enrollmentId);

    return data as LearnProgress;
  }

  async recalculateEnrollmentProgress(enrollmentId: string): Promise<void> {
    // Get enrollment with course
    const { data: enrollment } = await supabase
      .from('learn_enrollments')
      .select('course_id')
      .eq('id', enrollmentId)
      .single();

    if (!enrollment) return;

    // Get total lessons in course
    const { count: totalLessons } = await supabase
      .from('learn_lessons')
      .select('id', { count: 'exact', head: true })
      .in('module_id', 
        supabase
          .from('learn_course_modules')
          .select('id')
          .eq('course_id', enrollment.course_id) as any
      );

    // Get completed lessons
    const { count: completedLessons } = await supabase
      .from('learn_progress')
      .select('id', { count: 'exact', head: true })
      .eq('enrollment_id', enrollmentId)
      .eq('status', 'completed');

    const progressPercentage = totalLessons ? Math.round((completedLessons || 0) / totalLessons * 100) : 0;

    const updateData: any = {
      progress_percentage: progressPercentage
    };

    if (progressPercentage === 100) {
      updateData.status = 'completed';
      updateData.completed_at = new Date().toISOString();
    }

    await supabase
      .from('learn_enrollments')
      .update(updateData)
      .eq('id', enrollmentId);
  }

  // Certificates
  async getMyCertificates(): Promise<LearnCertificate[]> {
    const { data, error } = await supabase
      .from('learn_certificates')
      .select('*')
      .order('issued_at', { ascending: false });

    if (error) throw error;
    return (data || []) as LearnCertificate[];
  }

  async getCertificateByNumber(certificateNumber: string): Promise<LearnCertificate | null> {
    const { data, error } = await supabase
      .from('learn_certificates')
      .select('*')
      .eq('certificate_number', certificateNumber)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw error;
    }

    return data as LearnCertificate;
  }

  // Payment
  async initializePayment(courseId: string, provider: 'paystack' | 'flutterwave') {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Must be logged in to purchase');

    const response = await supabase.functions.invoke('learn-init-payment', {
      body: { courseId, provider }
    });

    if (response.error) throw new Error(response.error.message);
    return response.data;
  }

  async verifyPayment(reference: string, provider: 'paystack' | 'flutterwave') {
    const response = await supabase.functions.invoke('learn-verify-payment', {
      body: { reference, provider }
    });

    if (response.error) throw new Error(response.error.message);
    return response.data;
  }

  // Assessments
  async getAssessment(assessmentId: string) {
    const { data, error } = await supabase
      .from('learn_assessments')
      .select('*')
      .eq('id', assessmentId)
      .single();

    if (error) throw error;
    return data;
  }

  async getAssessmentQuestions(assessmentId: string) {
    // Note: This only returns questions without correct answers for client display
    const { data, error } = await supabase
      .from('learn_assessment_questions')
      .select('id, question, options, question_type, points, position')
      .eq('assessment_id', assessmentId)
      .order('position', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async getCourseAssessments(courseId: string) {
    const { data, error } = await supabase
      .from('learn_assessments')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  async getMyAssessmentAttempts(assessmentId: string) {
    const { data, error } = await supabase
      .from('learn_assessment_attempts')
      .select('*')
      .eq('assessment_id', assessmentId)
      .order('submitted_at', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  async submitAssessment(assessmentId: string, enrollmentId: string | null, answers: Record<string, string | string[]>, startedAt: string) {
    const response = await supabase.functions.invoke('learn-grade-assessment', {
      body: { assessmentId, enrollmentId, answers, startedAt }
    });

    if (response.error) throw new Error(response.error.message);
    return response.data;
  }

  async generateCertificate(enrollmentId: string) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Must be logged in');

    const response = await supabase.functions.invoke('learn-generate-certificate', {
      body: { enrollmentId }
    });

    if (response.error) throw new Error(response.error.message);
    return response.data;
  }

  async downloadCertificate(certificateId: string): Promise<{ downloadUrl: string; filename: string }> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Must be logged in');

    const response = await supabase.functions.invoke('learn-download-certificate', {
      body: { certificateId }
    });

    if (response.error) throw new Error(response.error.message);
    if (!response.data?.success) throw new Error(response.data?.error || 'Failed to get download URL');
    
    return {
      downloadUrl: response.data.downloadUrl,
      filename: response.data.filename
    };
  }

  // Categories
  async getCategories(): Promise<string[]> {
    const { data, error } = await supabase
      .from('learn_courses')
      .select('category')
      .eq('is_published', true)
      .not('category', 'is', null);

    if (error) throw error;

    const categories = [...new Set(data?.map(c => c.category).filter(Boolean))] as string[];
    return categories.sort();
  }
}

export const learnService = new LearnService();
