import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { 
  determineCheckInType, 
  executeCheckIn, 
  findOrCreatePersonProfile,
  CheckInContext,
  hasBookingToday
} from '@/utils/checkInRouter';
import { supabase } from '@/integrations/supabase/client';

/**
 * Smart check-in hook that routes visitors based on their profile type
 */
export const useSmartCheckIn = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const smartCheckInMutation = useMutation({
    mutationFn: async (visitorData: {
      first_name: string;
      last_name: string;
      email?: string;
      phone?: string;
      company?: string;
      purpose_of_visit: string;
      visitor_type?: string;
      host_name?: string;
      host_email?: string;
      expected_duration?: number;
      workspace_id?: string;
    }) => {
      // Use provided workspace_id or get from user profile
      let workspaceId = visitorData.workspace_id;
      
      if (!workspaceId) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('workspace_id')
          .maybeSingle();

        if (!profile?.workspace_id) {
          throw new Error('No workspace found');
        }
        workspaceId = profile.workspace_id;
      }

      // Step 1: Find or create person profile
      const personProfile = await findOrCreatePersonProfile({
        email: visitorData.email,
        phone_number: visitorData.phone,
        first_name: visitorData.first_name,
        last_name: visitorData.last_name,
        company: visitorData.company
      });

      if (!personProfile) {
        throw new Error('Failed to process visitor information');
      }

      // Step 2: Determine check-in type
      const context: CheckInContext = {
        person: personProfile.id ? {
          id: personProfile.id,
          person_type: personProfile.person_type,
          first_name: visitorData.first_name,
          last_name: visitorData.last_name,
          email: visitorData.email,
          phone_number: visitorData.phone,
          company: visitorData.company
        } : undefined, // No person profile for anonymous visitors
        purpose: visitorData.purpose_of_visit,
        expectedDuration: visitorData.expected_duration
      };

      const decision = await determineCheckInType(context);

      // Check if there's a booking to link (only if we have a person profile)
      let serviceBookingId = undefined;
      if (decision.checkInType === 'booking_checkin' && personProfile.id) {
        const booking = await hasBookingToday(personProfile.id);
        serviceBookingId = booking?.id;
      }

      // Step 3: Execute check-in based on decision
      const checkInPayload = {
        person_profile_id: personProfile.id,
        first_name: visitorData.first_name,
        last_name: visitorData.last_name,
        email: visitorData.email,
        phone: visitorData.phone,
        company: visitorData.company,
        purpose_of_visit: visitorData.purpose_of_visit,
        visitor_type: visitorData.visitor_type || 
          (personProfile.person_type === 'prospect' ? 'business' : 'guest'),
        host_name: visitorData.host_name,
        host_email: visitorData.host_email,
        expected_duration: visitorData.expected_duration,
        access_method: 'manual',
        service_booking_id: serviceBookingId,
        location_id: (visitorData as any).location_id || null // Multi-location support
      };

      const result = await executeCheckIn(
        decision, 
        checkInPayload, 
        workspaceId
      );

      if (!result.success) {
        throw new Error(result.error || 'Check-in failed');
      }

      return {
        ...result.data,
        checkInType: decision.checkInType,
        metadata: decision.metadata
      };
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['reception_data'] });
      queryClient.invalidateQueries({ queryKey: ['access_sessions'] });
      
      // Show different messages based on check-in type
      const messages = {
        member_access: '✅ Welcome back! Member access granted.',
        vo_service_usage: '✅ Virtual Office access granted.',
        booking_checkin: '✅ Booking confirmed. Room access activated.',
        prospect_visit: '🎯 Prospect checked in. Sales team notified.',
        standard_visitor: '✅ Visitor checked in successfully.'
      };

      toast({
        title: "Check-in Complete",
        description: messages[data.checkInType as keyof typeof messages] || messages.standard_visitor,
      });
    },
    onError: (error) => {
      toast({
        title: "Check-in Failed",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  });

  return {
    smartCheckIn: smartCheckInMutation.mutate,
    smartCheckInAsync: smartCheckInMutation.mutateAsync,
    isCheckingIn: smartCheckInMutation.isPending,
    checkInError: smartCheckInMutation.error
  };
};
