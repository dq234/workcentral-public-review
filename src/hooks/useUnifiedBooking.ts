
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { ServiceRegistry } from '@/services/workspace/booking/serviceRegistry';
import { UnifiedBookingService } from '@/services/workspace/booking/unifiedBookingService';
import { PricingCalculator } from '@/services/workspace/booking/pricingCalculator';
import { AvailabilityEngine } from '@/services/workspace/booking/availabilityEngine';
import { useEnhancedBookingSystem } from './useEnhancedBookingSystem';
import { UnifiedService, ServiceType, UnifiedBookingRequest, BookingDuration } from '@/types/booking';
import { toast } from 'sonner';

export const useUnifiedBooking = () => {
  const { user } = useAuth();
  const { checkServiceAccess } = useEnhancedBookingSystem();
  const [services, setServices] = useState<UnifiedService[]>([]);
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState<Partial<UnifiedBookingRequest>>({});

  const loadServices = async (serviceType: ServiceType) => {
    setLoading(true);
    try {
      const serviceList = await ServiceRegistry.getServicesByType(serviceType);
      setServices(serviceList);
    } catch (error) {
      console.error('Error loading services:', error);
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  const updateBookingData = (updates: Partial<UnifiedBookingRequest>) => {
    setBookingData(prev => ({ ...prev, ...updates }));
  };

  const calculatePrice = async (serviceId: string, serviceType: ServiceType, duration: BookingDuration, startDate: string, endDate?: string) => {
    try {
      return await PricingCalculator.calculatePrice({
        serviceId,
        serviceType,
        duration,
        startDate,
        endDate
      });
    } catch (error) {
      console.error('Error calculating price:', error);
      throw error;
    }
  };

  const checkAvailability = async (serviceId: string, serviceType: ServiceType, startDate: string) => {
    try {
      return await AvailabilityEngine.checkAvailability({
        serviceId,
        serviceType,
        startDate,
        duration: 'hourly' as BookingDuration
      });
    } catch (error) {
      console.error('Error checking availability:', error);
      throw error;
    }
  };

  const createBooking = async (bookingRequest: UnifiedBookingRequest) => {
    if (!user) {
      throw new Error('User must be authenticated to create booking');
    }

    setLoading(true);
    try {
      // Check service access first
      const accessCheck = await checkServiceAccess(bookingRequest.service_type, 1);
      if (!accessCheck.allowed) {
        throw new Error(accessCheck.reason);
      }

      // Create the booking
      const booking = await UnifiedBookingService.createBooking(bookingRequest);
      
      toast.success('Booking created successfully!');
      return booking;
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create booking');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    services,
    bookingData,
    loading,
    loadServices,
    updateBookingData,
    createBooking,
    calculatePrice,
    checkAvailability,
    checkServiceAccess
  };
};
