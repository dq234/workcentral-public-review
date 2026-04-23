import { supabase } from '@/integrations/supabase/client';

export interface LearningAnalytics {
  courseCompletionRate: number;
  averageTimeToComplete: number;
  studentEngagement: number;
  topPerformingCourses: Array<{
    courseId: string;
    courseName: string;
    completionRate: number;
    enrollments: number;
  }>;
}

export interface StudentProgressAnalytics {
  studentsActive: number;
  totalEnrollments: number;
  averageProgress: number;
  strugglingStudents: number;
}

export class LMSAnalyticsService {
  async getLearningAnalytics(workspaceId: string): Promise<LearningAnalytics> {
    // This would be replaced with actual database queries
    // For now, returning mock data with proper structure
    return {
      courseCompletionRate: 78,
      averageTimeToComplete: 14, // days
      studentEngagement: 82,
      topPerformingCourses: [
        {
          courseId: '1',
          courseName: 'React Fundamentals',
          completionRate: 89,
          enrollments: 156
        },
        {
          courseId: '2', 
          courseName: 'JavaScript Advanced',
          completionRate: 76,
          enrollments: 124
        }
      ]
    };
  }

  async getStudentProgressAnalytics(workspaceId: string): Promise<StudentProgressAnalytics> {
    // Mock data - would be replaced with real queries
    return {
      studentsActive: 234,
      totalEnrollments: 456,
      averageProgress: 67,
      strugglingStudents: 23
    };
  }

  async getCourseAnalytics(courseId: string) {
    const { data: enrollments, error } = await supabase
      .from('lms_enrollments')
      .select('*')
      .eq('course_id', courseId);

    if (error) throw error;

    const totalEnrollments = enrollments?.length || 0;
    const completedEnrollments = enrollments?.filter(e => e.status === 'completed').length || 0;
    const completionRate = totalEnrollments > 0 ? (completedEnrollments / totalEnrollments) * 100 : 0;

    return {
      totalEnrollments,
      completedEnrollments,
      completionRate,
      averageProgress: enrollments?.reduce((acc, e) => acc + (e.progress_percentage || 0), 0) / totalEnrollments || 0
    };
  }

  async getInstructorAnalytics(instructorId: string) {
    const { data: courses, error } = await supabase
      .from('lms_courses')
      .select(`
        *,
        lms_enrollments(*)
      `)
      .eq('instructor_id', instructorId);

    if (error) throw error;

    const totalCourses = courses?.length || 0;
    const totalStudents = courses?.reduce((acc, course) => {
      return acc + (course.lms_enrollments?.length || 0);
    }, 0) || 0;

    return {
      totalCourses,
      totalStudents,
      averageRating: 4.2, // Mock data
      totalRevenue: 12450 // Mock data
    };
  }

  async generateLearningReport(workspaceId: string, timeframe: 'week' | 'month' | 'quarter') {
    // Generate comprehensive learning analytics report
    const analytics = await this.getLearningAnalytics(workspaceId);
    const progressAnalytics = await this.getStudentProgressAnalytics(workspaceId);

    return {
      timeframe,
      generatedAt: new Date().toISOString(),
      analytics,
      progressAnalytics,
      insights: [
        'Course completion rates are above industry average',
        'Student engagement has increased by 15% this month',
        'Consider adding more interactive content to boost engagement'
      ]
    };
  }
}

export const lmsAnalyticsService = new LMSAnalyticsService();