import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

export interface UnifiedEnrollment {
  id: string;
  source: 'hr_training' | 'learn_lms';
  courseId: string;
  title: string;
  description?: string;
  progress: number;
  status: string;
  isMandatory: boolean;
  enrolledAt: string;
  completedAt?: string;
  thumbnailUrl?: string;
}

export interface UnifiedTrainingStats {
  totalEnrollments: number;
  completedCount: number;
  inProgressCount: number;
  mandatoryTotal: number;
  mandatoryCompleted: number;
  overallProgress: number;
}

export const useUnifiedTraining = () => {
  const { user } = useAuth();

  // First, get the employee record for the current user
  const { data: employee } = useQuery({
    queryKey: ['current-employee', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;
      
      const { data, error } = await supabase
        .from('employees')
        .select('id, user_id, first_name, last_name')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch HR training enrollments
  const { data: hrEnrollments = [], isLoading: hrLoading } = useQuery({
    queryKey: ['hr-training-enrollments', employee?.id],
    queryFn: async () => {
      if (!employee?.id) return [];

      const { data, error } = await supabase
        .from('hr_training_enrollments')
        .select(`
          id,
          program_id,
          progress,
          status,
          enrolled_at,
          completed_at,
          hr_training_programs (
            id,
            title,
            description,
            is_mandatory
          )
        `)
        .eq('employee_id', employee.id);

      if (error) throw error;
      return data || [];
    },
    enabled: !!employee?.id,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch LMS enrollments (using auth user_id directly)
  const { data: lmsEnrollments = [], isLoading: lmsLoading } = useQuery({
    queryKey: ['learn-enrollments', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('learn_enrollments')
        .select(`
          id,
          course_id,
          progress_percentage,
          status,
          enrolled_at,
          completed_at,
          learn_courses (
            id,
            title,
            description,
            thumbnail_url
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000,
  });

  // Normalize and merge enrollments
  const unifiedEnrollments: UnifiedEnrollment[] = [
    // HR Training enrollments
    ...hrEnrollments.map((enrollment: any): UnifiedEnrollment => ({
      id: enrollment.id,
      source: 'hr_training',
      courseId: enrollment.program_id,
      title: enrollment.hr_training_programs?.title || 'Unknown Training',
      description: enrollment.hr_training_programs?.description,
      progress: enrollment.progress || 0,
      status: enrollment.status || 'enrolled',
      isMandatory: enrollment.hr_training_programs?.is_mandatory || false,
      enrolledAt: enrollment.enrolled_at,
      completedAt: enrollment.completed_at,
    })),
    // LMS enrollments
    ...lmsEnrollments.map((enrollment: any): UnifiedEnrollment => ({
      id: enrollment.id,
      source: 'learn_lms',
      courseId: enrollment.course_id,
      title: enrollment.learn_courses?.title || 'Unknown Course',
      description: enrollment.learn_courses?.description,
      progress: enrollment.progress_percentage || 0,
      status: enrollment.status || 'enrolled',
      isMandatory: false, // LMS courses are always elective
      enrolledAt: enrollment.enrolled_at,
      completedAt: enrollment.completed_at,
      thumbnailUrl: enrollment.learn_courses?.thumbnail_url,
    })),
  ];

  // Calculate stats
  const stats: UnifiedTrainingStats = {
    totalEnrollments: unifiedEnrollments.length,
    completedCount: unifiedEnrollments.filter(e => e.status === 'completed' || e.progress >= 100).length,
    inProgressCount: unifiedEnrollments.filter(e => e.progress > 0 && e.progress < 100).length,
    mandatoryTotal: unifiedEnrollments.filter(e => e.isMandatory).length,
    mandatoryCompleted: unifiedEnrollments.filter(e => e.isMandatory && (e.status === 'completed' || e.progress >= 100)).length,
    overallProgress: unifiedEnrollments.length > 0
      ? Math.round(unifiedEnrollments.reduce((sum, e) => sum + e.progress, 0) / unifiedEnrollments.length)
      : 0,
  };

  // Separate by type
  const mandatoryTraining = unifiedEnrollments.filter(e => e.isMandatory);
  const electiveCourses = unifiedEnrollments.filter(e => !e.isMandatory);

  return {
    employee,
    enrollments: unifiedEnrollments,
    mandatoryTraining,
    electiveCourses,
    stats,
    isLoading: hrLoading || lmsLoading,
  };
};
