import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  completed: boolean;
  action?: () => void;
  href?: string;
  order: number;
}

export interface CustomerOnboarding {
  id: string;
  user_id: string;
  profile_completed: boolean;
  first_service_booked: boolean;
  payment_method_added: boolean;
  tour_completed: boolean;
  first_login_completed: boolean;
  onboarding_dismissed: boolean;
  onboarding_step: number;
  created_at: string;
  updated_at: string;
}

const DEFAULT_ONBOARDING: Omit<CustomerOnboarding, 'id' | 'created_at' | 'updated_at'> = {
  user_id: '',
  profile_completed: false,
  first_service_booked: false,
  payment_method_added: false,
  tour_completed: false,
  first_login_completed: false,
  onboarding_dismissed: false,
  onboarding_step: 0
};

export function useCustomerOnboarding() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch onboarding status from profiles table (using existing columns where possible)
  const onboardingQuery = useQuery({
    queryKey: ['customer-onboarding', user?.id],
    queryFn: async () => {
      if (!user?.id) return null;

      // First check profiles table for existing onboarding_completed flag
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('onboarding_completed, avatar_url, first_name, last_name, phone_number')
        .eq('id', user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile:', profileError);
      }

      // Check for bookings to determine first_service_booked (SSOT: resource_bookings)
      const { data: bookings } = await supabase
        .from('resource_bookings')
        .select('id')
        .eq('created_by', user.id)
        .limit(1);

      // Check for subscriptions
      const { data: subscriptions } = await supabase
        .from('user_subscriptions')
        .select('id')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .limit(1);

      // Build onboarding state
      const hasFullName = !!(profile?.first_name || profile?.last_name);
      const hasPhone = !!profile?.phone_number;
      const profileCompleted = hasFullName && hasPhone;
      const firstServiceBooked = (bookings && bookings.length > 0) || (subscriptions && subscriptions.length > 0);
      
      // Check local storage for UI state
      const storedState = localStorage.getItem(`onboarding_${user.id}`);
      const localState = storedState ? JSON.parse(storedState) : {};

      const onboarding: CustomerOnboarding = {
        id: user.id,
        user_id: user.id,
        profile_completed: profileCompleted,
        first_service_booked: firstServiceBooked,
        payment_method_added: localState.payment_method_added || false,
        tour_completed: localState.tour_completed || false,
        first_login_completed: true, // They're logged in
        onboarding_dismissed: localState.onboarding_dismissed || profile?.onboarding_completed || false,
        onboarding_step: localState.onboarding_step || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      return onboarding;
    },
    enabled: !!user?.id,
    staleTime: 30000 // 30 seconds
  });

  // Save onboarding state to local storage
  const saveLocalState = (updates: Partial<CustomerOnboarding>) => {
    if (!user?.id) return;
    
    const storedState = localStorage.getItem(`onboarding_${user.id}`);
    const currentState = storedState ? JSON.parse(storedState) : {};
    const newState = { ...currentState, ...updates };
    localStorage.setItem(`onboarding_${user.id}`, JSON.stringify(newState));
  };

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: async (updates: Partial<CustomerOnboarding>) => {
      if (!user?.id) throw new Error('Not authenticated');
      
      // Save to local storage for UI state
      saveLocalState(updates);

      // If dismissing onboarding, update profiles table
      if (updates.onboarding_dismissed) {
        await supabase
          .from('profiles')
          .update({ onboarding_completed: true })
          .eq('id', user.id);
      }

      return updates;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customer-onboarding', user?.id] });
    },
    onError: (error: Error) => {
      toast.error('Failed to update onboarding: ' + error.message);
    }
  });

  // Convenience methods
  const markProfileCompleted = () => updateMutation.mutateAsync({ profile_completed: true });
  const markTourCompleted = () => updateMutation.mutateAsync({ tour_completed: true });
  const markPaymentMethodAdded = () => updateMutation.mutateAsync({ payment_method_added: true });
  const setOnboardingStep = (step: number) => updateMutation.mutateAsync({ onboarding_step: step });
  const dismissOnboarding = () => {
    toast.success('Onboarding completed! You can always access help from the support menu.');
    return updateMutation.mutateAsync({ onboarding_dismissed: true });
  };

  // Calculate completion
  const onboarding = onboardingQuery.data;
  const steps: OnboardingStep[] = [
    {
      id: 'profile',
      title: 'Complete Your Profile',
      description: 'Add your name, phone number, and business details',
      icon: 'user',
      completed: onboarding?.profile_completed || false,
      href: '/app/settings',
      order: 1
    },
    {
      id: 'tour',
      title: 'Take a Platform Tour',
      description: 'Learn about the key features and how to use them',
      icon: 'compass',
      completed: onboarding?.tour_completed || false,
      order: 2
    },
    {
      id: 'service',
      title: 'Book Your First Service',
      description: 'Reserve a virtual office, meeting room, or workspace',
      icon: 'calendar',
      completed: onboarding?.first_service_booked || false,
      href: '/app/workspace',
      order: 3
    },
    {
      id: 'explore',
      title: 'Explore Digital Tools',
      description: 'Discover CRM, HR, and business management tools',
      icon: 'laptop',
      completed: onboarding?.tour_completed || false,
      href: '/app/tools',
      order: 4
    }
  ];

  const completedSteps = steps.filter(s => s.completed).length;
  const totalSteps = steps.length;
  const completionPercentage = Math.round((completedSteps / totalSteps) * 100);
  const isComplete = completedSteps === totalSteps;
  const currentStep = steps.find(s => !s.completed) || steps[0];

  return {
    onboarding: onboardingQuery.data,
    isLoading: onboardingQuery.isLoading,
    
    // Steps
    steps,
    currentStep,
    
    // Stats
    completedSteps,
    totalSteps,
    completionPercentage,
    isComplete,
    isDismissed: onboarding?.onboarding_dismissed || false,

    // Actions
    markProfileCompleted,
    markTourCompleted,
    markPaymentMethodAdded,
    setOnboardingStep,
    dismissOnboarding,
    isUpdating: updateMutation.isPending,

    // Refetch
    refetch: onboardingQuery.refetch
  };
}
