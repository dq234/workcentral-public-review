import { supabase } from '@/integrations/supabase/client';

export interface LearningAnalytics {
  id: string;
  user_id: string;
  course_id?: string;
  lesson_id?: string;
  session_id?: string;
  event_type: string;
  event_data: any;
  time_spent?: number;
  created_at: string;
}

export interface EngagementMetrics {
  id: string;
  user_id: string;
  course_id?: string;
  metric_date: string;
  total_time_spent: number;
  lessons_completed: number;
  quizzes_taken: number;
  videos_watched: number;
  login_count: number;
  streak_days: number;
  engagement_score: number;
}

export interface CourseAnalytics {
  total_enrollments: number;
  completion_rate: number;
  average_progress: number;
  total_time_spent: number;
  quiz_performance: {
    average_score: number;
    total_attempts: number;
    pass_rate: number;
  };
  engagement_trends: {
    date: string;
    active_students: number;
    completion_count: number;
  }[];
}

export const analyticsService = {
  // Track learning events
  async trackEvent(eventData: {
    course_id?: string;
    lesson_id?: string;
    session_id?: string;
    event_type: string;
    event_data?: any;
    time_spent?: number;
  }): Promise<void> {
    try {
      const { error } = await supabase
        .from('learning_analytics')
        .insert({
          user_id: (await supabase.auth.getUser()).data.user?.id,
          ...eventData
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error tracking analytics event:', error);
    }
  },

  // Update engagement metrics
  async updateEngagementMetrics(
    courseId: string,
    updates: {
      time_spent?: number;
      lessons_completed?: number;
      quizzes_taken?: number;
      videos_watched?: number;
    }
  ): Promise<void> {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) return;

      const today = new Date().toISOString().split('T')[0];

      const { error } = await supabase
        .from('engagement_metrics')
        .upsert({
          user_id: user.id,
          course_id: courseId,
          metric_date: today,
          total_time_spent: updates.time_spent || 0,
          lessons_completed: updates.lessons_completed || 0,
          quizzes_taken: updates.quizzes_taken || 0,
          videos_watched: updates.videos_watched || 0,
          login_count: 1
        }, {
          onConflict: 'user_id,course_id,metric_date',
          ignoreDuplicates: false
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error updating engagement metrics:', error);
    }
  },

  // Get user's learning analytics
  async getUserAnalytics(
    userId?: string,
    courseId?: string,
    startDate?: string,
    endDate?: string
  ): Promise<LearningAnalytics[]> {
    try {
      let query = supabase
        .from('learning_analytics')
        .select('*')
        .order('created_at', { ascending: false });

      if (userId) {
        query = query.eq('user_id', userId);
      }

      if (courseId) {
        query = query.eq('course_id', courseId);
      }

      if (startDate) {
        query = query.gte('created_at', startDate);
      }

      if (endDate) {
        query = query.lte('created_at', endDate);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching user analytics:', error);
      return [];
    }
  },

  // Get engagement metrics
  async getEngagementMetrics(
    userId?: string,
    courseId?: string,
    days: number = 30
  ): Promise<EngagementMetrics[]> {
    try {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      let query = supabase
        .from('engagement_metrics')
        .select('*')
        .gte('metric_date', startDate.toISOString().split('T')[0])
        .order('metric_date', { ascending: false });

      if (userId) {
        query = query.eq('user_id', userId);
      }

      if (courseId) {
        query = query.eq('course_id', courseId);
      }

      const { data, error } = await query;

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching engagement metrics:', error);
      return [];
    }
  },

  // Get course analytics for instructors
  async getCourseAnalytics(courseId: string): Promise<CourseAnalytics> {
    try {
      // Get basic course stats
      const { data: enrollments, error: enrollmentsError } = await supabase
        .from('enrollments')
        .select('status, progress_percentage')
        .eq('course_id', courseId);

      if (enrollmentsError) throw enrollmentsError;

      const totalEnrollments = enrollments?.length || 0;
      const completedEnrollments = enrollments?.filter(e => e.status === 'completed').length || 0;
      const averageProgress = enrollments?.reduce((sum, e) => sum + e.progress_percentage, 0) / totalEnrollments || 0;

      // Get assessment analytics
      const { data: assessmentData, error: assessmentError } = await supabase
        .from('assessment_analytics')
        .select('is_correct, attempt_id')
        .eq('assessment_id', courseId); // This would need proper join

      if (assessmentError) console.error('Assessment error:', assessmentError);

      const totalAttempts = assessmentData?.length || 0;
      const correctAnswers = assessmentData?.filter(a => a.is_correct).length || 0;
      const averageScore = totalAttempts > 0 ? (correctAnswers / totalAttempts) * 100 : 0;

      // Get engagement trends
      const { data: engagementData, error: engagementError } = await supabase
        .from('engagement_metrics')
        .select('metric_date, user_id')
        .eq('course_id', courseId)
        .gte('metric_date', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
        .order('metric_date', { ascending: true });

      if (engagementError) console.error('Engagement error:', engagementError);

      // Group by date
      const trendsMap = new Map();
      engagementData?.forEach(item => {
        const date = item.metric_date;
        if (!trendsMap.has(date)) {
          trendsMap.set(date, { date, active_students: 0, completion_count: 0 });
        }
        trendsMap.get(date).active_students++;
      });

      const engagement_trends = Array.from(trendsMap.values());

      return {
        total_enrollments: totalEnrollments,
        completion_rate: totalEnrollments > 0 ? (completedEnrollments / totalEnrollments) * 100 : 0,
        average_progress: averageProgress,
        total_time_spent: 0, // Would need to calculate from analytics
        quiz_performance: {
          average_score: averageScore,
          total_attempts: totalAttempts,
          pass_rate: totalAttempts > 0 ? (correctAnswers / totalAttempts) * 100 : 0
        },
        engagement_trends
      };
    } catch (error) {
      console.error('Error fetching course analytics:', error);
      return {
        total_enrollments: 0,
        completion_rate: 0,
        average_progress: 0,
        total_time_spent: 0,
        quiz_performance: {
          average_score: 0,
          total_attempts: 0,
          pass_rate: 0
        },
        engagement_trends: []
      };
    }
  },

  // Calculate engagement score
  async calculateEngagementScore(userId: string, courseId: string): Promise<number> {
    try {
      const { data, error } = await supabase
        .rpc('calculate_engagement_score', {
          p_user_id: userId,
          p_course_id: courseId
        });

      if (error) throw error;
      return data || 0;
    } catch (error) {
      console.error('Error calculating engagement score:', error);
      return 0;
    }
  },

  // Generate performance report
  async generatePerformanceReport(
    courseId: string,
    reportType: 'course_analytics' | 'student_performance' | 'engagement',
    periodStart?: string,
    periodEnd?: string
  ): Promise<string> {
    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('User not authenticated');

      const reportData = await this.getCourseAnalytics(courseId);

      const { data, error } = await supabase
        .from('performance_reports')
        .insert({
          instructor_id: user.id,
          course_id: courseId,
          report_type: reportType,
          report_data: reportData,
          period_start: periodStart,
          period_end: periodEnd
        })
        .select()
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error generating performance report:', error);
      throw error;
    }
  }
};