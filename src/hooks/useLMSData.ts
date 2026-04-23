import { useState, useEffect } from 'react';
import { lmsService } from '@/services/lmsService';
import { marketingService } from '@/services/marketingService';
import type { Course, Enrollment } from '@/types/lms';

export const useLMSData = (workspaceId?: string) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await lmsService.getCourses({ limit: 50 });
      setCourses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async (userId: string) => {
    try {
      const data = await lmsService.getUserEnrollments(userId);
      setEnrollments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch enrollments');
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [workspaceId]);

  return {
    courses,
    enrollments,
    loading,
    error,
    fetchCourses,
    fetchEnrollments,
    refetch: fetchCourses
  };
};