
import { useState } from 'react';
import { SortOption, FilterOptions } from '../types';

export const useContactFilters = () => {
  const [sortOption, setSortOption] = useState<SortOption>({
    field: 'created_at',
    order: 'desc',
  });

  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    status: '',
    company: '',
  });

  const [searchQuery, setSearchQuery] = useState('');

  const updateFilterOption = (key: keyof FilterOptions, value: any) => {
    setFilterOptions(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetFilters = () => {
    setFilterOptions({
      status: '',
      company: '',
    });
    setSearchQuery('');
  };

  const isFiltersActive = Boolean(
    filterOptions.status || 
    filterOptions.company || 
    searchQuery
  );

  return {
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    filterOptions,
    updateFilterOption,
    resetFilters,
    isFiltersActive,
  };
};
