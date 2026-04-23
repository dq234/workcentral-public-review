/**
 * useLessonProgress - Hook for lesson progress from learn_* tables
 * Uses REAL data only - no mocks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { learnService, LearnProgress } from '@/services/learnService';
import { toast } from 'sonner';

/**
 * Get all lesson progress for an enrollment
 */
export const useEnrollmentProgress = (enrollmentId: string | undefined) => {
  return useQuery({
    queryKey: ['lesson-progress', enrollmentId],
    queryFn: async (): Promise<LearnProgress[]> => {
      if (!enrollmentId) return [];

      const { data, error } = await supabase
        .from('learn_progress')
        .select('*')
        .eq('enrollment_id', enrollmentId);

      if (error) {
        console.error('Error fetching lesson progress:', error);
        throw error;
      }

      return (data || []) as LearnProgress[];
    },
    enabled: !!enrollmentId,
    staleTime: 10 * 1000, // 10 seconds
  });
};

/**
 * Get progress for a specific lesson
 */
export const useLessonProgressStatus = (enrollmentId: string | undefined, lessonId: string | undefined) => {
  return useQuery({
    queryKey: ['lesson-progress', enrollmentId, lessonId],
    queryFn: async (): Promise<LearnProgress | null> => {
      if (!enrollmentId || !lessonId) return null;

      return learnService.getLessonProgress(enrollmentId, lessonId);
    },
    enabled: !!enrollmentId && !!lessonId,
    staleTime: 10 * 1000,
  });
};

/**
 * Update lesson progress (mark in_progress or completed)
 */
export const useUpdateLessonProgress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      enrollmentId,
      lessonId,
      status,
      progressPct
    }: {
      enrollmentId: string;
      lessonId: string;
      status: 'in_progress' | 'completed';
      progressPct?: number;
    }) => {
      return learnService.updateLessonProgress(enrollmentId, lessonId, status, progressPct);
    },
    onSuccess: (data, variables) => {
      if (variables.status === 'completed') {
        toast.success('Lesson marked as complete!');
      }
      queryClient.invalidateQueries({ queryKey: ['lesson-progress', variables.enrollmentId] });
      queryClient.invalidateQueries({ queryKey: ['lesson-progress', variables.enrollmentId, variables.lessonId] });
      queryClient.invalidateQueries({ queryKey: ['student-enrollments'] });
    },
    onError: (error: Error) => {
      console.error('Progress update error:', error);
      toast.error('Failed to update progress');
    }
  });
};

/**
 * Mark a lesson as complete
 */
export const useMarkLessonComplete = () => {
  const updateProgress = useUpdateLessonProgress();

  return {
    mutate: (enrollmentId: string, lessonId: string) => {
      updateProgress.mutate({
        enrollmentId,
        lessonId,
        status: 'completed',
        progressPct: 100
      });
    },
    mutateAsync: async (enrollmentId: string, lessonId: string) => {
      return updateProgress.mutateAsync({
        enrollmentId,
        lessonId,
        status: 'completed',
        progressPct: 100
      });
    },
    isPending: updateProgress.isPending,
    isError: updateProgress.isError,
    error: updateProgress.error
  };
};

/**
 * Calculate course progress from lessons
 */
export const useCourseProgress = (courseId: string | undefined, enrollmentId: string | undefined) => {
  return useQuery({
    queryKey: ['course-progress', courseId, enrollmentId],
    queryFn: async () => {
      if (!courseId || !enrollmentId) return null;

      // Get all modules for the course
      const { data: modules, error: modulesError } = await supabase
        .from('learn_course_modules')
        .select('id')
        .eq('course_id', courseId);

      if (modulesError) throw modulesError;

      if (!modules || modules.length === 0) {
        return { totalLessons: 0, completedLessons: 0, percentage: 0 };
      }

      const moduleIds = modules.map(m => m.id);

      // Get all lessons for these modules
      const { data: lessons, error: lessonsError } = await supabase
        .from('learn_lessons')
        .select('id')
        .in('module_id', moduleIds);

      if (lessonsError) throw lessonsError;

      const totalLessons = lessons?.length || 0;

      if (totalLessons === 0) {
        return { totalLessons: 0, completedLessons: 0, percentage: 0 };
      }

      // Get completed lessons from progress
      const { data: progress, error: progressError } = await supabase
        .from('learn_progress')
        .select('lesson_id')
        .eq('enrollment_id', enrollmentId)
        .eq('status', 'completed');

      if (progressError) throw progressError;

      const completedLessons = progress?.length || 0;
      const percentage = Math.round((completedLessons / totalLessons) * 100);

      return { totalLessons, completedLessons, percentage };
    },
    enabled: !!courseId && !!enrollmentId,
    staleTime: 30 * 1000,
  });
};
