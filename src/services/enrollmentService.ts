import { supabase } from '@/integrations/supabase/client';
import { Enrollment, LessonProgress } from '@/types/lms';

export const enrollmentService = {
  // Enroll user in a course
  async enrollInCourse(courseId: string): Promise<{ data: Enrollment | null; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id: user.user.id,
        course_id: courseId,
        status: 'active',
        progress_percentage: 0
      })
      .select()
      .single();

    return { data, error };
  },

  // Get user's enrollments
  async getUserEnrollments(): Promise<{ data: any[] | null; error: any }> {
    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        courses (
          id,
          title,
          description,
          thumbnail_url,
          difficulty,
          duration,
          instructor_id,
          status
        )
      `)
      .order('enrolled_at', { ascending: false });

    return { data, error };
  },

  // Check if user is enrolled in a course
  async checkEnrollment(courseId: string): Promise<{ isEnrolled: boolean; enrollment: Enrollment | null }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { isEnrolled: false, enrollment: null };
    }

    const { data, error } = await supabase
      .from('enrollments')
      .select('*')
      .eq('user_id', user.user.id)
      .eq('course_id', courseId)
      .single();

    if (error || !data) {
      return { isEnrolled: false, enrollment: null };
    }

    return { isEnrolled: true, enrollment: data };
  },

  // Update enrollment progress
  async updateProgress(enrollmentId: string, progressPercentage: number): Promise<{ data: any; error: any }> {
    const updateData: any = {
      progress_percentage: progressPercentage,
      updated_at: new Date().toISOString()
    };

    // Mark as completed if 100%
    if (progressPercentage >= 100) {
      updateData.status = 'completed';
      updateData.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from('enrollments')
      .update(updateData)
      .eq('id', enrollmentId)
      .select()
      .single();

    return { data, error };
  },

  // Get course content with sections and lessons
  async getCourseContent(courseId: string): Promise<{ data: any; error: any }> {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        course_sections (
          *,
          lessons (
            *
          )
        )
      `)
      .eq('id', courseId)
      .single();

    if (data && data.course_sections) {
      // Sort sections and lessons by position
      data.course_sections.sort((a: any, b: any) => a.position - b.position);
      data.course_sections.forEach((section: any) => {
        if (section.lessons) {
          section.lessons.sort((a: any, b: any) => a.position - b.position);
        }
      });
    }

    return { data, error };
  },

  // Get lesson progress for user
  async getLessonProgress(enrollmentId: string): Promise<{ data: any[] | null; error: any }> {
    const { data, error } = await supabase
      .from('lesson_progress')
      .select('*')
      .eq('enrollment_id', enrollmentId);

    return { data, error };
  },

  // Update lesson progress
  async updateLessonProgress(
    lessonId: string,
    enrollmentId: string,
    progressData: Partial<LessonProgress>
  ): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: user.user.id,
        lesson_id: lessonId,
        enrollment_id: enrollmentId,
        ...progressData,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id,lesson_id,enrollment_id'
      })
      .select()
      .single();

    // Calculate overall course progress
    if (!error) {
      await this.calculateCourseProgress(enrollmentId);
    }

    return { data, error };
  },

  // Calculate overall course progress based on lesson progress
  async calculateCourseProgress(enrollmentId: string): Promise<void> {
    // Get all lessons for this course
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select(`
        *,
        courses (
          course_sections (
            lessons (id)
          )
        )
      `)
      .eq('id', enrollmentId)
      .single();

    if (!enrollment || !enrollment.courses) return;

    // Get all lesson IDs for this course
    const allLessonIds: string[] = [];
    enrollment.courses.course_sections?.forEach((section: any) => {
      section.lessons?.forEach((lesson: any) => {
        allLessonIds.push(lesson.id);
      });
    });

    if (allLessonIds.length === 0) return;

    // Get completed lessons count
    const { data: completedLessons } = await supabase
      .from('lesson_progress')
      .select('id')
      .eq('enrollment_id', enrollmentId)
      .eq('status', 'completed');

    const completedCount = completedLessons?.length || 0;
    const progressPercentage = Math.round((completedCount / allLessonIds.length) * 100);

    // Update enrollment progress
    await this.updateProgress(enrollmentId, progressPercentage);
  },

  // Submit course review
  async submitReview(courseId: string, rating: number, reviewText?: string): Promise<{ data: any; error: any }> {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { data: null, error: { message: 'User not authenticated' } };
    }

    const { data, error } = await supabase
      .from('course_reviews')
      .upsert({
        user_id: user.user.id,
        course_id: courseId,
        rating,
        review_text: reviewText,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id,course_id'
      })
      .select()
      .single();

    return { data, error };
  },

  // Get course reviews
  async getCourseReviews(courseId: string): Promise<{ data: any[] | null; error: any }> {
    const { data, error } = await supabase
      .from('course_reviews')
      .select(`
        *,
        profiles (
          first_name,
          last_name
        )
      `)
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    return { data, error };
  }
};