import { supabase } from '@/integrations/supabase/client';

export interface ProgressData {
  course_id: string;
  lesson_id?: string;
  progress_percentage: number;
  time_spent: number;
  last_accessed: string;
}

export interface LearningRecommendation {
  id: string;
  user_id: string;
  course_id?: string;
  recommendation_type: string;
  recommendation_data: any;
  priority: number;
  is_active: boolean;
  created_at: string;
  expires_at?: string;
}

export const progressService = {
  // Update lesson progress
  async updateLessonProgress(
    lessonId: string,
    enrollmentId: string,
    progressData: {
      status?: 'not_started' | 'in_progress' | 'completed';
      progress_percentage?: number;
      last_position?: number;
      time_spent?: number;
      notes?: string;
    }
  ): Promise<void> {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const { error } = await supabase
        .from('lesson_progress')
        .upsert({
          user_id: user.id,
          lesson_id: lessonId,
          enrollment_id: enrollmentId,
          ...progressData,
          viewed_at: progressData.status === 'in_progress' ? new Date().toISOString() : undefined,
          completed_at: progressData.status === 'completed' ? new Date().toISOString() : undefined
        }, {
          onConflict: 'user_id,lesson_id,enrollment_id'
        });

      if (error) throw error;

      // Update overall course progress
      await this.updateCourseProgress(enrollmentId);
    } catch (error) {
      console.error('Error updating lesson progress:', error);
      throw error;
    }
  },

  // Calculate and update overall course progress
  async updateCourseProgress(enrollmentId: string): Promise<void> {
    try {
      // Get enrollment details
      const { data: enrollment, error: enrollmentError } = await supabase
        .from('enrollments')
        .select('course_id, user_id')
        .eq('id', enrollmentId)
        .single();

      if (enrollmentError) throw enrollmentError;

      // Get all lessons for the course
      const { data: lessons, error: lessonsError } = await supabase
        .from('lessons')
        .select('id')
        .in('section_id', 
          (await supabase
            .from('course_sections')
            .select('id')
            .eq('course_id', enrollment.course_id)).data?.map(s => s.id) || []
        );

      if (lessonsError) throw lessonsError;

      // Get user's progress for all lessons
      const { data: progress, error: progressError } = await supabase
        .from('lesson_progress')
        .select('status')
        .eq('user_id', enrollment.user_id)
        .eq('enrollment_id', enrollmentId);

      if (progressError) throw progressError;

      const totalLessons = lessons?.length || 0;
      const completedLessons = progress?.filter(p => p.status === 'completed').length || 0;
      const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      // Update enrollment progress
      const updateData: any = { progress_percentage: progressPercentage };
      
      if (progressPercentage === 100) {
        updateData.status = 'completed';
        updateData.completed_at = new Date().toISOString();
      } else if (progressPercentage > 0) {
        updateData.status = 'active';
      }

      const { error: updateError } = await supabase
        .from('enrollments')
        .update(updateData)
        .eq('id', enrollmentId);

      if (updateError) throw updateError;

      // Generate certificate if course is completed
      if (progressPercentage === 100) {
        await this.generateCertificate(enrollment.user_id, enrollment.course_id, enrollmentId);
      }
    } catch (error) {
      console.error('Error updating course progress:', error);
      throw error;
    }
  },

  // Get user's progress for a course
  async getCourseProgress(courseId: string, userId?: string): Promise<any> {
    try {
      const user = userId || (await supabase.auth.getUser()).data.user?.id;
      if (!user) throw new Error('User not authenticated');

      const { data: enrollment, error: enrollmentError } = await supabase
        .from('enrollments')
        .select('*, course:courses(*)')
        .eq('course_id', courseId)
        .eq('user_id', user)
        .single();

      if (enrollmentError) throw enrollmentError;

      // Get lesson progress
      const { data: lessonProgress, error: progressError } = await supabase
        .from('lesson_progress')
        .select(`
          *,
          lesson:lessons(
            id,
            title,
            lesson_type,
            duration,
            position,
            section:course_sections(id, title, position)
          )
        `)
        .eq('user_id', user)
        .eq('enrollment_id', enrollment.id)
        .order('created_at', { ascending: false });

      if (progressError) throw progressError;

      return {
        enrollment,
        lessons: lessonProgress || []
      };
    } catch (error) {
      console.error('Error fetching course progress:', error);
      return null;
    }
  },

  // Generate course completion certificate
  async generateCertificate(userId: string, courseId: string, enrollmentId: string): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .rpc('generate_course_certificate', {
          p_user_id: userId,
          p_course_id: courseId,
          p_enrollment_id: enrollmentId
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error generating certificate:', error);
      return null;
    }
  },

  // Get user's certificates
  async getUserCertificates(userId?: string): Promise<any[]> {
    try {
      const user = userId || (await supabase.auth.getUser()).data.user?.id;
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('course_certificates')
        .select(`
          *,
          course:courses(id, title, thumbnail_url),
          enrollment:enrollments(progress_percentage)
        `)
        .eq('user_id', user)
        .order('issued_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching certificates:', error);
      return [];
    }
  },

  // Get learning recommendations
  async getLearningRecommendations(userId?: string): Promise<LearningRecommendation[]> {
    try {
      const user = userId || (await supabase.auth.getUser()).data.user?.id;
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('learning_recommendations')
        .select('*')
        .eq('user_id', user)
        .eq('is_active', true)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      return [];
    }
  },

  // Create learning recommendation
  async createRecommendation(
    userId: string,
    recommendationData: {
      course_id?: string;
      recommendation_type: string;
      recommendation_data: any;
      priority?: number;
      expires_at?: string;
    }
  ): Promise<void> {
    try {
      const { error } = await supabase
        .from('learning_recommendations')
        .insert({
          user_id: userId,
          ...recommendationData
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error creating recommendation:', error);
      throw error;
    }
  },

  // Mark recommendation as used
  async markRecommendationUsed(recommendationId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('learning_recommendations')
        .update({ is_active: false })
        .eq('id', recommendationId);

      if (error) throw error;
    } catch (error) {
      console.error('Error marking recommendation as used:', error);
      throw error;
    }
  },

  // Get student progress for instructor dashboard
  async getStudentProgressForCourse(courseId: string): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          *,
          user:profiles(id, first_name, last_name, email),
          progress:lesson_progress(
            status,
            progress_percentage,
            time_spent,
            completed_at
          )
        `)
        .eq('course_id', courseId)
        .order('enrolled_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching student progress:', error);
      return [];
    }
  }
};