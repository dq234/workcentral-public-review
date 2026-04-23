import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useQuery, useQueryClient } from '@tanstack/react-query';

export interface LMSAnalytics {
  overview: {
    totalStudents: number;
    totalCourses: number;
    totalRevenue: number;
    averageCompletionRate: number;
    totalEnrollments: number;
    activeLearners: number;
    certificatesIssued: number;
    averageRating: number;
  };
  revenue: {
    monthlyRevenue: number;
    revenueGrowth: number;
    topSellingCourses: Array<{
      courseId: string;
      title: string;
      revenue: number;
      enrollments: number;
    }>;
    revenueByMonth: Array<{
      month: string;
      revenue: number;
      enrollments: number;
    }>;
  };
  engagement: {
    averageTimeSpent: number;
    completionRates: Array<{
      courseId: string;
      title: string;
      completionRate: number;
      enrollments: number;
    }>;
    learnerProgress: Array<{
      period: string;
      completed: number;
      inProgress: number;
      notStarted: number;
    }>;
    topPerformingContent: Array<{
      contentId: string;
      title: string;
      engagementScore: number;
      completionRate: number;
    }>;
  };
  students: {
    newSignups: number;
    signupGrowth: number;
    activeStudents: number;
    studentRetention: number;
    geographicDistribution: Array<{
      country: string;
      students: number;
    }>;
  };
}

export const useLMSAnalytics = (timeRange: 'week' | 'month' | 'quarter' | 'year' = 'month') => {
  const queryClient = useQueryClient();
  
  const { data: analytics, isLoading, error, refetch } = useQuery({
    queryKey: ['lms-analytics', timeRange],
    queryFn: async (): Promise<LMSAnalytics> => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('User not authenticated');

        const endDate = new Date();
        const startDate = new Date();
        switch (timeRange) {
          case 'week':
            startDate.setDate(endDate.getDate() - 7);
            break;
          case 'month':
            startDate.setMonth(endDate.getMonth() - 1);
            break;
          case 'quarter':
            startDate.setMonth(endDate.getMonth() - 3);
            break;
          case 'year':
            startDate.setFullYear(endDate.getFullYear() - 1);
            break;
        }

        const [
          coursesResult,
          enrollmentsResult,
        ] = await Promise.all([
          supabase.from('courses').select('*'),
          supabase
            .from('enrollments')
            .select('id, user_id, status, enrolled_at, courses(title, price)'),
        ]);

        const courses = coursesResult.data || [];
        const enrollments: any[] = (enrollmentsResult.data as any[]) || [];

        const totalStudents = new Set(enrollments.map(e => e.user_id)).size;
        const totalCourses = courses.length;
        const totalRevenue = enrollments.reduce((sum, e) => sum + (e.courses?.price || 0), 0);
        
        const completedEnrollments = enrollments.filter(e => e.status === 'completed');
        const averageCompletionRate = enrollments.length > 0 
          ? (completedEnrollments.length / enrollments.length) * 100 
          : 0;

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const activeLearners = enrollments.filter((e: any) => {
          const ts = e.enrolled_at ? new Date(e.enrolled_at) : null;
          return ts ? ts > thirtyDaysAgo : false;
        }).length;

        // Compute per-course enrollment counts
        const courseEnrollmentCounts = new Map<string, number>();
        enrollments.forEach(e => {
          const cTitle = e.courses?.title;
          if (cTitle) {
            courseEnrollmentCounts.set(cTitle, (courseEnrollmentCounts.get(cTitle) || 0) + 1);
          }
        });

        const analytics: LMSAnalytics = {
          overview: {
            totalStudents,
            totalCourses,
            totalRevenue,
            averageCompletionRate: Math.round(averageCompletionRate),
            totalEnrollments: enrollments.length,
            activeLearners,
            certificatesIssued: completedEnrollments.length,
            averageRating: 0
          },
          revenue: {
            monthlyRevenue: 0,
            revenueGrowth: 0,
            topSellingCourses: courses.slice(0, 5).map(course => ({
              courseId: course.id,
              title: course.title,
              revenue: 0,
              enrollments: courseEnrollmentCounts.get(course.title) || 0
            })),
            revenueByMonth: []
          },
          engagement: {
            averageTimeSpent: 0,
            completionRates: courses.slice(0, 10).map(course => {
              const courseEnrollments = enrollments.filter(e => e.courses?.title === course.title);
              const completed = courseEnrollments.filter(e => e.status === 'completed').length;
              const rate = courseEnrollments.length > 0 ? (completed / courseEnrollments.length) * 100 : 0;
              return {
                courseId: course.id,
                title: course.title,
                completionRate: Math.round(rate),
                enrollments: courseEnrollments.length
              };
            }),
            learnerProgress: [],
            topPerformingContent: courses.slice(0, 8).map(course => ({
              contentId: course.id,
              title: course.title,
              engagementScore: 0,
              completionRate: 0
            }))
          },
          students: {
            newSignups: 0,
            signupGrowth: 0,
            activeStudents: activeLearners,
            studentRetention: 0,
            geographicDistribution: []
          }
        };

        return analytics;
      } catch (error) {
        console.error('Error fetching LMS analytics:', error);
        throw error;
      }
    },
    refetchInterval: 30000,
    staleTime: 20000
  });

  const refreshAnalytics = () => {
    queryClient.invalidateQueries({ queryKey: ['lms-analytics'] });
    refetch();
  };

  return {
    analytics,
    isLoading,
    error,
    refreshAnalytics
  };
};
