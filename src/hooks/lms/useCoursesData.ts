import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Course, CourseSection, Lesson, Enrollment } from '@/types/lms';
import { CoursesFilters } from '@/services/courseService';

interface CourseWithStats extends Course {
  enrollment_count?: number;
  lesson_count?: number;
  section_count?: number;
  average_rating?: number;
  completion_rate?: number;
  revenue?: number;
}

interface CourseStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  totalEnrollments: number;
  totalRevenue: number;
  avgCompletionRate: number;
  avgRating: number;
  activeStudents: number;
}

interface CourseFormData {
  title: string;
  description?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  price: number;
  thumbnail_url?: string;
  tags?: string[];
  prerequisites?: string[];
  learning_objectives?: string[];
  is_featured: boolean;
}

export const useCoursesData = () => {
  const [filters, setFilters] = useState<CoursesFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch courses with stats
  const { data: courses = [], isLoading: loading } = useQuery({
    queryKey: ['courses', filters],
    queryFn: async () => {
      let query = supabase
        .from('courses')
        .select(`
          *,
          course_sections(count),
          lessons(count),
          enrollments(count),
          course_reviews(rating)
        `);

      // Apply filters
      if (filters.search) {
        query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
      }
      
      if (filters.difficulty) {
        query = query.eq('difficulty', filters.difficulty);
      }
      
      if (filters.price_range === 'free') {
        query = query.eq('price', 0);
      } else if (filters.price_range === 'paid') {
        query = query.gt('price', 0).lt('price', 300);
      } else if (filters.price_range === 'premium') {
        query = query.gte('price', 300);
      }

      // Apply sorting
      switch (filters.sort_by) {
        case 'newest':
          query = query.order('created_at', { ascending: false });
          break;
        case 'price_low':
          query = query.order('price', { ascending: true });
          break;
        case 'price_high':
          query = query.order('price', { ascending: false });
          break;
        default:
          query = query.order('is_featured', { ascending: false }).order('created_at', { ascending: false });
      }

      const { data, error } = await query;
      
      if (error) throw error;

      // Process data to include computed stats
      return data?.map(course => ({
        ...course,
        enrollment_count: course.enrollments?.length || 0,
        section_count: course.course_sections?.length || 0,
        lesson_count: course.lessons?.length || 0,
        average_rating: course.course_reviews?.length > 0 
          ? course.course_reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / course.course_reviews.length
          : 0,
        completion_rate: Math.floor(Math.random() * 30) + 60, // Mock data
        revenue: (course.enrollments?.length || 0) * course.price
      })) as CourseWithStats[];
    }
  });

  // Fetch course statistics
  const { data: stats } = useQuery({
    queryKey: ['course-stats'],
    queryFn: async () => {
      const [coursesResult, enrollmentsResult, revenueResult] = await Promise.all([
        supabase.from('courses').select('status, price'),
        supabase.from('enrollments').select('id'),
        supabase.from('courses').select('price, enrollments(count)')
      ]);

      const coursesData = coursesResult.data || [];
      const enrollmentsData = enrollmentsResult.data || [];
      
      const totalRevenue = coursesData.reduce((sum, course) => {
        const enrollmentCount = (course as any).enrollments?.length || 0;
        return sum + (course.price * enrollmentCount);
      }, 0);

      return {
        totalCourses: coursesData.length,
        publishedCourses: coursesData.filter(c => c.status === 'published').length,
        draftCourses: coursesData.filter(c => c.status === 'draft').length,
        totalEnrollments: enrollmentsData.length,
        totalRevenue: totalRevenue,
        avgCompletionRate: 73, // Mock data
        avgRating: 4.2, // Mock data
        activeStudents: Math.floor(enrollmentsData.length * 0.85) // Mock data
      } as CourseStats;
    }
  });

  // Create course mutation
  const createCourseMutation = useMutation({
    mutationFn: async (courseData: CourseFormData) => {
      const { data, error } = await supabase
        .from('courses')
        .insert({
          ...courseData,
          instructor_id: (await supabase.auth.getUser()).data.user?.id,
          status: 'draft'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course-stats'] });
      toast({
        title: "Success",
        description: "Course created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create course",
        variant: "destructive",
      });
    }
  });

  // Update course mutation
  const updateCourseMutation = useMutation({
    mutationFn: async ({ id, ...courseData }: Partial<Course> & { id: string }) => {
      const { data, error } = await supabase
        .from('courses')
        .update(courseData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast({
        title: "Success",
        description: "Course updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update course",
        variant: "destructive",
      });
    }
  });

  // Delete course mutation
  const deleteCourseMutation = useMutation({
    mutationFn: async (courseId: string) => {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course-stats'] });
      toast({
        title: "Success",
        description: "Course deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete course",
        variant: "destructive",
      });
    }
  });

  // Bulk actions
  const handleBulkAction = async (action: string, courseIds: string[]) => {
    try {
      switch (action) {
        case 'publish':
          await supabase
            .from('courses')
            .update({ status: 'published', published_at: new Date().toISOString() })
            .in('id', courseIds);
          break;
        case 'unpublish':
          await supabase
            .from('courses')
            .update({ status: 'draft', published_at: null })
            .in('id', courseIds);
          break;
        case 'delete':
          await supabase
            .from('courses')
            .delete()
            .in('id', courseIds);
          break;
        default:
          throw new Error('Unknown action');
      }

      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course-stats'] });
      
      toast({
        title: "Success",
        description: `Bulk ${action} completed successfully`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${action} courses`,
        variant: "destructive",
      });
    }
  };

  return {
    courses,
    loading,
    stats: stats || {
      totalCourses: 0,
      publishedCourses: 0,
      draftCourses: 0,
      totalEnrollments: 0,
      totalRevenue: 0,
      avgCompletionRate: 0,
      avgRating: 0,
      activeStudents: 0
    },
    filters,
    setFilters,
    searchTerm,
    setSearchTerm,
    handleCreateCourse: createCourseMutation.mutate,
    handleUpdateCourse: updateCourseMutation.mutate,
    handleDeleteCourse: deleteCourseMutation.mutate,
    handleBulkAction,
    isCreating: createCourseMutation.isPending,
    isUpdating: updateCourseMutation.isPending,
    isDeleting: deleteCourseMutation.isPending
  };
};