import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface FinanceItem {
  id: string;
  workspace_id: string;
  name: string;
  sku: string | null;
  description: string | null;
  unit_price: number;
  unit: string | null;
  tax_rate: number | null;
  category: string | null;
  status: string | null;
  created_at: string;
  updated_at: string;
}

export function useItems() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [items, setItems] = useState<FinanceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchItems = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_items' as any)
        .select('*')
        .eq('workspace_id', activeWorkspaceId)
        .order('name');
      if (error) throw error;
      setItems((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch items:', err);
      toast.error('Failed to load items');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const createItem = async (item: Partial<FinanceItem>) => {
    if (!activeWorkspaceId) return;
    try {
      const { error } = await supabase
        .from('finance_items' as any)
        .insert({ ...item, workspace_id: activeWorkspaceId } as any);
      if (error) throw error;
      toast.success('Item created');
      await fetchItems();
    } catch (err: any) {
      toast.error('Failed to create item');
      throw err;
    }
  };

  const updateItem = async (id: string, updates: Partial<FinanceItem>) => {
    try {
      const { error } = await supabase
        .from('finance_items' as any)
        .update(updates as any)
        .eq('id', id);
      if (error) throw error;
      toast.success('Item updated');
      await fetchItems();
    } catch (err: any) {
      toast.error('Failed to update item');
      throw err;
    }
  };

  const deleteItem = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_items' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast.success('Item deleted');
      await fetchItems();
    } catch (err: any) {
      toast.error('Failed to delete item');
      throw err;
    }
  };

  return { items, isLoading, createItem, updateItem, deleteItem, refetch: fetchItems };
}
