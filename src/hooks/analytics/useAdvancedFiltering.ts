import { useState, useCallback, useMemo } from 'react';
import { FilterCriteria, FilterPreset } from '@/components/analytics/filters';

export interface FilterState {
  criteria: FilterCriteria[];
  searchQuery: string;
  activePreset?: FilterPreset;
}

export interface FilteredData<T = any> {
  data: T[];
  totalCount: number;
  filteredCount: number;
  appliedFilters: FilterCriteria[];
}

export const useAdvancedFiltering = <T = any>(
  sourceData: T[] = [],
  initialFilters: FilterCriteria[] = []
) => {
  const [filterState, setFilterState] = useState<FilterState>({
    criteria: initialFilters,
    searchQuery: '',
  });

  const [savedPresets, setSavedPresets] = useState<FilterPreset[]>([]);

  // Apply filters to data
  const filteredData = useMemo((): FilteredData<T> => {
    let filtered = [...sourceData];

    // Apply filter criteria
    if (filterState.criteria.length > 0) {
      filtered = filtered.filter(item => {
        return filterState.criteria.every(criterion => {
          const fieldValue = (item as any)[criterion.field];
          
          if (fieldValue === undefined || fieldValue === null) {
            return false;
          }

          switch (criterion.operator) {
            case 'equals':
              return fieldValue === criterion.value;
            
            case 'contains':
              return String(fieldValue).toLowerCase().includes(String(criterion.value).toLowerCase());
            
            case 'greater_than':
              if (criterion.type === 'date') {
                return new Date(fieldValue) > new Date(criterion.value);
              }
              return Number(fieldValue) > Number(criterion.value);
            
            case 'less_than':
              if (criterion.type === 'date') {
                return new Date(fieldValue) < new Date(criterion.value);
              }
              return Number(fieldValue) < Number(criterion.value);
            
            case 'between':
              if (Array.isArray(criterion.value) && criterion.value.length === 2) {
                const [min, max] = criterion.value;
                if (criterion.type === 'date') {
                  const date = new Date(fieldValue);
                  return date >= new Date(min) && date <= new Date(max);
                }
                const num = Number(fieldValue);
                return num >= Number(min) && num <= Number(max);
              }
              return false;
            
            case 'in':
              if (Array.isArray(criterion.value)) {
                return criterion.value.includes(fieldValue);
              }
              return fieldValue === criterion.value;
            
            case 'not_in':
              if (Array.isArray(criterion.value)) {
                return !criterion.value.includes(fieldValue);
              }
              return fieldValue !== criterion.value;
            
            default:
              return true;
          }
        });
      });
    }

    // Apply search query
    if (filterState.searchQuery) {
      const query = filterState.searchQuery.toLowerCase();
      filtered = filtered.filter(item => {
        return Object.values(item as any).some(value => 
          String(value).toLowerCase().includes(query)
        );
      });
    }

    return {
      data: filtered,
      totalCount: sourceData.length,
      filteredCount: filtered.length,
      appliedFilters: filterState.criteria,
    };
  }, [sourceData, filterState]);

  // Update filter criteria
  const updateFilters = useCallback((criteria: FilterCriteria[]) => {
    setFilterState(prev => ({
      ...prev,
      criteria,
      activePreset: undefined, // Clear active preset when manually updating
    }));
  }, []);

  // Update search query
  const updateSearchQuery = useCallback((query: string) => {
    setFilterState(prev => ({
      ...prev,
      searchQuery: query,
    }));
  }, []);

  // Add single filter criterion
  const addFilter = useCallback((criterion: FilterCriteria) => {
    setFilterState(prev => ({
      ...prev,
      criteria: [...prev.criteria, criterion],
      activePreset: undefined,
    }));
  }, []);

  // Remove filter criterion
  const removeFilter = useCallback((criterionId: string) => {
    setFilterState(prev => ({
      ...prev,
      criteria: prev.criteria.filter(c => c.id !== criterionId),
      activePreset: undefined,
    }));
  }, []);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setFilterState({
      criteria: [],
      searchQuery: '',
    });
  }, []);

  // Save filter preset
  const savePreset = useCallback((preset: Omit<FilterPreset, 'id' | 'createdAt'>) => {
    const newPreset: FilterPreset = {
      ...preset,
      id: `preset_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };

    setSavedPresets(prev => [...prev, newPreset]);
    return newPreset;
  }, []);

  // Load filter preset
  const loadPreset = useCallback((preset: FilterPreset) => {
    setFilterState({
      criteria: [...preset.criteria],
      searchQuery: '',
      activePreset: preset,
    });
  }, []);

  // Delete filter preset
  const deletePreset = useCallback((presetId: string) => {
    setSavedPresets(prev => prev.filter(p => p.id !== presetId));
    
    // Clear active preset if it was deleted
    setFilterState(prev => ({
      ...prev,
      activePreset: prev.activePreset?.id === presetId ? undefined : prev.activePreset,
    }));
  }, []);

  // Get filter summary
  const getFilterSummary = useCallback(() => {
    const { criteria, searchQuery } = filterState;
    const { totalCount, filteredCount } = filteredData;
    
    return {
      hasFilters: criteria.length > 0 || searchQuery.length > 0,
      criteriaCount: criteria.length,
      searchQuery,
      totalCount,
      filteredCount,
      reductionPercentage: totalCount > 0 ? ((totalCount - filteredCount) / totalCount) * 100 : 0,
    };
  }, [filterState, filteredData]);

  // Generate natural language description of filters
  const getFilterDescription = useCallback(() => {
    const { criteria, searchQuery } = filterState;
    
    if (criteria.length === 0 && !searchQuery) {
      return 'Showing all data';
    }

    const parts: string[] = [];
    
    if (criteria.length > 0) {
      const descriptions = criteria.map(criterion => {
        const operatorText = {
          'equals': 'equals',
          'contains': 'contains',
          'greater_than': 'greater than',
          'less_than': 'less than',
          'between': 'between',
          'in': 'in',
          'not_in': 'not in',
        }[criterion.operator] || criterion.operator;
        
        return `${criterion.field} ${operatorText} ${criterion.value}`;
      });
      
      parts.push(descriptions.join(' AND '));
    }
    
    if (searchQuery) {
      parts.push(`search: "${searchQuery}"`);
    }
    
    return `Filtered by: ${parts.join(' AND ')}`;
  }, [filterState]);

  return {
    // State
    filterState,
    filteredData,
    savedPresets,
    
    // Actions
    updateFilters,
    updateSearchQuery,
    addFilter,
    removeFilter,
    clearFilters,
    savePreset,
    loadPreset,
    deletePreset,
    
    // Computed
    getFilterSummary,
    getFilterDescription,
    
    // Convenience getters
    hasActiveFilters: filterState.criteria.length > 0 || filterState.searchQuery.length > 0,
    isFiltered: filteredData.filteredCount < filteredData.totalCount,
  };
};