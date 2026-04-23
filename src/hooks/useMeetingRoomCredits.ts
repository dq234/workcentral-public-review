import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface CreditPackage {
  id: string;
  name: string;
  description: string | null;
  credit_hours: number;
  price_ngn: number;
  bonus_hours: number;
  validity_days: number;
  is_active: boolean;
  applicable_room_types: string[];
  created_at: string;
}

export interface UserCreditBalance {
  id: string;
  user_id: string;
  total_credits_hours: number;
  used_credits_hours: number;
  available_credits_hours: number;
  created_at: string;
  updated_at: string;
}

export interface CreditPurchase {
  id: string;
  user_id: string;
  package_id: string | null;
  credit_hours_purchased: number;
  bonus_hours_received: number;
  total_credits_added: number;
  amount_paid_ngn: number;
  payment_reference: string | null;
  payment_status: 'pending' | 'completed' | 'failed' | 'refunded';
  expires_at: string | null;
  created_at: string;
}

export interface CreditUsageLog {
  id: string;
  user_id: string;
  booking_id: string | null;
  credits_used: number;
  room_type: string | null;
  usage_description: string | null;
  created_at: string;
}

export const useMeetingRoomCredits = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch available credit packages
  const packagesQuery = useQuery({
    queryKey: ['credit-packages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('meeting_room_credit_packages')
        .select('*')
        .eq('is_active', true)
        .order('credit_hours', { ascending: true });

      if (error) throw error;
      return data as CreditPackage[];
    },
  });

  // Fetch user's credit balance
  const balanceQuery = useQuery({
    queryKey: ['credit-balance', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from('user_credit_balances')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      return data as UserCreditBalance | null;
    },
    enabled: !!user?.id,
  });

  // Fetch user's purchase history
  const purchaseHistoryQuery = useQuery({
    queryKey: ['credit-purchases', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('credit_purchases')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CreditPurchase[];
    },
    enabled: !!user?.id,
  });

  // Fetch user's usage history
  const usageHistoryQuery = useQuery({
    queryKey: ['credit-usage', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('credit_usage_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as CreditUsageLog[];
    },
    enabled: !!user?.id,
  });

  // Purchase credits mutation
  const purchaseCreditsMutation = useMutation({
    mutationFn: async (params: {
      packageId: string;
      paymentReference?: string;
    }) => {
      if (!user?.id) throw new Error('User not authenticated');

      const pkg = packagesQuery.data?.find(p => p.id === params.packageId);
      if (!pkg) throw new Error('Package not found');

      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + pkg.validity_days);

      const { data, error } = await supabase
        .from('credit_purchases')
        .insert({
          user_id: user.id,
          package_id: params.packageId,
          credit_hours_purchased: pkg.credit_hours,
          bonus_hours_received: pkg.bonus_hours,
          amount_paid_ngn: pkg.price_ngn,
          payment_reference: params.paymentReference || `CR-${Date.now()}`,
          payment_status: 'completed' as const,
          expires_at: expiresAt.toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credit-balance'] });
      queryClient.invalidateQueries({ queryKey: ['credit-purchases'] });
      toast.success('Credits purchased successfully!');
    },
    onError: (error: Error) => {
      toast.error('Failed to purchase credits', { description: error.message });
    },
  });

  // Use credits mutation
  const useCredits = useMutation({
    mutationFn: async (params: {
      creditsToUse: number;
      bookingId?: string;
      roomType?: string;
      description?: string;
    }) => {
      if (!user?.id) throw new Error('User not authenticated');

      const balance = balanceQuery.data;
      if (!balance || balance.available_credits_hours < params.creditsToUse) {
        throw new Error('Insufficient credits');
      }

      const { data, error } = await supabase
        .from('credit_usage_log')
        .insert({
          user_id: user.id,
          booking_id: params.bookingId,
          credits_used: params.creditsToUse,
          room_type: params.roomType,
          usage_description: params.description,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credit-balance'] });
      queryClient.invalidateQueries({ queryKey: ['credit-usage'] });
      toast.success('Credits applied to booking');
    },
    onError: (error: Error) => {
      toast.error('Failed to use credits', { description: error.message });
    },
  });

  return {
    // Data
    packages: packagesQuery.data || [],
    balance: balanceQuery.data,
    purchaseHistory: purchaseHistoryQuery.data || [],
    usageHistory: usageHistoryQuery.data || [],
    
    // Loading states
    isLoadingPackages: packagesQuery.isLoading,
    isLoadingBalance: balanceQuery.isLoading,
    
    // Mutations
    purchaseCredits: purchaseCreditsMutation.mutate,
    isPurchasing: purchaseCreditsMutation.isPending,
    
    useCredits: useCredits.mutate,
    isUsingCredits: useCredits.isPending,
    
    // Computed
    availableCredits: balanceQuery.data?.available_credits_hours || 0,
    hasCredits: (balanceQuery.data?.available_credits_hours || 0) > 0,
  };
};
