/**
 * useStudentAchievements - Hook for student achievements from learn_* tables
 * Uses REAL data only - no mocks
 * Achievements are computed from certificates, completed courses, and learning streaks
 */

import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { LearnCertificate } from '@/services/learnService';

export interface StudentAchievement {
  id: string;
  type: 'certificate' | 'course_completion' | 'milestone' | 'streak';
  title: string;
  description: string;
  earnedAt: string;
  icon: 'award' | 'trophy' | 'star' | 'flame' | 'book';
  metadata?: {
    courseId?: string;
    courseTitle?: string;
    certificateNumber?: string;
  };
}

export interface AchievementStats {
  totalCertificates: number;
  coursesCompleted: number;
  lessonsCompleted: number;
  currentStreak: number;
}

export interface StudentAchievementsData {
  achievements: StudentAchievement[];
  certificates: LearnCertificate[];
  stats: AchievementStats;
}

/**
 * Fetch all achievements for the current student
 * Computes achievements from certificates, course completions, and progress
 */
export const useStudentAchievements = () => {
  return useQuery({
    queryKey: ['student-achievements'],
    queryFn: async (): Promise<StudentAchievementsData> => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        throw new Error('User not authenticated');
      }

      // Fetch certificates
      const { data: certificates, error: certError } = await supabase
        .from('learn_certificates')
        .select('*')
        .eq('user_id', user.id)
        .order('issued_at', { ascending: false });

      if (certError) {
        console.error('Error fetching certificates:', certError);
        throw certError;
      }

      // Fetch completed enrollments
      const { data: completedEnrollments, error: enrollmentError } = await supabase
        .from('learn_enrollments')
        .select(`
          *,
          course:learn_courses (id, title)
        `)
        .eq('user_id', user.id)
        .eq('status', 'completed')
        .order('completed_at', { ascending: false });

      if (enrollmentError) {
        console.error('Error fetching enrollments:', enrollmentError);
        throw enrollmentError;
      }

      // Fetch lesson progress count
      const { count: lessonsCompleted } = await supabase
        .from('learn_progress')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')
        .in('enrollment_id', 
          (completedEnrollments || []).map(e => e.id).concat(
            // Also check active enrollments
            await supabase
              .from('learn_enrollments')
              .select('id')
              .eq('user_id', user.id)
              .then(r => (r.data || []).map(e => e.id))
          )
        );

      // Build achievements list
      const achievements: StudentAchievement[] = [];

      // Add certificate achievements
      (certificates || []).forEach((cert: LearnCertificate) => {
        achievements.push({
          id: `cert-${cert.id}`,
          type: 'certificate',
          title: 'Certificate Earned',
          description: `Completed ${cert.course_title}`,
          earnedAt: cert.issued_at,
          icon: 'award',
          metadata: {
            courseId: cert.course_id,
            courseTitle: cert.course_title,
            certificateNumber: cert.certificate_number
          }
        });
      });

      // Add course completion milestones
      const completedCount = (completedEnrollments || []).length;
      if (completedCount >= 1) {
        achievements.push({
          id: 'milestone-first-course',
          type: 'milestone',
          title: 'First Course Complete',
          description: 'Completed your first course',
          earnedAt: (completedEnrollments || [])[completedCount - 1]?.completed_at || new Date().toISOString(),
          icon: 'trophy'
        });
      }
      if (completedCount >= 5) {
        achievements.push({
          id: 'milestone-five-courses',
          type: 'milestone',
          title: 'Learning Champion',
          description: 'Completed 5 courses',
          earnedAt: (completedEnrollments || [])[completedCount - 5]?.completed_at || new Date().toISOString(),
          icon: 'star'
        });
      }

      // Sort achievements by date (most recent first)
      achievements.sort((a, b) => new Date(b.earnedAt).getTime() - new Date(a.earnedAt).getTime());

      const stats: AchievementStats = {
        totalCertificates: (certificates || []).length,
        coursesCompleted: completedCount,
        lessonsCompleted: lessonsCompleted || 0,
        currentStreak: 0 // Would require activity log tracking
      };

      return {
        achievements,
        certificates: (certificates || []) as LearnCertificate[],
        stats
      };
    },
    staleTime: 60 * 1000, // 1 minute
  });
};
