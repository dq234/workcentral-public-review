import { useState, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface SearchResult {
  type: 'message' | 'doc' | 'file' | 'link' | 'person';
  id: string;
  title: string;
  snippet: string;
  highlights: string[];
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SearchFilters {
  messages: boolean;
  docs: boolean;
  files: boolean;
  links: boolean;
  people: boolean;
}

export interface SearchResults {
  messages: SearchResult[];
  docs: SearchResult[];
  files: SearchResult[];
  links: SearchResult[];
  people: SearchResult[];
}

const DEFAULT_FILTERS: SearchFilters = {
  messages: true,
  docs: true,
  files: true,
  links: true,
  people: true,
};

export function useCollabSearch(workspaceId: string | undefined) {
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  const search = useCallback(async (searchQuery: string, searchFilters?: SearchFilters) => {
    if (!workspaceId || searchQuery.length < 2) {
      setResults(null);
      setTotalCount(0);
      return;
    }

    setIsSearching(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Not authenticated');
      }

      const activeFilters = searchFilters || filters;
      const params = new URLSearchParams({
        workspaceId,
        query: searchQuery,
        filters: JSON.stringify(activeFilters),
        limit: '20',
      });

      const response = await supabase.functions.invoke('collab-search', {
        body: null,
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // Fallback to direct fetch if functions.invoke doesn't work as expected
      const functionUrl = `${import.meta.env.VITE_SUPABASE_URL || ''}/functions/v1/collab-search?${params}`;
      const res = await fetch(functionUrl, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Search failed');
      }

      const data = await res.json();
      setResults(data.results);
      setTotalCount(data.total_count);

    } catch (error: any) {
      console.error('Search error:', error);
      toast({
        title: 'Search failed',
        description: error.message,
        variant: 'destructive',
      });
      setResults(null);
      setTotalCount(0);
    } finally {
      setIsSearching(false);
    }
  }, [workspaceId, filters, toast]);

  const debouncedSearch = useCallback((searchQuery: string) => {
    setQuery(searchQuery);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (searchQuery.length < 2) {
      setResults(null);
      setTotalCount(0);
      return;
    }

    debounceRef.current = setTimeout(() => {
      search(searchQuery);
    }, 300);
  }, [search]);

  const updateFilters = useCallback((newFilters: Partial<SearchFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults(null);
    setTotalCount(0);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  }, []);

  return {
    query,
    setQuery: debouncedSearch,
    filters,
    updateFilters,
    results,
    totalCount,
    isSearching,
    search,
    clearSearch,
  };
}
