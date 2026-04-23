
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Partnership, PartnershipType, PartnershipStatus } from '@/types/partnerships';
import { toast } from 'sonner';

export const usePartnerships = () => {
  const queryClient = useQueryClient();

  const partnershipsQuery = useQuery({
    queryKey: ['partnerships'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('partnerships')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Partnership[];
    },
  });

  const createPartnership = useMutation({
    mutationFn: async (partnership: Omit<Partnership, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('partnerships')
        .insert([partnership])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerships'] });
      toast.success('Partnership created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create partnership: ' + error.message);
    },
  });

  const updatePartnership = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Partnership> & { id: string }) => {
      const { data, error } = await supabase
        .from('partnerships')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerships'] });
      toast.success('Partnership updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update partnership: ' + error.message);
    },
  });

  const deletePartnership = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('partnerships')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partnerships'] });
      toast.success('Partnership deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete partnership: ' + error.message);
    },
  });

  return {
    partnerships: partnershipsQuery.data || [],
    isLoading: partnershipsQuery.isLoading,
    error: partnershipsQuery.error,
    createPartnership,
    updatePartnership,
    deletePartnership,
  };
};

export const usePartnershipsByType = (type: PartnershipType) => {
  return useQuery({
    queryKey: ['partnerships', 'by-type', type],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('partnerships')
        .select('*')
        .eq('partner_type', type)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Partnership[];
    },
  });
};

export const usePartnershipPerformance = (partnershipId: string) => {
  return useQuery({
    queryKey: ['partnership-performance', partnershipId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('calculate_partnership_performance', {
        p_partnership_id: partnershipId,
      });

      if (error) throw error;
      return data;
    },
    enabled: !!partnershipId,
  });
};
