
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Referral } from '@/types/partnerships';
import { toast } from 'sonner';

export const useReferrals = () => {
  const queryClient = useQueryClient();

  const referralsQuery = useQuery({
    queryKey: ['referrals'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('referrals')
        .select(`
          *,
          partnerships (
            partner_name,
            partner_type
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
  });

  const createReferral = useMutation({
    mutationFn: async (referral: Omit<Referral, 'id' | 'created_at' | 'updated_at'>) => {
      // Include referral_code as empty string - the database trigger will generate it
      const referralData = {
        ...referral,
        referral_code: '', // This will be overwritten by the database trigger
      };

      const { data, error } = await supabase
        .from('referrals')
        .insert([referralData])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] });
      toast.success('Referral created successfully');
    },
    onError: (error) => {
      toast.error('Failed to create referral: ' + error.message);
    },
  });

  const updateReferral = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Referral> & { id: string }) => {
      const { data, error } = await supabase
        .from('referrals')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referrals'] });
      toast.success('Referral updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update referral: ' + error.message);
    },
  });

  return {
    referrals: referralsQuery.data || [],
    isLoading: referralsQuery.isLoading,
    error: referralsQuery.error,
    createReferral,
    updateReferral,
  };
};

export const useReferralsByPartnership = (partnershipId: string) => {
  return useQuery({
    queryKey: ['referrals', 'by-partnership', partnershipId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('referrals')
        .select('*')
        .eq('referrer_id', partnershipId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Referral[];
    },
    enabled: !!partnershipId,
  });
};
