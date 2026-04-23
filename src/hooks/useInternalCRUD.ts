import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CRUDOperations<T, U> {
  data: T[];
  loading: boolean;
  error: any;
  create: (item: U) => Promise<T>;
  update: (id: string, updates: Partial<U>) => Promise<T>;
  delete: (id: string) => Promise<void>;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
}

interface UseInternalCRUDOptions {
  workspaceColumn?: string | null;
  skipWorkspaceFilter?: boolean;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}

export const useInternalCRUD = <T extends { id: string }, U>(
  table: string,
  queryKey: string,
  options?: UseInternalCRUDOptions
): CRUDOperations<T, U> => {
  const {
    workspaceColumn = 'workspace_id',
    skipWorkspaceFilter = false,
    orderBy = 'created_at',
    orderDirection = 'desc'
  } = options || {};
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get current workspace (only if needed)
  const { data: workspace } = useQuery({
    queryKey: ['current_workspace'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('active_workspace')
        .maybeSingle();
      return data?.active_workspace;
    },
    enabled: !skipWorkspaceFilter && !!workspaceColumn,
  });

  // Fetch data with flexible workspace filtering
  const { data = [], isLoading: loading, error } = useQuery({
    queryKey: [queryKey, workspace],
    queryFn: async (): Promise<T[]> => {
      // If skipping workspace filter or no workspace column, fetch all records
      if (skipWorkspaceFilter || !workspaceColumn) {
        const { data, error } = await supabase
          .from(table as any)
          .select('*')
          .order(orderBy, { ascending: orderDirection === 'asc' });

        if (error) {
          console.error(`Error fetching ${table}:`, error);
          throw error;
        }
        return (data || []) as unknown as T[];
      }
      
      // Otherwise, filter by workspace
      if (!workspace) return [];
      
      const { data, error } = await supabase
        .from(table as any)
        .select('*')
        .eq(workspaceColumn, workspace)
        .order(orderBy, { ascending: orderDirection === 'asc' });

      if (error) {
        console.error(`Error fetching ${table}:`, error);
        throw error;
      }
      return (data || []) as unknown as T[];
    },
    enabled: skipWorkspaceFilter || !workspaceColumn || !!workspace,
  });

  // Create mutation with optimistic updates
  const createMutation = useMutation({
    mutationFn: async (newItem: U): Promise<T> => {
      // Only add workspace if not skipping filter and workspace exists
      const itemToInsert = (skipWorkspaceFilter || !workspaceColumn)
        ? newItem
        : workspace
        ? { ...newItem, [workspaceColumn]: workspace }
        : (() => { throw new Error('No workspace found'); })();
      
      const { data, error } = await supabase
        .from(table as any)
        .insert([itemToInsert])
        .select()
        .single();

      if (error) throw error;
      return data as unknown as T;
    },
    onMutate: async (newItem) => {
      await queryClient.cancelQueries({ queryKey: [queryKey, workspace] });
      
      const previousData = queryClient.getQueryData<T[]>([queryKey, workspace]);
      
      queryClient.setQueryData<T[]>([queryKey, workspace], (old = []) => [
        { ...newItem, id: `temp-${Date.now()}`, created_at: new Date().toISOString() } as unknown as T,
        ...old,
      ]);

      return { previousData };
    },
    onError: (err, newItem, context) => {
      queryClient.setQueryData([queryKey, workspace], context?.previousData);
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Item created successfully",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey, workspace] });
    },
  });

  // Update mutation with optimistic updates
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
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: [queryKey, workspace] });
      
      const previousData = queryClient.getQueryData<T[]>([queryKey, workspace]);
      
      queryClient.setQueryData<T[]>([queryKey, workspace], (old = []) =>
        old.map((item) => item.id === id ? { ...item, ...updates } : item)
      );

      return { previousData };
    },
    onError: (err, variables, context) => {
      queryClient.setQueryData([queryKey, workspace], context?.previousData);
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Item updated successfully",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey, workspace] });
    },
  });

  // Delete mutation with optimistic updates
  const deleteMutation = useMutation({
    mutationFn: async (id: string): Promise<void> => {
      const { error } = await supabase
        .from(table as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: [queryKey, workspace] });
      
      const previousData = queryClient.getQueryData<T[]>([queryKey, workspace]);
      
      queryClient.setQueryData<T[]>([queryKey, workspace], (old = []) =>
        old.filter((item) => item.id !== id)
      );

      return { previousData };
    },
    onError: (err, id, context) => {
      queryClient.setQueryData([queryKey, workspace], context?.previousData);
      toast({
        title: "Error",
        description: err.message,
        variant: "destructive",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Item deleted successfully",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey, workspace] });
    },
  });

  return {
    data,
    loading,
    error,
    create: createMutation.mutateAsync,
    update: (id: string, updates: Partial<U>) => 
      updateMutation.mutateAsync({ id, updates }),
    delete: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};