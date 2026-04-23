
import { useState, useMemo } from 'react';
import { useFetchContacts } from './useFetchContacts';
import { useContactMutations } from './useContactMutations';
import { calculateContactStats } from '../utils/contactsUtils';
import type { SortOption, FilterOptions, ContactData } from '../api/contactsApi';
import type { ContactStats } from '../types';

export const useContacts = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>({
    field: 'created_at',
    order: 'desc'
  });
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({});

  // Merge search query into filter options for API call
  const apiFilterOptions = useMemo(() => ({
    ...filterOptions,
    searchQuery: searchQuery.trim() || undefined
  }), [filterOptions, searchQuery]);

  const { contacts, isLoading, error } = useFetchContacts(sortOption, apiFilterOptions);
  const { addContactMutation, updateContactMutation, deleteContactMutation } = useContactMutations();

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
  };

  const handleSearch = (value: string) => {
    setSearchQuery(value);
  };

  const updateFilterOption = (key: keyof FilterOptions, value: string) => {
    setFilterOptions(prev => ({
      ...prev,
      [key]: value || undefined
    }));
  };

  const resetFilters = () => {
    setFilterOptions({});
    setSearchQuery('');
  };

  const uniqueCompanies = useMemo(() => {
    const companies = contacts
      .map(contact => contact.company)
      .filter((company): company is string => Boolean(company));
    return Array.from(new Set(companies));
  }, [contacts]);

  const isFiltersActive = useMemo(() => {
    return Object.keys(filterOptions).some(key => 
      filterOptions[key as keyof FilterOptions]
    ) || searchQuery.trim().length > 0;
  }, [filterOptions, searchQuery]);

  const filteredContacts = contacts;

  // Calculate proper ContactStats using the utility function
  const stats: ContactStats = useMemo(() => {
    return calculateContactStats(contacts, uniqueCompanies);
  }, [contacts, uniqueCompanies]);

  return {
    contacts,
    filteredContacts,
    isLoading,
    error,
    searchQuery,
    setSearchQuery,
    handleSearchChange,
    handleSearch,
    sortOption,
    setSortOption,
    filterOptions,
    updateFilterOption,
    resetFilters,
    uniqueCompanies,
    isFiltersActive,
    stats,
    addContactMutation,
    updateContactMutation,
    deleteContactMutation
  };
};
