import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTenantIsolation } from '@/hooks/useTenantIsolation';
import { toast } from 'sonner';

export interface SalesOrderItem {
  id?: string;
  item_id?: string | null;
  description: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
  amount: number;
}

export interface SalesOrder {
  id: string;
  workspace_id: string;
  customer_id: string | null;
  so_number: string | null;
  status: string;
  order_date: string;
  expected_date: string | null;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  notes: string | null;
  reference_number: string | null;
  currency: string;
  created_at: string;
  updated_at: string;
  customer?: { name: string; email: string } | null;
}

export function useSalesOrders() {
  const { activeWorkspaceId } = useTenantIsolation();
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    if (!activeWorkspaceId) return;
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('finance_sales_orders' as any)
        .select('*, customer:finance_customers(name, email)')
        .eq('workspace_id', activeWorkspaceId)
        .order('created_at', { ascending: false });
      if (error) throw error;
      setOrders((data as any[]) || []);
    } catch (err: any) {
      console.error('Failed to fetch SOs:', err);
      toast.error('Failed to load sales orders');
    } finally {
      setIsLoading(false);
    }
  }, [activeWorkspaceId]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const createOrder = async (order: Partial<SalesOrder>, items: SalesOrderItem[]) => {
    if (!activeWorkspaceId) return;
    try {
      const subtotal = items.reduce((s, i) => s + i.amount, 0);
      const taxAmount = items.reduce((s, i) => s + (i.amount * i.tax_rate / 100), 0);
      const { data, error } = await supabase
        .from('finance_sales_orders' as any)
        .insert({
          workspace_id: activeWorkspaceId,
          customer_id: order.customer_id,
          status: order.status || 'draft',
          order_date: order.order_date || new Date().toISOString().split('T')[0],
          expected_date: order.expected_date,
          subtotal, tax_amount: taxAmount, total_amount: subtotal + taxAmount,
          notes: order.notes, reference_number: order.reference_number,
          currency: order.currency || 'NGN',
        } as any)
        .select('id')
        .single();
      if (error) throw error;
      if (items.length > 0) {
        const lineItems = items.map(i => ({
          sales_order_id: (data as any).id,
          item_id: i.item_id || null,
          description: i.description,
          quantity: i.quantity,
          unit_price: i.unit_price,
          tax_rate: i.tax_rate,
          amount: i.amount,
        }));
        const { error: liError } = await supabase
          .from('finance_sales_order_items' as any)
          .insert(lineItems as any);
        if (liError) throw liError;
      }
      toast.success('Sales order created');
      await fetchOrders();
    } catch (err: any) {
      toast.error('Failed to create sales order');
      throw err;
    }
  };

  const updateOrderStatus = async (id: string, status: string) => {
    try {
      const { error } = await supabase
        .from('finance_sales_orders' as any)
        .update({ status } as any)
        .eq('id', id);
      if (error) throw error;
      toast.success(`Order marked as ${status}`);
      await fetchOrders();
    } catch (err: any) {
      toast.error('Failed to update order');
    }
  };

  const deleteOrder = async (id: string) => {
    try {
      const { error } = await supabase
        .from('finance_sales_orders' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
      toast.success('Sales order deleted');
      await fetchOrders();
    } catch (err: any) {
      toast.error('Failed to delete order');
    }
  };

  return { orders, isLoading, createOrder, updateOrderStatus, deleteOrder, refetch: fetchOrders };
}
