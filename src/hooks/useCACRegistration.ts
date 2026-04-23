import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface CACStepProgress {
  name_reservation: { status: string; completed_at: string | null };
  document_upload: { status: string; completed_at: string | null };
  payment_verification: { status: string; completed_at: string | null };
  cac_submission: { status: string; completed_at: string | null };
  cac_review: { status: string; completed_at: string | null };
  certificate_issuance: { status: string; completed_at: string | null };
}

export interface CACRegistration {
  id: string;
  user_id: string;
  subscription_id?: string;
  business_name: string;
  business_type: 'sole_proprietorship' | 'limited_company' | 'llp' | 'ngo' | 'enterprise';
  registration_number?: string;
  status: 'initiated' | 'documents_pending' | 'documents_submitted' | 'under_review' | 
          'additional_info_required' | 'approved' | 'certificate_ready' | 'completed' | 'rejected';
  step_progress: CACStepProgress;
  estimated_completion_date?: string;
  actual_completion_date?: string;
  staff_notes?: string;
  customer_notes?: string;
  rejection_reason?: string;
  created_at: string;
  updated_at: string;
}

export interface CACStatusHistory {
  id: string;
  registration_id: string;
  previous_status?: string;
  new_status: string;
  changed_by?: string;
  notes?: string;
  created_at: string;
}

const DEFAULT_STEP_PROGRESS: CACStepProgress = {
  name_reservation: { status: 'pending', completed_at: null },
  document_upload: { status: 'pending', completed_at: null },
  payment_verification: { status: 'pending', completed_at: null },
  cac_submission: { status: 'pending', completed_at: null },
  cac_review: { status: 'pending', completed_at: null },
  certificate_issuance: { status: 'pending', completed_at: null }
};

export function useCACRegistration(registrationId?: string) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Fetch all registrations for current user
  const registrationsQuery = useQuery({
    queryKey: ['cac-registrations', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('cac_registration_tracking')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Parse step_progress from JSON
      return (data || []).map(item => ({
        ...item,
        step_progress: (item.step_progress || DEFAULT_STEP_PROGRESS) as CACStepProgress
      })) as CACRegistration[];
    },
    enabled: !!user?.id
  });

  // Fetch single registration
  const singleRegistrationQuery = useQuery({
    queryKey: ['cac-registration', registrationId],
    queryFn: async () => {
      if (!registrationId) return null;

      const { data, error } = await supabase
        .from('cac_registration_tracking')
        .select('*')
        .eq('id', registrationId)
        .single();

      if (error) throw error;
      
      return {
        ...data,
        step_progress: (data.step_progress || DEFAULT_STEP_PROGRESS) as CACStepProgress
      } as CACRegistration;
    },
    enabled: !!registrationId
  });

  // Fetch status history
  const historyQuery = useQuery({
    queryKey: ['cac-registration-history', registrationId],
    queryFn: async () => {
      if (!registrationId) return [];

      const { data, error } = await supabase
        .from('cac_registration_status_history')
        .select('*')
        .eq('registration_id', registrationId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as CACStatusHistory[];
    },
    enabled: !!registrationId
  });

  // Create new registration
  const createMutation = useMutation({
    mutationFn: async (data: {
      business_name: string;
      business_type: CACRegistration['business_type'];
      subscription_id?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      const { data: result, error } = await supabase
        .from('cac_registration_tracking')
        .insert([{
          user_id: user.id,
          business_name: data.business_name,
          business_type: data.business_type,
          subscription_id: data.subscription_id,
          status: 'initiated' as const,
          step_progress: JSON.parse(JSON.stringify(DEFAULT_STEP_PROGRESS))
        }])
        .select()
        .single();

      if (error) throw error;
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cac-registrations'] });
      toast.success('CAC registration initiated!');
    },
    onError: (error: Error) => {
      toast.error('Failed to create registration: ' + error.message);
    }
  });

  // Update registration
  const updateMutation = useMutation({
    mutationFn: async (updateData: { id: string; updates: Partial<CACRegistration> }) => {
      // Convert to plain object for Supabase
      const { step_progress, ...rest } = updateData.updates;
      const dbUpdates: Record<string, unknown> = { ...rest };
      
      if (step_progress) {
        dbUpdates.step_progress = JSON.parse(JSON.stringify(step_progress));
      }
      
      const { error } = await supabase
        .from('cac_registration_tracking')
        .update(dbUpdates as any)
        .eq('id', updateData.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cac-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['cac-registration'] });
      toast.success('Registration updated');
    },
    onError: (error: Error) => {
      toast.error('Failed to update: ' + error.message);
    }
  });

  // Update step progress
  const updateStep = async (
    registrationId: string, 
    stepKey: keyof CACStepProgress, 
    status: 'pending' | 'in_progress' | 'completed' | 'failed'
  ) => {
    const registration = registrationsQuery.data?.find(r => r.id === registrationId);
    if (!registration) return;

    const newProgress = {
      ...registration.step_progress,
      [stepKey]: {
        status,
        completed_at: status === 'completed' ? new Date().toISOString() : null
      }
    };

    await updateMutation.mutateAsync({
      id: registrationId,
      updates: { step_progress: newProgress as any }
    });
  };

  // Calculate overall progress percentage
  const calculateProgress = (registration: CACRegistration): number => {
    const steps = Object.values(registration.step_progress);
    const completedSteps = steps.filter(s => s.status === 'completed').length;
    return Math.round((completedSteps / steps.length) * 100);
  };

  return {
    registrations: registrationsQuery.data || [],
    registration: singleRegistrationQuery.data,
    history: historyQuery.data || [],
    isLoading: registrationsQuery.isLoading || singleRegistrationQuery.isLoading,
    isHistoryLoading: historyQuery.isLoading,
    
    // Actions
    createRegistration: createMutation.mutateAsync,
    updateRegistration: updateMutation.mutateAsync,
    updateStep,
    calculateProgress,
    
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    
    // Refetch
    refetch: () => {
      registrationsQuery.refetch();
      singleRegistrationQuery.refetch();
      historyQuery.refetch();
    }
  };
}
