/**
 * useLearnCoursesAdmin - React Query hooks for instructor course management
 * Uses learnAdminCourseService (learn_* tables)
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  learnAdminCourseService, 
  LearnCourseCreate, 
  LearnCourseUpdate,
  LearnAdminCourse 
} from '@/services/learnAdminCourseService';
import { useToast } from '@/hooks/use-toast';

const ADMIN_COURSES_KEY = 'learn_admin_courses';

/**
 * Hook to fetch all courses owned by the current instructor
 */
export const useMyLearnCoursesAdmin = () => {
  return useQuery({
    queryKey: [ADMIN_COURSES_KEY],
    queryFn: () => learnAdminCourseService.listMyCourses(),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

/**
 * Hook to get a single course for editing
 */
export const useLearnCourseAdmin = (courseId: string | undefined) => {
  return useQuery({
    queryKey: [ADMIN_COURSES_KEY, courseId],
    queryFn: () => courseId ? learnAdminCourseService.getCourseById(courseId) : null,
    enabled: !!courseId,
    staleTime: 1 * 60 * 1000,
  });
};

/**
 * Hook to create a new course
 */
export const useCreateLearnCourse = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (payload: LearnCourseCreate) => learnAdminCourseService.createCourse(payload),
    onSuccess: (newCourse) => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] });
      toast({
        title: 'Course Created',
        description: `"${newCourse.title}" has been created as a draft.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create course',
        variant: 'destructive',
      });
    },
  });
};

/**
 * Hook to update an existing course
 */
export const useUpdateLearnCourse = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ courseId, patch }: { courseId: string; patch: LearnCourseUpdate }) =>
      learnAdminCourseService.updateCourse(courseId, patch),
    onSuccess: (updatedCourse) => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] });
      queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY, updatedCourse.id] });
      toast({
        title: 'Course Updated',
        description: `"${updatedCourse.title}" has been updated.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update course',
        variant: 'destructive',
      });
    },
  });
};

/**
 * Hook to publish/unpublish a course
 */
export const usePublishLearnCourse = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ courseId, isPublished }: { courseId: string; isPublished: boolean }) =>
      learnAdminCourseService.setPublished(courseId, isPublished),
    onSuccess: (course) => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] });
      // Also invalidate public course cache
      queryClient.invalidateQueries({ queryKey: ['learn-courses'] });
      toast({
        title: course.is_published ? 'Course Published' : 'Course Unpublished',
        description: course.is_published 
          ? `"${course.title}" is now live on the public catalog.`
          : `"${course.title}" has been moved to drafts.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update publish status',
        variant: 'destructive',
      });
    },
  });
};

/**
 * Hook to feature/unfeature a course
 */
export const useFeatureLearnCourse = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ courseId, isFeatured }: { courseId: string; isFeatured: boolean }) =>
      learnAdminCourseService.setFeatured(courseId, isFeatured),
    onSuccess: (course) => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] });
      queryClient.invalidateQueries({ queryKey: ['learn-courses'] });
      toast({
        title: course.featured ? 'Course Featured' : 'Course Unfeatured',
        description: course.featured 
          ? `"${course.title}" will appear in featured sections.`
          : `"${course.title}" removed from featured.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update featured status',
        variant: 'destructive',
      });
    },
  });
};

/**
 * Hook to delete a course
 */
export const useDeleteLearnCourse = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (courseId: string) => learnAdminCourseService.deleteCourse(courseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ADMIN_COURSES_KEY] });
      queryClient.invalidateQueries({ queryKey: ['learn-courses'] });
      toast({
        title: 'Course Deleted',
        description: 'The course has been permanently deleted.',
      });
    },
    onError: (error: Error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete course',
        variant: 'destructive',
      });
    },
  });
};

/**
 * Admin stats computed from courses
 */
export const useLearnAdminStats = () => {
  const { data: courses, isLoading } = useMyLearnCoursesAdmin();

  const stats = {
    totalCourses: courses?.length || 0,
    publishedCourses: courses?.filter(c => c.is_published).length || 0,
    draftCourses: courses?.filter(c => !c.is_published).length || 0,
    totalEnrollments: courses?.reduce((sum, c) => sum + (c.total_enrollments || 0), 0) || 0,
    featuredCourses: courses?.filter(c => c.featured).length || 0,
  };

  return { stats, isLoading };
};
