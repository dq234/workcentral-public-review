import { useState, useEffect, useCallback, useRef } from 'react';

interface UsePageAsyncResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

/**
 * Safe async hook for internal page data loading.
 * - Never throws; captures errors as readable strings
 * - Cancels stale state updates on unmount
 * - Provides reload() to rerun the loader
 * - Default loading=true until first completion
 */
export function usePageAsync<T>(
  loader: () => Promise<T>,
  deps: React.DependencyList = []
): UsePageAsyncResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Track mounted state to prevent state updates after unmount
  const isMounted = useRef(true);
  const loadingId = useRef(0);

  const executeLoader = useCallback(async () => {
    const currentId = ++loadingId.current;
    
    setLoading(true);
    setError(null);

    try {
      const result = await loader();
      
      // Only update state if this is the latest request and component is mounted
      if (isMounted.current && currentId === loadingId.current) {
        setData(result);
        setError(null);
      }
    } catch (err) {
      if (isMounted.current && currentId === loadingId.current) {
        const errorMessage = err instanceof Error 
          ? err.message 
          : typeof err === 'string' 
            ? err 
            : 'An unexpected error occurred';
        setError(errorMessage);
        setData(null);
      }
    } finally {
      if (isMounted.current && currentId === loadingId.current) {
        setLoading(false);
      }
    }
  }, [loader]);

  const reload = useCallback(() => {
    executeLoader();
  }, [executeLoader]);

  useEffect(() => {
    isMounted.current = true;
    executeLoader();

    return () => {
      isMounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, reload };
}

/**
 * Variant that accepts an initial value and doesn't show loading on first render
 * if initial data is provided.
 */
export function usePageAsyncWithInitial<T>(
  loader: () => Promise<T>,
  initialData: T,
  deps: React.DependencyList = []
): UsePageAsyncResult<T> {
  const [data, setData] = useState<T>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const isMounted = useRef(true);
  const loadingId = useRef(0);
  const hasLoaded = useRef(false);

  const executeLoader = useCallback(async () => {
    const currentId = ++loadingId.current;
    
    if (hasLoaded.current) {
      setLoading(true);
    }
    setError(null);

    try {
      const result = await loader();
      
      if (isMounted.current && currentId === loadingId.current) {
        setData(result);
        setError(null);
        hasLoaded.current = true;
      }
    } catch (err) {
      if (isMounted.current && currentId === loadingId.current) {
        const errorMessage = err instanceof Error 
          ? err.message 
          : typeof err === 'string' 
            ? err 
            : 'An unexpected error occurred';
        setError(errorMessage);
      }
    } finally {
      if (isMounted.current && currentId === loadingId.current) {
        setLoading(false);
      }
    }
  }, [loader]);

  const reload = useCallback(() => {
    executeLoader();
  }, [executeLoader]);

  useEffect(() => {
    isMounted.current = true;
    executeLoader();

    return () => {
      isMounted.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, loading, error, reload };
}
