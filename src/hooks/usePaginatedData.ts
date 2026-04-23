
import { useState, useEffect, useCallback } from 'react';

interface PaginationOptions {
  limit: number;
  offset: number;
}

interface PaginatedResult<T> {
  data: T[];
  isLoading: boolean;
  error: Error | null;
  metadata: {
    total: number;
    hasMore: boolean;
    page: number;
    totalPages: number;
  };
  actions: {
    nextPage: () => void;
    prevPage: () => void;
    goToPage: (page: number) => void;
    refresh: () => void;
  };
}

/**
 * Hook for fetching paginated data with optimized performance
 */
export function usePaginatedData<T>(
  fetchFunction: (options: PaginationOptions) => Promise<{ data: T[]; total: number }>,
  initialLimit = 10
): PaginatedResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(initialLimit);
  const [total, setTotal] = useState(0);

  const fetchPage = useCallback(async (pageNumber: number) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const offset = (pageNumber - 1) * limit;
      const result = await fetchFunction({ limit, offset });
      
      setData(result.data);
      setTotal(result.total);
      setPage(pageNumber);
    } catch (err) {
      console.error('Error fetching paginated data:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch data'));
    } finally {
      setIsLoading(false);
    }
  }, [fetchFunction, limit]);

  // Initial data load
  useEffect(() => {
    fetchPage(page);
  }, [fetchPage, page]);

  // Navigation actions
  const nextPage = useCallback(() => {
    const totalPages = Math.ceil(total / limit);
    if (page < totalPages) {
      fetchPage(page + 1);
    }
  }, [fetchPage, page, total, limit]);

  const prevPage = useCallback(() => {
    if (page > 1) {
      fetchPage(page - 1);
    }
  }, [fetchPage, page]);

  const goToPage = useCallback((pageNumber: number) => {
    const totalPages = Math.ceil(total / limit);
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      fetchPage(pageNumber);
    }
  }, [fetchPage, total, limit]);

  const refresh = useCallback(() => {
    fetchPage(page);
  }, [fetchPage, page]);

  const totalPages = Math.ceil(total / limit);
  const hasMore = page < totalPages;

  return {
    data,
    isLoading,
    error,
    metadata: {
      total,
      hasMore,
      page,
      totalPages
    },
    actions: {
      nextPage,
      prevPage,
      goToPage,
      refresh
    }
  };
}

export default usePaginatedData;
