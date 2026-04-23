import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { 
  handleMeetingRoomBooking, 
  type BookingPreregistrationData 
} from '@/utils/bookingPreregistration';

/**
 * Hook to handle automatic pre-registration creation for service bookings
 */
export const useBookingPreregistration = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const createPreregistrationMutation = useMutation({
    mutationFn: async (bookingData: BookingPreregistrationData) => {
      return await handleMeetingRoomBooking(bookingData);
    },
    onSuccess: (result) => {
      if (result.success) {
        queryClient.invalidateQueries({ queryKey: ['visitor_preregistrations'] });
        queryClient.invalidateQueries({ queryKey: ['reception_data'] });
        
        toast({
          title: "Pre-registration Created",
          description: `Visitor pre-registered with QR code: ${result.qr_code}`,
        });
      } else {
        toast({
          title: "Pre-registration Failed",
          description: result.error || 'Could not create pre-registration',
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: "destructive",
      });
    }
  });

  return {
    createPreregistration: createPreregistrationMutation.mutate,
    isCreating: createPreregistrationMutation.isPending,
    error: createPreregistrationMutation.error
  };
};
