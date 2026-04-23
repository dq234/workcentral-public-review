import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export const useInventoryManagement = () => {
  const { activeWorkspaceId } = useTenantIsolation();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ['products', activeWorkspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('workspace_id', activeWorkspaceId!)
        .order('name');
      if (error) { console.error('Error fetching products:', error); return []; }
      return data;
    },
    enabled: !!activeWorkspaceId,
  });

  const { data: movements = [], isLoading: movementsLoading } = useQuery({
    queryKey: ['inventory-movements', activeWorkspaceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inventory_movements')
        .select('*, product:products(name, sku)')
        .eq('workspace_id', activeWorkspaceId!)
        .order('created_at', { ascending: false })
        .limit(100);
      if (error) { console.error('Error fetching movements:', error); return []; }
      return data;
    },
    enabled: !!activeWorkspaceId,
  });

  const createProduct = useMutation({
    mutationFn: async (productData: { name: string; sku?: string; price?: number; stock_quantity?: number; category?: string; description?: string }) => {
      const { data, error } = await supabase
        .from('products')
        .insert({ ...productData, workspace_id: activeWorkspaceId! })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Product created');
    },
    onError: () => toast.error('Failed to create product'),
  });

  const createMovement = useMutation({
    mutationFn: async (data: { product_id: string; quantity: number; type: string; notes?: string }) => {
      const { data: result, error } = await supabase
        .from('inventory_movements')
        .insert({ ...data, workspace_id: activeWorkspaceId!, created_by: user?.id })
        .select()
        .single();
      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory-movements'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
      toast.success('Stock adjustment recorded');
    },
    onError: () => toast.error('Failed to record movement'),
  });

  return {
    products,
    movements,
    isLoading: productsLoading || movementsLoading,
    createProduct,
    createMovement,
  };
};
