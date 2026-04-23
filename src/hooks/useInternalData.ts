
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { 
  InternalLead, 
  InternalTicket, 
  InternalExpense, 
  InternalLeave, 
  InternalContract, 
  InternalKPI,
  InsertableInternalLead,
  InsertableInternalTicket,
  InsertableInternalExpense,
  InsertableInternalLeave,
  InsertableInternalContract,
  InsertableInternalKPI
} from '@/types/internal';

// Generic hook for internal data
const useInternalData = <T extends Record<string, any>, U extends Record<string, any>>(
  table: string,
  queryKey: string
) => {
  const queryClient = useQueryClient();

  const { data = [], isLoading: loading, error } = useQuery({
    queryKey: [queryKey],
    queryFn: async (): Promise<T[]> => {
      const { data, error } = await supabase
        .from(table as any)
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as unknown as T[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (newRecord: U): Promise<T> => {
      const { data, error } = await supabase
        .from(table as any)
        .insert([newRecord])
        .select()
        .single();

      if (error) throw error;
      return data as unknown as T;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<U> }): Promise<T> => {
      const { data, error } = await supabase
        .from(table as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as unknown as T;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
    },
  });

  return {
    data: data as T[],
    loading,
    error,
    createRecord: createMutation.mutateAsync,
    updateRecord: updateMutation.mutateAsync,
    deleteRecord: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

// Specific hooks for each internal data type
export const useInternalLeads = () => 
  useInternalData<InternalLead, InsertableInternalLead>('internal_leads', 'internal_leads');

export const useInternalTickets = () => 
  useInternalData<InternalTicket, InsertableInternalTicket>('internal_tickets', 'internal_tickets');

export const useInternalExpenses = () => 
  useInternalData<InternalExpense, InsertableInternalExpense>('internal_expenses', 'internal_expenses');

// internal_leaves is now a view over canonical leave_requests table
// Writes are redirected via INSTEAD OF triggers to leave_requests
export const useInternalLeaves = () => 
  useInternalData<InternalLeave, InsertableInternalLeave>('internal_leaves', 'internal_leaves');

export const useInternalContracts = () => 
  useInternalData<InternalContract, InsertableInternalContract>('internal_contracts', 'internal_contracts');

export const useInternalKPIs = () => 
  useInternalData<InternalKPI, InsertableInternalKPI>('internal_kpis', 'internal_kpis');
