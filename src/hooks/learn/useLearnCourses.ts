/**
 * useLearnCourses - Hook for fetching courses from learn_* tables
 * Uses REAL data only - no mocks
 */

import { useQuery } from '@tanstack/react-query';
import { learnCourseService, LearnCourseWithStats, LearnCoursesFilters } from '@/services/learnCourseService';

export const useLearnCourses = (filters: LearnCoursesFilters = {}) => {
  return useQuery({
    queryKey: ['learn-courses', filters],
    queryFn: () => learnCourseService.getCourses(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useFeaturedCourses = (limit = 6) => {
  return useQuery({
    queryKey: ['learn-courses-featured', limit],
    queryFn: () => learnCourseService.getFeaturedCourses(limit),
    staleTime: 5 * 60 * 1000,
  });
};

export const useLearnCourseById = (courseId: string | undefined) => {
  return useQuery({
    queryKey: ['learn-course', courseId],
    queryFn: () => courseId ? learnCourseService.getCourseById(courseId) : null,
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000,
  });
};

export const useLearnCourseBySlug = (slug: string | undefined) => {
  return useQuery({
    queryKey: ['learn-course-slug', slug],
    queryFn: () => slug ? learnCourseService.getCourseBySlug(slug) : null,
    enabled: !!slug,
    staleTime: 5 * 60 * 1000,
  });
};

export const useLearnCategories = () => {
  return useQuery({
    queryKey: ['learn-categories'],
    queryFn: () => learnCourseService.getCategories(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

export const useLearnCourseStats = () => {
  return useQuery({
    queryKey: ['learn-course-stats'],
    queryFn: () => learnCourseService.getCourseStats(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useIsEnrolled = (courseId: string | undefined) => {
  return useQuery({
    queryKey: ['learn-enrolled', courseId],
    queryFn: () => courseId ? learnCourseService.isEnrolled(courseId) : false,
    enabled: !!courseId,
    staleTime: 30 * 1000, // 30 seconds
  });
};
