import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  ServiceBooking, 
  QRCodeData, 
  ServiceAvailability,
  ServiceBookingFormData,
  AdvancedAnalytics,
  ProspectPipelineData,
  AnalyticsEvent
} from '@/types/unified-platform';

export const useUnifiedPlatformAdvanced = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Service Booking Operations
  const createServiceBooking = useCallback(async (
    formData: ServiceBookingFormData, 
    locationId: string
  ): Promise<ServiceBooking | null> => {
    try {
      setLoading(true);
      
      const { data: booking, error } = await supabase
        .from('unified_service_bookings')
        .insert({
          person_profile_id: formData.person_profile_id,
          workspace_location_id: locationId,
          service_type: formData.service_type,
          booking_date: formData.booking_date,
          start_time: formData.start_time,
          end_time: calculateEndTime(formData.start_time, formData.duration_minutes),
          duration_minutes: formData.duration_minutes,
          booking_notes: formData.booking_notes,
          capacity_used: formData.capacity_used || 1,
          created_by: (await supabase.auth.getUser()).data.user?.id
        })
        .select(`
          *,
          person_profile:unified_person_profiles(*)
        `)
        .single();
        
      if (error) throw error;
      
      // Track analytics
      await trackAnalyticsEvent('service_booking_created', 'booking', booking.id, {
        service_type: formData.service_type,
        duration_minutes: formData.duration_minutes
      });
      
      toast.success('Service booking created successfully');
      return booking as ServiceBooking;
      
    } catch (err) {
      console.error('Error creating service booking:', err);
      setError(err instanceof Error ? err.message : 'Failed to create booking');
      toast.error('Failed to create service booking');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // QR Code Management
  const generateQRCode = useCallback(async (
    personProfileId: string,
    type: 'access' | 'service' | 'member' | 'visitor' = 'access',
    locationId?: string,
    validUntil?: string
  ): Promise<QRCodeData | null> => {
    try {
      setLoading(true);
      
      // Generate QR code data first since it's required
      const qrCodeData = `QR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      const { data: qrCode, error } = await supabase
        .from('unified_qr_codes')
        .insert({
          person_profile_id: personProfileId,
          qr_code_data: qrCodeData,
          qr_type: type,
          workspace_location_id: locationId,
          valid_until: validUntil,
          permissions: {
            access_level: type === 'member' ? 'full' : 'limited',
            location_specific: !!locationId
          } as any
        })
        .select(`
          *,
          person_profile:unified_person_profiles(*)
        `)
        .single();
        
      if (error) throw error;
      
      toast.success('QR code generated successfully');
      return qrCode as QRCodeData;
      
    } catch (err) {
      console.error('Error generating QR code:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate QR code');
      toast.error('Failed to generate QR code');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Service Availability Management
  const getServiceAvailability = useCallback(async (
    locationId: string,
    serviceType?: string
  ): Promise<ServiceAvailability[]> => {
    try {
      setLoading(true);
      
      let query = supabase
        .from('unified_service_availability')
        .select('*')
        .eq('workspace_location_id', locationId)
        .eq('is_active', true)
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true });
        
      if (serviceType) {
        query = query.eq('service_type', serviceType);
      }
      
      const { data, error } = await query;
      
      if (error) throw error;
      return (data || []) as ServiceAvailability[];
      
    } catch (err) {
      console.error('Error fetching service availability:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch availability');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  // Advanced Analytics
  const getAdvancedAnalytics = useCallback(async (
    locationId?: string,
    dateRange?: { from: string; to: string }
  ): Promise<AdvancedAnalytics | null> => {
    try {
      setLoading(true);
      
      const startDate = dateRange?.from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const endDate = dateRange?.to || new Date().toISOString();
      
      let query = supabase
        .from('unified_service_bookings')
        .select('*')
        .gte('booking_date', startDate.split('T')[0])
        .lte('booking_date', endDate.split('T')[0]);
        
      if (locationId) {
        query = query.eq('workspace_location_id', locationId);
      }
      
      const { data: bookings, error } = await query;
      
      if (error) throw error;
      
      const analytics = processBookingsAnalytics(bookings || []);
      return analytics;
      
    } catch (err) {
      console.error('Error fetching advanced analytics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch analytics');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Prospect Pipeline
  const getProspectPipeline = useCallback(async (
    locationId?: string
  ): Promise<ProspectPipelineData | null> => {
    try {
      setLoading(true);
      
      const { data: interactions, error } = await supabase
        .from('prospect_interactions')
        .select('*')
        .eq('workspace_location_id', locationId)
        .order('interaction_date', { ascending: false });
        
      if (error) throw error;
      
      const pipelineData = processProspectPipeline(interactions || []);
      return pipelineData;
      
    } catch (err) {
      console.error('Error fetching prospect pipeline:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch pipeline data');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Analytics Event Tracking
  const trackAnalyticsEvent = useCallback(async (
    eventType: string,
    entityType: string,
    entityId: string,
    eventData: Record<string, unknown> = {},
    locationId?: string
  ): Promise<void> => {
    try {
      await supabase
        .from('unified_analytics_events')
        .insert({
          event_type: eventType,
          entity_type: entityType,
          entity_id: entityId,
          workspace_location_id: locationId,
          event_data: eventData as any,
          user_agent: navigator.userAgent,
          session_id: crypto.randomUUID()
        });
    } catch (err) {
      console.error('Error tracking analytics event:', err);
    }
  }, []);

  return {
    loading,
    error,
    createServiceBooking,
    generateQRCode,
    getServiceAvailability,
    getAdvancedAnalytics,
    getProspectPipeline,
    trackAnalyticsEvent
  };
};

// Helper Functions
function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const startMinutes = hours * 60 + minutes;
  const endMinutes = startMinutes + durationMinutes;
  const endHours = Math.floor(endMinutes / 60) % 24;
  const endMins = endMinutes % 60;
  return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
}

function processBookingsAnalytics(bookings: any[]): AdvancedAnalytics {
  const totalBookings = bookings.length;
  const completedBookings = bookings.filter(b => b.booking_status === 'completed').length;
  const cancelledBookings = bookings.filter(b => b.booking_status === 'cancelled').length;
  const noShowBookings = bookings.filter(b => b.booking_status === 'no_show').length;
  
  const averageBookingDuration = totalBookings > 0 
    ? bookings.reduce((sum: number, b: any) => sum + (Number(b.duration_minutes) || 0), 0) / totalBookings 
    : 0;
  
  // Count services
  const serviceCount = bookings.reduce((acc, booking) => {
    acc[booking.service_type] = (acc[booking.service_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const popularServices = Object.entries(serviceCount)
    .map(([service, count]) => ({ service: service as any, count: Number(count) }))
    .sort((a, b) => b.count - a.count);
  
  // Calculate peak hours
  const hourCount = bookings.reduce((acc, booking) => {
    const hour = parseInt(booking.start_time.split(':')[0]);
    acc[hour] = (acc[hour] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);
  
  const peakHours = Object.entries(hourCount)
    .map(([hour, bookings]) => ({ hour: parseInt(hour), bookings: Number(bookings) }))
    .sort((a, b) => b.bookings - a.bookings);
  
  return {
    totalBookings,
    completedBookings,
    cancelledBookings,
    noShowBookings,
    averageBookingDuration,
    popularServices,
    peakHours,
    locationUtilization: [],
    revenueMetrics: {
      totalRevenue: 0,
      averageRevenuePerBooking: 0,
      monthlyGrowth: 0
    }
  };
}

function processProspectPipeline(interactions: any[]): ProspectPipelineData {
  const totalProspects = new Set(interactions.map(i => i.person_profile_id)).size;
  
  return {
    totalProspects,
    activeProspects: totalProspects,
    convertedProspects: 0,
    conversionRate: 0,
    averageTimeToConversion: 0,
    pipelineStages: [],
    recentActivities: interactions.slice(0, 10).map(i => ({
      prospect_id: i.person_profile_id,
      activity_type: i.interaction_type,
      activity_date: i.interaction_date,
      notes: i.interaction_details
    }))
  };
}