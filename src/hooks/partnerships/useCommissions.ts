
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Commission, CommissionStatus } from '@/types/partnerships';
import { toast } from 'sonner';

export const useCommissions = () => {
  const queryClient = useQueryClient();

  const commissionsQuery = useQuery({
    queryKey: ['commissions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('commissions')
        .select(`
          *,
          partnerships (
            partner_name,
            partner_type
          )
        `)
        .order('earned_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const createCommission = useMutation({
    mutationFn: async (commission: Omit<Commission, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('commissions')
        .insert([commission])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissions'] });
      toast.success('Commission created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create commission: ' + error.message);
    },
  });

  const updateCommissionStatus = useMutation({
    mutationFn: async ({ id, status, payment_reference }: { 
      id: string; 
      status: CommissionStatus; 
      payment_reference?: string;
    }) => {
      const updates: any = { 
        status, 
        updated_at: new Date().toISOString() 
      };
      
      if (status === 'paid') {
        updates.paid_at = new Date().toISOString();
        if (payment_reference) {
          updates.payment_reference = payment_reference;
        }
      }

      const { data, error } = await supabase
        .from('commissions')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['commissions'] });
      toast.success('Commission status updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update commission: ' + error.message);
    },
  });

  return {
    commissions: commissionsQuery.data || [],
    isLoading: commissionsQuery.isLoading,
    error: commissionsQuery.error,
    createCommission,
    updateCommissionStatus,
  };
};

export const useCommissionsByPartnership = (partnershipId: string) => {
  return useQuery({
    queryKey: ['commissions', 'by-partnership', partnershipId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('commissions')
        .select('*')
        .eq('partnership_id', partnershipId)
        .order('earned_at', { ascending: false });

      if (error) throw error;
      return data as Commission[];
    },
    enabled: !!partnershipId,
  });
};
