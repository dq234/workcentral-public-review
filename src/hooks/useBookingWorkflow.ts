
import { useState, useCallback } from 'react';
import { UnifiedBookingService } from '@/services/workspace/booking/unifiedBookingService';
import { AvailabilityService } from '@/services/workspace/booking/availabilityService';
import { handleBookingError, retryOperation } from '@/services/workspace/booking/errorHandlingService';
import { UnifiedBookingRequest } from '@/types/booking';
import { toast } from 'sonner';

export interface BookingWorkflowState {
  step: 'selection' | 'details' | 'payment' | 'confirmation';
  loading: boolean;
  selectedService?: any;
  bookingData?: Partial<UnifiedBookingRequest>;
  availability?: any[];
  bookingResult?: any;
}

export const useBookingWorkflow = () => {
  const [state, setState] = useState<BookingWorkflowState>({
    step: 'selection',
    loading: false
  });

  const updateState = useCallback((updates: Partial<BookingWorkflowState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const selectService = useCallback(async (service: any) => {
    updateState({ loading: true });
    
    try {
      // Check availability for the selected service
      const availability = await AvailabilityService.checkAvailability({
        serviceType: service.type,
        serviceId: service.id,
        date: new Date().toISOString().split('T')[0]
      });
      
      updateState({
        selectedService: service,
        availability,
        step: 'details',
        loading: false
      });
    } catch (error) {
      handleBookingError(error, 'service selection');
      updateState({ loading: false });
    }
  }, [updateState]);

  const updateBookingData = useCallback((data: Partial<UnifiedBookingRequest>) => {
    setState(prev => ({
      ...prev,
      bookingData: { ...prev.bookingData, ...data }
    }));
  }, []);

  const proceedToPayment = useCallback(() => {
    if (!state.bookingData?.contact_info?.name || !state.bookingData?.contact_info?.email) {
      toast.error('Please fill in all required contact information');
      return;
    }
    
    updateState({ step: 'payment' });
  }, [state.bookingData, updateState]);

  const createBooking = useCallback(async () => {
    if (!state.bookingData || !state.bookingData.service_id || !state.bookingData.service_type || !state.bookingData.duration) {
      toast.error('Missing required booking data');
      return;
    }

    // Ensure all required fields are present
    const completeBookingData: UnifiedBookingRequest = {
      service_id: state.bookingData.service_id,
      service_type: state.bookingData.service_type,
      duration: state.bookingData.duration,
      start_date: state.bookingData.start_date || new Date().toISOString().split('T')[0],
      end_date: state.bookingData.end_date,
      start_time: state.bookingData.start_time,
      end_time: state.bookingData.end_time,
      attendees: state.bookingData.attendees,
      contact_info: state.bookingData.contact_info || {
        name: '',
        email: '',
        phone: ''
      },
      special_requests: state.bookingData.special_requests,
      event_title: state.bookingData.event_title,
      total_amount: state.bookingData.total_amount || 0,
      payment_method: state.bookingData.payment_method
    };

    updateState({ loading: true });

    try {
      const result = await retryOperation(
        () => UnifiedBookingService.createBooking(completeBookingData),
        3,
        1000
      );

      if (result) {
        updateState({
          bookingResult: result,
          step: 'confirmation',
          loading: false
        });
        toast.success('Booking created successfully!');
      } else {
        throw new Error('Failed to create booking');
      }
    } catch (error) {
      handleBookingError(error, 'booking creation');
      updateState({ loading: false });
    }
  }, [state.bookingData, updateState]);

  const resetWorkflow = useCallback(() => {
    setState({
      step: 'selection',
      loading: false
    });
  }, []);

  return {
    state,
    selectService,
    updateBookingData,
    proceedToPayment,
    createBooking,
    resetWorkflow
  };
};
