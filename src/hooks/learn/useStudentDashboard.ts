/**
 * useStudentDashboard - Hook for student dashboard data from learn_* tables
 * Uses REAL data only - no mocks
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LearnCourse, LearnEnrollment, LearnCertificate } from '@/services/learnService';

export interface StudentEnrollmentWithCourse extends LearnEnrollment {
  course: LearnCourse;
}

export interface StudentDashboardStats {
  coursesInProgress: number;
  coursesCompleted: number;
  totalHoursLearned: number;
  certificatesEarned: number;
}

export interface StudentDashboardData {
  enrollments: StudentEnrollmentWithCourse[];
  certificates: LearnCertificate[];
  stats: StudentDashboardStats;
}

/**
 * Fetch dashboard data for the current student
 * Returns active enrollments, recent certificates, and computed stats
 */
export const useStudentDashboard = () => {
  return useQuery({
    queryKey: ['student-dashboard'],
    queryFn: async (): Promise<StudentDashboardData> => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Fetch enrollments with course data
      const { data: enrollmentsData, error: enrollmentsError } = await supabase
        .from('learn_enrollments')
        .select(`
          *,
          course:learn_courses (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (enrollmentsError) {
        console.error('Error fetching enrollments:', enrollmentsError);
        throw enrollmentsError;
      }

      // Fetch certificates
      const { data: certificatesData, error: certificatesError } = await supabase
        .from('learn_certificates')
        .select('*')
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (certificatesError) {
        console.error('Error fetching certificates:', certificatesError);
        throw certificatesError;
      }

      // Process enrollments - filter out any without valid course data
      const enrollments = (enrollmentsData || [])
        .filter(e => e.course)
        .map(e => ({
          ...e,
          course: e.course as LearnCourse
        })) as StudentEnrollmentWithCourse[];

      const certificates = (certificatesData || []) as LearnCertificate[];

      // Calculate stats
      const coursesInProgress = enrollments.filter(e => e.status === 'active').length;
      const coursesCompleted = enrollments.filter(e => e.status === 'completed').length;
      
      // Calculate hours learned from progress
      const totalHoursLearned = enrollments.reduce((total, enrollment) => {
        const courseHours = enrollment.course?.duration_hours || 0;
        const progressPct = enrollment.progress_percentage || 0;
        return total + (courseHours * progressPct / 100);
      }, 0);

      const stats: StudentDashboardStats = {
        coursesInProgress,
        coursesCompleted,
        totalHoursLearned: Math.round(totalHoursLearned * 10) / 10,
        certificatesEarned: certificates.length
      };

      return {
        enrollments,
        certificates,
        stats
      };
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

/**
 * Get active enrollments only (for "Continue Learning" section)
 */
export const useActiveEnrollments = (limit: number = 3) => {
  return useQuery({
    queryKey: ['active-enrollments', limit],
    queryFn: async (): Promise<StudentEnrollmentWithCourse[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('learn_enrollments')
        .select(`
          *,
          course:learn_courses (*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('updated_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching active enrollments:', error);
        throw error;
      }

      return (data || [])
        .filter(e => e.course)
        .map(e => ({
          ...e,
          course: e.course as LearnCourse
        })) as StudentEnrollmentWithCourse[];
    },
    staleTime: 30 * 1000,
  });
};

/**
 * Get recent certificates
 */
export const useRecentCertificates = (limit: number = 3) => {
  return useQuery({
    queryKey: ['recent-certificates', limit],
    queryFn: async (): Promise<LearnCertificate[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        return [];
      }

      const { data, error } = await supabase
        .from('learn_certificates')
        .select('*')
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('Error fetching certificates:', error);
        throw error;
      }

      return (data || []) as LearnCertificate[];
    },
    staleTime: 60 * 1000, // 1 minute
  });
};
