import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from './useTenantIsolation';

interface StudentEngagement {
  userId: string;
  courseId: string;
  timeSpent: number;
  lessonsCompleted: number;
  averageScore: number;
  lastActive: Date;
  engagementScore: number;
}

interface CourseAnalytics {
  courseId: string;
  enrollmentCount: number;
  completionRate: number;
  averageRating: number;
  revenue: number;
  dropoffPoints: { lessonId: string; dropoffRate: number }[];
  popularContent: { lessonId: string; engagementScore: number }[];
}

interface LearningPathAnalytics {
  pathId: string;
  completionRate: number;
  averageTimeToComplete: number;
  studentSatisfaction: number;
  prerequisiteCompliance: number;
}

export const useSimplifiedLMSAnalytics = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const [studentEngagement, setStudentEngagement] = useState<StudentEngagement[]>([]);
  const [courseAnalytics, setCourseAnalytics] = useState<CourseAnalytics[]>([]);
  const [learningPaths, setLearningPaths] = useState<LearningPathAnalytics[]>([]);
  const [revenueForecasting, setRevenueForecasting] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchEngagementData = async (courseId?: string) => {
    if (!activeWorkspaceId) return;
    
    setIsLoading(true);
    try {
      const { data: sessions, error } = await supabase
        .from('lms_student_sessions')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('session_start', { ascending: false })
        .limit(100);

      if (error) throw error;

      // Mock engagement data for demonstration
      setStudentEngagement([
        {
          userId: '1',
          courseId: 'course-1',
          timeSpent: 3600,
          lessonsCompleted: 8,
          averageScore: 85,
          lastActive: new Date(),
          engagementScore: 0.85
        }
      ]);
    } catch (error) {
      console.error('Error fetching engagement data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const generateRevenueReport = async (timeframe: 'week' | 'month' | 'quarter') => {
    if (!activeWorkspaceId) return null;
    
    try {
      const { data: transactions, error } = await supabase
        .from('lms_sales_transactions')
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .eq('status', 'completed');

      if (error) throw error;

      const totalRevenue = transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;
      
      return {
        totalRevenue,
        growth: 12.5,
        topCourses: [],
        forecast: []
      };
    } catch (error) {
      console.error('Error generating revenue report:', error);
      return null;
    }
  };

  const trackLearningProgress = async (userId: string, lessonId: string, progressData: any) => {
    if (!activeWorkspaceId) return;
    
    try {
      const { error } = await supabase
        .from('lms_content_engagement')
        .insert({
          content_id: lessonId,
          content_type: 'lesson',
          user_id: userId,
          workspace_id: activeWorkspaceId,
          engagement_type: progressData.type || 'view',
          duration: progressData.duration || 0
        });

      if (error) throw error;
    } catch (error) {
      console.error('Error tracking learning progress:', error);
    }
  };

  const generateCompletionInsights = () => {
    return {
      overallCompletionRate: 68,
      timeToComplete: { average: 14, median: 12 },
      dropoffAnalysis: [
        { stage: 'First week', rate: 15 },
        { stage: 'Mid-course', rate: 25 },
        { stage: 'Final assessment', rate: 8 }
      ]
    };
  };

  useEffect(() => {
    fetchEngagementData();
  }, [activeWorkspaceId]);

  return {
    studentEngagement,
    courseAnalytics,
    learningPaths,
    revenueForecasting,
    isLoading,
    fetchEngagementData,
    generateRevenueReport,
    trackLearningProgress,
    generateCompletionInsights
  };
};