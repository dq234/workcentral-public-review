/**
 * useStudentEnrollments - Hook for student enrollments from learn_* tables
 * Uses REAL data only - no mocks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { learnService, LearnEnrollment, LearnCourse } from '@/services/learnService';
import { toast } from 'sonner';

export interface StudentEnrollment extends LearnEnrollment {
  course: LearnCourse;
}

/**
 * Fetch all enrollments for the current user with course details
 */
export const useStudentEnrollments = () => {
  return useQuery({
    queryKey: ['student-enrollments'],
    queryFn: async (): Promise<StudentEnrollment[]> => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('User not authenticated');
      }

      const { data, error } = await supabase
        .from('learn_enrollments')
        .select(`
          *,
          course:learn_courses (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching enrollments:', error);
        throw error;
      }

      return (data || []).map(e => ({
        ...e,
        course: e.course as LearnCourse
      })) as StudentEnrollment[];
    },
    staleTime: 30 * 1000, // 30 seconds
  });
};

/**
 * Get a specific enrollment by course ID
 */
export const useEnrollmentByCourse = (courseId: string | undefined) => {
  return useQuery({
    queryKey: ['student-enrollment', courseId],
    queryFn: async () => {
      if (!courseId) return null;
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('learn_enrollments')
        .select(`
          *,
          course:learn_courses (*)
        `)
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        console.error('Error fetching enrollment:', error);
        throw error;
      }

      return data as StudentEnrollment;
    },
    enabled: !!courseId,
    staleTime: 30 * 1000,
  });
};

/**
 * Enroll in a free course
 */
export const useEnrollFreeCourse = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (courseId: string) => {
      return learnService.enrollFreeCourse(courseId);
    },
    onSuccess: (data) => {
      toast.success('Successfully enrolled in course!');
      queryClient.invalidateQueries({ queryKey: ['student-enrollments'] });
      queryClient.invalidateQueries({ queryKey: ['student-enrollment', data.course_id] });
      queryClient.invalidateQueries({ queryKey: ['learn-enrolled', data.course_id] });
    },
    onError: (error: Error) => {
      console.error('Enrollment error:', error);
      toast.error(error.message || 'Failed to enroll in course');
    }
  });
};

/**
 * Initialize payment for paid course
 */
export const useInitializePayment = () => {
  return useMutation({
    mutationFn: async ({ courseId, provider }: { courseId: string; provider: 'paystack' | 'flutterwave' }) => {
      return learnService.initializePayment(courseId, provider);
    },
    onError: (error: Error) => {
      console.error('Payment initialization error:', error);
      toast.error(error.message || 'Failed to initialize payment');
    }
  });
};

/**
 * Verify payment after return from provider
 */
export const useVerifyPayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ reference, provider }: { reference: string; provider: 'paystack' | 'flutterwave' }) => {
      return learnService.verifyPayment(reference, provider);
    },
    onSuccess: (data) => {
      if (data.success) {
        toast.success('Payment verified! You are now enrolled.');
        queryClient.invalidateQueries({ queryKey: ['student-enrollments'] });
        if (data.courseId) {
          queryClient.invalidateQueries({ queryKey: ['student-enrollment', data.courseId] });
          queryClient.invalidateQueries({ queryKey: ['learn-enrolled', data.courseId] });
        }
      }
    },
    onError: (error: Error) => {
      console.error('Payment verification error:', error);
      toast.error(error.message || 'Payment verification failed');
    }
  });
};
