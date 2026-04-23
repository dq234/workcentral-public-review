import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

// Type aliases for database types
type CustomerLifecycleRow = Database['public']['Tables']['customer_lifecycles']['Row'];
type CustomerLifecycleInsert = Database['public']['Tables']['customer_lifecycles']['Insert'];
type CustomerLifecycleUpdate = Database['public']['Tables']['customer_lifecycles']['Update'];

// Enhanced CRM interfaces based on actual database schema
export interface CustomerLifecycle extends CustomerLifecycleRow {
  // Additional computed properties can be added here
}

export interface CustomerLifecycleCreateInput extends Omit<CustomerLifecycleInsert, 'id' | 'created_at' | 'updated_at'> {
  // Additional validation properties can be added here
}

export const useAdvancedCRM = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Customer Lifecycle queries
  const useCustomerLifecycles = () => {
    return useQuery({
      queryKey: ['customer-lifecycles'],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('customer_lifecycles')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
      },
    });
  };

  const useCustomerLifecycle = (customerId: string) => {
    return useQuery({
      queryKey: ['customer-lifecycle', customerId],
      queryFn: async () => {
        const { data, error } = await supabase
          .from('customer_lifecycles')
          .select('*')
          .eq('customer_id', customerId)
          .maybeSingle();

        if (error) throw error;
        return data;
      },
      enabled: !!customerId,
    });
  };

  // Mutations
  const updateCustomerLifecycleMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: CustomerLifecycleUpdate }) => {
      const { data, error } = await supabase
        .from('customer_lifecycles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-lifecycles'] });
      toast({ title: 'Customer lifecycle updated successfully' });
    },
    onError: (error) => {
      toast({ 
        title: 'Error updating customer lifecycle', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });

  const createCustomerLifecycleMutation = useMutation({
    mutationFn: async (lifecycle: CustomerLifecycleInsert) => {
      const { data, error } = await supabase
        .from('customer_lifecycles')
        .insert(lifecycle)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-lifecycles'] });
      toast({ title: 'Customer lifecycle created successfully' });
    },
    onError: (error) => {
      toast({ 
        title: 'Error creating customer lifecycle', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });

  const generateInsightsMutation = useMutation({
    mutationFn: async (customerId: string) => {
      const { data, error } = await supabase.functions.invoke('crm-insights-generator', {
        body: { customer_id: customerId }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-lifecycles'] });
      queryClient.invalidateQueries({ queryKey: ['contact-intelligence'] });
      toast({ title: 'AI insights generated successfully' });
    },
    onError: (error) => {
      toast({ 
        title: 'Error generating insights', 
        description: error.message,
        variant: 'destructive' 
      });
    },
  });

  return {
    // Queries
    useCustomerLifecycles,
    useCustomerLifecycle,

    // Mutations
    updateCustomerLifecycle: updateCustomerLifecycleMutation.mutate,
    createCustomerLifecycle: createCustomerLifecycleMutation.mutate,

    // Loading states
    isUpdatingLifecycle: updateCustomerLifecycleMutation.isPending,
    isCreatingLifecycle: createCustomerLifecycleMutation.isPending,
  };
};