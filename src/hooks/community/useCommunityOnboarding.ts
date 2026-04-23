/**
 * Hook for community onboarding checklist
 * Enhancement 2: joinCommunity calls server-side edge function
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface CommunityOnboarding {
  id: string;
  user_id: string;
  profile_completed: boolean;
  joined_community: boolean;
  attended_event: boolean;
  referral_sent: boolean;
  first_checkin_completed: boolean;
  onboarding_dismissed: boolean;
  created_at: string;
  updated_at: string;
}

export function useCommunityOnboarding() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch onboarding status
  const onboardingQuery = useQuery({
    queryKey: ['community-onboarding', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      const { data, error } = await supabase
        .from('coworking_community_onboarding')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // If no record exists, return default state
      if (!data) {
        return {
          id: '',
          user_id: user.id,
          profile_completed: false,
          joined_community: false,
          attended_event: false,
          referral_sent: false,
          first_checkin_completed: false,
          onboarding_dismissed: false,
          created_at: '',
          updated_at: ''
        } as CommunityOnboarding;
      }

      return data as CommunityOnboarding;
    },
    enabled: !!user?.id
  });

  // Initialize onboarding record if not exists
  const initOnboarding = async () => {
    if (!user?.id) return;

    const { data: existing } = await supabase
      .from('coworking_community_onboarding')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!existing) {
      await supabase
        .from('coworking_community_onboarding')
        .insert({ user_id: user.id });
    }
  };

  // Update onboarding field (for non-join actions)
  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<CommunityOnboarding>) => {
      if (!user?.id) throw new Error('Not authenticated');

      // Ensure record exists
      await initOnboarding();

      const { error } = await supabase
        .from('coworking_community_onboarding')
        .update(updates)
        .eq('user_id', user.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-onboarding'] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  // Enhancement 2: Server-side join community via edge function
  const joinCommunityMutation = useMutation({
    mutationFn: async () => {
      // Call edge function which validates eligibility server-side
      const { data, error } = await supabase.functions.invoke('cw-join-community', {
        body: {}
      });

      if (error) {
        throw new Error(error.message || 'Failed to join community');
      }

      if (!data?.success) {
        throw new Error(data?.error || 'Not eligible to join community');
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-onboarding'] });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    }
  });

  // Convenience methods
  const markProfileCompleted = () => updateMutation.mutateAsync({ profile_completed: true });
  // Enhancement 2: joinCommunity now uses server-side edge function
  const joinCommunity = () => joinCommunityMutation.mutateAsync();
  const markEventAttended = () => updateMutation.mutateAsync({ attended_event: true });
  const markReferralSent = () => updateMutation.mutateAsync({ referral_sent: true });
  const markFirstCheckin = () => updateMutation.mutateAsync({ first_checkin_completed: true });
  const dismissOnboarding = () => updateMutation.mutateAsync({ onboarding_dismissed: true });

  // Calculate completion percentage
  const onboarding = onboardingQuery.data;
  const completedSteps = onboarding ? [
    onboarding.profile_completed,
    onboarding.joined_community,
    onboarding.first_checkin_completed
  ].filter(Boolean).length : 0;
  const totalSteps = 3;
  const completionPercentage = Math.round((completedSteps / totalSteps) * 100);

  // Check if onboarding is complete
  const isComplete = onboarding?.profile_completed && 
                     onboarding?.joined_community && 
                     onboarding?.first_checkin_completed;

  return {
    onboarding: onboardingQuery.data,
    isLoading: onboardingQuery.isLoading,
    
    // Stats
    completedSteps,
    totalSteps,
    completionPercentage,
    isComplete,
    isDismissed: onboarding?.onboarding_dismissed || false,

    // Actions
    markProfileCompleted,
    joinCommunity,
    markEventAttended,
    markReferralSent,
    markFirstCheckin,
    dismissOnboarding,
    isUpdating: updateMutation.isPending || joinCommunityMutation.isPending,
    isJoining: joinCommunityMutation.isPending,

    // Refetch
    refetch: onboardingQuery.refetch
  };
}
