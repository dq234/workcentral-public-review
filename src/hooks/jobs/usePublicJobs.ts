import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PublicJobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  employment_type: string;
  salary_min?: number;
  salary_max?: number;
  currency?: string;
  skills_required: string[];
  is_remote: boolean;
  department?: string;
  experience_level?: string;
  job_description: string;
  requirements?: string;
  benefits?: string;
  deadline?: string;
  published_at?: string;
  created_at: string;
}

interface UsePublicJobsOptions {
  search?: string;
  location?: string;
  department?: string;
  employment_type?: string;
  is_remote?: boolean;
}

export const usePublicJobs = (options: UsePublicJobsOptions = {}) => {
  const [jobs, setJobs] = useState<PublicJobListing[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [uniqueLocations, setUniqueLocations] = useState<string[]>([]);
  const [uniqueDepartments, setUniqueDepartments] = useState<string[]>([]);
  const [uniqueCompanies, setUniqueCompanies] = useState<string[]>([]);

  const loadJobs = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Build query for published jobs
      let query = supabase
        .from('recruitment_job_postings')
        .select('*', { count: 'exact' })
        .eq('status', 'published')
        .eq('is_active', true)
        .order('published_at', { ascending: false, nullsFirst: false });

      // Apply filters
      if (options.search) {
        const searchTerm = `%${options.search}%`;
        query = query.or(`job_title.ilike.${searchTerm},title.ilike.${searchTerm},company.ilike.${searchTerm},job_description.ilike.${searchTerm}`);
      }

      if (options.location && options.location !== 'all') {
        query = query.ilike('location', `%${options.location}%`);
      }

      if (options.department && options.department !== 'all') {
        query = query.eq('department', options.department);
      }

      if (options.employment_type && options.employment_type !== 'all') {
        query = query.eq('employment_type', options.employment_type);
      }

      if (options.is_remote !== undefined) {
        query = query.eq('is_remote', options.is_remote);
      }

      const { data, error: fetchError, count } = await query;

      if (fetchError) throw fetchError;

      // Transform data
      const transformedJobs: PublicJobListing[] = (data || []).map(job => ({
        id: job.id,
        title: job.title || job.job_title,
        company: job.company || 'WorkCentral',
        location: job.location,
        employment_type: job.employment_type,
        salary_min: job.salary_min,
        salary_max: job.salary_max,
        currency: job.currency || 'NGN',
        skills_required: job.skills_required || [],
        is_remote: job.is_remote || false,
        department: job.department,
        experience_level: job.experience_level,
        job_description: job.job_description,
        requirements: job.requirements,
        benefits: job.benefits,
        deadline: job.deadline,
        published_at: job.published_at,
        created_at: job.created_at!
      }));

      setJobs(transformedJobs);
      setTotalCount(count || 0);

      // Extract unique values for filters
      const locations = [...new Set(transformedJobs.map(j => j.location).filter(Boolean))];
      const departments = [...new Set(transformedJobs.map(j => j.department).filter(Boolean))] as string[];
      const companies = [...new Set(transformedJobs.map(j => j.company).filter(Boolean))];

      setUniqueLocations(locations);
      setUniqueDepartments(departments);
      setUniqueCompanies(companies);

    } catch (err: any) {
      console.error('Error loading public jobs:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [options.search, options.location, options.department, options.employment_type, options.is_remote]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  return {
    jobs,
    isLoading,
    error,
    totalCount,
    uniqueLocations,
    uniqueDepartments,
    uniqueCompanies,
    refresh: loadJobs
  };
};

// Helper function to format salary
export const formatSalary = (min?: number, max?: number, currency: string = 'NGN'): string => {
  const formatter = new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  if (min && max) {
    return `${formatter.format(min)} - ${formatter.format(max)}`;
  } else if (min) {
    return `From ${formatter.format(min)}`;
  } else if (max) {
    return `Up to ${formatter.format(max)}`;
  }
  return 'Competitive';
};
