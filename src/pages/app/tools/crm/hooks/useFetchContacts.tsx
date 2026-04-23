
import { useQuery } from '@tanstack/react-query';
import { useAuth } from "@/hooks/useAuth";
import { useTenantIsolation } from "@/hooks/useTenantIsolation";
import { fetchContacts, type ContactData, type SortOption, type FilterOptions } from "../api/contactsApi";

export const useFetchContacts = (
  sortOption: SortOption, 
  filterOptions: FilterOptions
) => {
  const { user } = useAuth();
  const { activeWorkspaceId } = useTenantIsolation();

  // Fetch contacts from Supabase
  const { 
    data: contacts = [], 
    isLoading, 
    error 
  } = useQuery({
    queryKey: ['contacts', activeWorkspaceId, sortOption, filterOptions],
    queryFn: async () => {
      if (!user) return [];
      return fetchContacts(user.id, activeWorkspaceId, sortOption, filterOptions);
    },
    enabled: !!user
  });

  return {
    contacts,
    isLoading,
    error
  };
};
